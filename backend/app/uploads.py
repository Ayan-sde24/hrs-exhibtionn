import io
import re
import uuid
from pathlib import Path

from fastapi import HTTPException, UploadFile, status
from PIL import Image, ImageOps

from app.config import get_settings

ALLOWED_IMAGE_EXTENSIONS = {".jpg", ".jpeg", ".png", ".webp", ".gif"}
ALLOWED_VIDEO_EXTENSIONS = {".mp4", ".webm", ".mov"}
ALLOWED_IMAGE_CONTENT_TYPES = {
    "image/jpeg",
    "image/png",
    "image/webp",
    "image/gif",
}
ALLOWED_VIDEO_CONTENT_TYPES = {
    "video/mp4",
    "video/webm",
    "video/quicktime",
}
SAFE_SUBFOLDER_RE = re.compile(r"^[a-zA-Z0-9_-]{1,40}$")


def _validate_image_signature(data: bytes, ext: str) -> bool:
    if len(data) < 12:
        return False
    if ext in {".jpg", ".jpeg"}:
        return data[:3] == b"\xff\xd8\xff"
    if ext == ".png":
        return data[:8] == b"\x89PNG\r\n\x1a\n"
    if ext == ".gif":
        return data[:6] in (b"GIF87a", b"GIF89a")
    if ext == ".webp":
        return data[:4] == b"RIFF" and data[8:12] == b"WEBP"
    return False


def _validate_video_signature(data: bytes, ext: str) -> bool:
    if len(data) < 12:
        return False
    if ext in {".mp4", ".mov"}:
        return b"ftyp" in data[4:12]
    if ext == ".webm":
        return data[:4] == b"\x1a\x45\xdf\xa3"
    return False


def _safe_target_dir(subfolder: str) -> Path:
    settings = get_settings()
    if not SAFE_SUBFOLDER_RE.match(subfolder):
        subfolder = "general"
    target_dir = (settings.upload_path / subfolder).resolve()
    if settings.upload_path not in target_dir.parents and target_dir != settings.upload_path:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Invalid upload path.")
    target_dir.mkdir(parents=True, exist_ok=True)
    return target_dir


def _optimize_standard_image(data: bytes, ext: str) -> tuple[bytes, str]:
    """Resize huge standard photos (max 1920px wide) and compress for fast mobile loading."""
    if ext == ".gif":
        return data, ext
    try:
        with Image.open(io.BytesIO(data)) as img:
            img = ImageOps.exif_transpose(img)
            if img.width > 1920 or img.height > 1920:
                img.thumbnail((1920, 1920), Image.Resampling.LANCZOS)
            out = io.BytesIO()
            if ext in {".jpg", ".jpeg"}:
                if img.mode in ("RGBA", "P"):
                    img = img.convert("RGB")
                img.save(out, format="JPEG", quality=85, optimize=True)
                return out.getvalue(), ".jpg"
            if ext == ".webp":
                img.save(out, format="WEBP", quality=85, method=4)
                return out.getvalue(), ".webp"
            if ext == ".png":
                img.save(out, format="PNG", optimize=True)
                return out.getvalue(), ".png"
    except Exception:
        pass
    return data, ext


def _generate_thumbnail(data: bytes, target_dir: Path, stem: str, ext: str) -> str | None:
    if ext == ".gif":
        return None
    try:
        with Image.open(io.BytesIO(data)) as img:
            img = ImageOps.exif_transpose(img)
            img.thumbnail((640, 640), Image.Resampling.LANCZOS)
            if img.mode in ("RGBA", "P"):
                img = img.convert("RGB")
            out = io.BytesIO()
            img.save(out, format="JPEG", quality=80, optimize=True)
            thumb_name = f"{stem}_thumb.jpg"
            (target_dir / thumb_name).write_bytes(out.getvalue())
            return thumb_name
    except Exception:
        return None


def _upload_to_cloudinary(data: bytes, subfolder: str, resource_type: str = "image") -> dict:
    import cloudinary
    import cloudinary.uploader

    settings = get_settings()
    cloudinary.config(
        cloud_name=settings.CLOUDINARY_CLOUD_NAME.strip(),
        api_key=settings.CLOUDINARY_API_KEY.strip(),
        api_secret=settings.CLOUDINARY_API_SECRET.strip(),
        secure=True,
    )
    folder = f"{settings.CLOUDINARY_FOLDER.strip('/')}/{subfolder}"
    result = cloudinary.uploader.upload(
        io.BytesIO(data),
        folder=folder,
        resource_type=resource_type,
        unique_filename=True,
        overwrite=False,
    )
    secure_url = result.get("secure_url")
    if not secure_url:
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail="Cloud media upload failed to return a URL.",
        )
    thumb_url = secure_url
    if resource_type == "image" and "/upload/" in secure_url:
        thumb_url = secure_url.replace("/upload/", "/upload/c_limit,w_640,q_auto,f_auto/", 1)
    elif resource_type == "video":
        thumb_url = None
    return {
        "file_url": secure_url,
        "thumbnail_url": thumb_url,
        "media_type": resource_type,
    }


def _delete_from_cloudinary(url: str) -> None:
    try:
        import cloudinary
        import cloudinary.uploader

        settings = get_settings()
        if not settings.use_cloudinary or "res.cloudinary.com" not in url:
            return
        cloudinary.config(
            cloud_name=settings.CLOUDINARY_CLOUD_NAME.strip(),
            api_key=settings.CLOUDINARY_API_KEY.strip(),
            api_secret=settings.CLOUDINARY_API_SECRET.strip(),
            secure=True,
        )
        resource_type = "video" if "/video/upload/" in url else "image"
        marker = f"/{resource_type}/upload/"
        if marker not in url:
            return
        after = url.split(marker, 1)[1]
        # Strip optional transformation / version prefix (v123456/)
        after = re.sub(r"^v\d+/", "", after)
        public_id = after.rsplit(".", 1)[0]
        cloudinary.uploader.destroy(public_id, resource_type=resource_type)
    except Exception:
        pass


async def save_uploaded_image(
    file: UploadFile,
    subfolder: str = "general",
    *,
    is_panorama: bool = False,
    create_thumbnail: bool = False,
) -> str:
    settings = get_settings()
    original_name = file.filename or "upload.jpg"
    ext = Path(original_name).suffix.lower()
    if ext not in ALLOWED_IMAGE_EXTENSIONS:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Unsupported file type '{ext}'. Allowed: JPEG, PNG, WebP, GIF.",
        )

    if file.content_type and file.content_type.lower() not in ALLOWED_IMAGE_CONTENT_TYPES:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid image MIME type.",
        )

    max_mb = settings.MAX_PANORAMA_SIZE_MB if is_panorama else settings.MAX_UPLOAD_SIZE_MB
    max_bytes = max_mb * 1024 * 1024
    data = await file.read(max_bytes + 1)
    if len(data) > max_bytes:
        raise HTTPException(
            status_code=status.HTTP_413_REQUEST_ENTITY_TOO_LARGE,
            detail=f"File exceeds the {max_mb} MB limit.",
        )
    if not data or not _validate_image_signature(data, ext):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Uploaded file is not a valid image.",
        )

    if not is_panorama:
        data, ext = _optimize_standard_image(data, ext)

    safe_folder = subfolder if SAFE_SUBFOLDER_RE.match(subfolder) else "general"
    if settings.use_cloudinary:
        return _upload_to_cloudinary(data, safe_folder, resource_type="image")["file_url"]

    target_dir = _safe_target_dir(safe_folder)
    stem = uuid.uuid4().hex
    filename = f"{stem}{ext}"
    (target_dir / filename).write_bytes(data)

    if create_thumbnail:
        _generate_thumbnail(data, target_dir, stem, ext)

    return f"/uploads/{safe_folder}/{filename}"


async def save_uploaded_image_with_meta(
    file: UploadFile,
    subfolder: str = "exhibition",
    *,
    is_panorama: bool = False,
) -> dict:
    settings = get_settings()
    original_name = file.filename or "upload.jpg"
    ext = Path(original_name).suffix.lower()
    if ext not in ALLOWED_IMAGE_EXTENSIONS:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Unsupported file type '{ext}'. Allowed: JPEG, PNG, WebP, GIF.",
        )
    if file.content_type and file.content_type.lower() not in ALLOWED_IMAGE_CONTENT_TYPES:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid image MIME type.",
        )
    max_mb = settings.MAX_PANORAMA_SIZE_MB if is_panorama else settings.MAX_UPLOAD_SIZE_MB
    max_bytes = max_mb * 1024 * 1024
    data = await file.read(max_bytes + 1)
    if len(data) > max_bytes:
        raise HTTPException(
            status_code=status.HTTP_413_REQUEST_ENTITY_TOO_LARGE,
            detail=f"File exceeds the {max_mb} MB limit.",
        )
    if not data or not _validate_image_signature(data, ext):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Uploaded file is not a valid image.",
        )

    if not is_panorama:
        data, ext = _optimize_standard_image(data, ext)

    safe_folder = subfolder if SAFE_SUBFOLDER_RE.match(subfolder) else "exhibition"
    if settings.use_cloudinary:
        return _upload_to_cloudinary(data, safe_folder, resource_type="image")

    target_dir = _safe_target_dir(safe_folder)
    stem = uuid.uuid4().hex
    filename = f"{stem}{ext}"
    (target_dir / filename).write_bytes(data)

    thumb_name = _generate_thumbnail(data, target_dir, stem, ext)
    return {
        "file_url": f"/uploads/{safe_folder}/{filename}",
        "thumbnail_url": f"/uploads/{safe_folder}/{thumb_name}" if thumb_name else f"/uploads/{safe_folder}/{filename}",
        "media_type": "image",
    }


async def save_uploaded_video(file: UploadFile, subfolder: str = "videos") -> dict:
    settings = get_settings()
    original_name = file.filename or "upload.mp4"
    ext = Path(original_name).suffix.lower()
    if ext not in ALLOWED_VIDEO_EXTENSIONS:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Unsupported video type '{ext}'. Allowed: MP4, WebM, MOV.",
        )
    if file.content_type and file.content_type.lower() not in ALLOWED_VIDEO_CONTENT_TYPES:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid video MIME type.",
        )
    max_bytes = settings.MAX_VIDEO_SIZE_MB * 1024 * 1024
    data = await file.read(max_bytes + 1)
    if len(data) > max_bytes:
        raise HTTPException(
            status_code=status.HTTP_413_REQUEST_ENTITY_TOO_LARGE,
            detail=f"Video exceeds the {settings.MAX_VIDEO_SIZE_MB} MB limit.",
        )
    if not data or not _validate_video_signature(data, ext):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Uploaded file is not a valid video.",
        )

    safe_folder = subfolder if SAFE_SUBFOLDER_RE.match(subfolder) else "videos"
    if settings.use_cloudinary:
        return _upload_to_cloudinary(data, safe_folder, resource_type="video")

    target_dir = _safe_target_dir(safe_folder)
    filename = f"{uuid.uuid4().hex}{ext}"
    (target_dir / filename).write_bytes(data)
    return {
        "file_url": f"/uploads/{safe_folder}/{filename}",
        "thumbnail_url": None,
        "media_type": "video",
    }


def delete_uploaded_file_if_local(image_url: str | None) -> None:
    if not image_url:
        return
    if "res.cloudinary.com" in image_url:
        _delete_from_cloudinary(image_url)
        return
    if not image_url.startswith("/uploads/"):
        return
    settings = get_settings()
    rel = image_url[len("/uploads/") :]
    target = (settings.upload_path / rel).resolve()
    if settings.upload_path in target.parents and target.is_file():
        try:
            target.unlink()
        except OSError:
            pass
