import re
from typing import Any, Dict, List, Optional

from fastapi import APIRouter, Depends, File, Form, HTTPException, Query, UploadFile
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session, joinedload

from app.database import get_db
from app.models import (
    ImageSlot,
    MediaAsset,
    Project,
    ProjectGroup,
    ProjectTeamMember,
    SchoolClass,
    Subject,
    TourChapter,
    TourHotspot,
    VirtualTour,
)
from app.security import get_current_admin
from app.uploads import (
    delete_uploaded_file_if_local,
    save_uploaded_image_with_meta,
    save_uploaded_video,
)

public_router = APIRouter(prefix="/api/public", tags=["Enhancements Public"])
admin_router = APIRouter(
    prefix="/api/admin",
    tags=["Enhancements Admin"],
    dependencies=[Depends(get_current_admin)],
)


def _slugify(val: str) -> str:
    return re.sub(r"[^a-zA-Z0-9]+", "-", val.strip().lower()).strip("-") or "item"


def _serialize_slot(s: ImageSlot) -> dict:
    return {
        "id": s.id,
        "slot_key": s.slot_key,
        "page_scope": s.page_scope,
        "label": s.label,
        "description": s.description,
        "aspect_ratio": s.aspect_ratio,
        "desktop_media_id": s.desktop_media_id,
        "desktop_url": s.desktop_url,
        "mobile_url": s.mobile_url,
        "caption": s.caption,
        "alt_text": s.alt_text,
        "focal_position": s.focal_position,
        "is_visible": s.is_visible,
        "display_order": s.display_order,
    }


def _serialize_asset(a: MediaAsset) -> dict:
    return {
        "id": a.id,
        "title": a.title,
        "file_url": a.file_url,
        "thumbnail_url": a.thumbnail_url or a.file_url,
        "media_type": a.media_type,
        "scope": a.scope,
        "category": a.category,
        "caption": a.caption,
        "alt_text": a.alt_text,
        "focal_position": a.focal_position,
        "is_published": a.is_published,
        "created_at": a.created_at.isoformat() if a.created_at else None,
    }


def _serialize_tour(tour: VirtualTour, only_published: bool = True) -> dict:
    chapters = [
        {
            "id": ch.id,
            "tour_id": ch.tour_id,
            "chapter_number": ch.chapter_number,
            "slug": ch.slug,
            "title": ch.title,
            "description": ch.description,
            "timestamp_seconds": ch.timestamp_seconds,
            "thumbnail_url": ch.thumbnail_url,
            "supporting_images": ch.supporting_images or [],
            "linked_route": ch.linked_route,
            "display_order": ch.display_order,
            "is_published": ch.is_published,
        }
        for ch in tour.chapters
        if (ch.is_published or not only_published)
    ]
    hotspots = [
        {
            "id": hs.id,
            "tour_id": hs.tour_id,
            "chapter_id": hs.chapter_id,
            "label": hs.label,
            "description": hs.description,
            "target_url": hs.target_url,
            "timestamp_seconds": hs.timestamp_seconds,
            "display_order": hs.display_order,
        }
        for hs in tour.hotspots
    ]
    return {
        "id": tour.id,
        "slug": tour.slug,
        "title": tour.title,
        "subtitle": tour.subtitle,
        "description": tour.description,
        "video_url": tour.video_url,
        "external_video_url": tour.external_video_url,
        "poster_url": tour.poster_url,
        "subtitle_url": tour.subtitle_url,
        "is_published": tour.is_published,
        "is_draft": tour.is_draft,
        "chapters": chapters,
        "hotspots": hotspots,
    }


# =====================================================================
# PUBLIC ENDPOINTS
# =====================================================================

@public_router.get("/image-slots")
def public_image_slots(page_scope: Optional[str] = Query(None), db: Session = Depends(get_db)):
    q = db.query(ImageSlot)
    if page_scope:
        q = q.filter(ImageSlot.page_scope == page_scope)
    rows = q.order_by(ImageSlot.display_order).all()
    return {
        "slots": [_serialize_slot(s) for s in rows],
        "by_key": {s.slot_key: _serialize_slot(s) for s in rows},
    }


@public_router.get("/subjects")
def public_subjects(db: Session = Depends(get_db)):
    subjects = (
        db.query(Subject)
        .filter(Subject.is_published == True)
        .order_by(Subject.display_order, Subject.name)
        .all()
    )
    projects = (
        db.query(Project)
        .filter(Project.is_published == True)
        .options(joinedload(Project.group).joinedload(ProjectGroup.school_class))
        .all()
    )
    counts: Dict[str, int] = {}
    for p in projects:
        cat = (p.category or "").strip().lower()
        counts[cat] = counts.get(cat, 0) + 1
    return [
        {
            "id": s.id,
            "name": s.name,
            "slug": s.slug,
            "description": s.description,
            "project_count": counts.get(s.name.lower(), 0),
        }
        for s in subjects
    ]


@public_router.get("/virtual-tour")
def public_virtual_tour(db: Session = Depends(get_db)):
    tour = (
        db.query(VirtualTour)
        .options(joinedload(VirtualTour.chapters), joinedload(VirtualTour.hotspots))
        .filter(VirtualTour.slug == "main-campus-tour")
        .first()
    )
    if not tour:
        raise HTTPException(status_code=404, detail="Virtual tour not initialized.")
    return _serialize_tour(tour, only_published=True)


@public_router.get("/cs-department/gallery")
def public_cs_gallery(db: Session = Depends(get_db)):
    rows = (
        db.query(MediaAsset)
        .filter(MediaAsset.is_published == True, MediaAsset.scope == "cs_dept")
        .order_by(MediaAsset.id.desc())
        .all()
    )
    return [_serialize_asset(a) for a in rows]


@public_router.get("/cs-department/innovators")
def public_cs_innovators(db: Session = Depends(get_db)):
    members = (
        db.query(ProjectTeamMember)
        .options(
            joinedload(ProjectTeamMember.student),
            joinedload(ProjectTeamMember.project)
            .joinedload(Project.group)
            .joinedload(ProjectGroup.school_class),
        )
        .all()
    )
    out = []
    for tm in members:
        if not tm.student or not tm.project or not tm.project.is_published:
            continue
        out.append(
            {
                "id": tm.id,
                "student_name": tm.student.name,
                "role": tm.role,
                "class_name": tm.project.group.school_class.name,
                "class_slug": tm.project.group.school_class.slug,
                "group_code": tm.project.group.code,
                "project_title": tm.project.title,
                "project_slug": tm.project.slug,
            }
        )
    out.sort(key=lambda x: (x["class_name"], x["group_code"], x["student_name"]))
    return out


@public_router.get("/exhibition/participants")
def public_exhibition_participants(db: Session = Depends(get_db)):
    classes = (
        db.query(SchoolClass)
        .filter(SchoolClass.is_published == True)
        .options(
            joinedload(SchoolClass.groups)
            .joinedload(ProjectGroup.projects)
            .joinedload(Project.team_members)
            .joinedload(ProjectTeamMember.student)
        )
        .order_by(SchoolClass.display_order)
        .all()
    )
    result = []
    for sc in classes:
        groups = []
        for g in sc.groups:
            if not g.is_published:
                continue
            projs = []
            for p in g.projects:
                if not p.is_published:
                    continue
                projs.append(
                    {
                        "slug": p.slug,
                        "title": p.title,
                        "category": p.category,
                        "team": [tm.student.name for tm in p.team_members if tm.student],
                    }
                )
            groups.append({"code": g.code, "name": g.name, "projects": projs})
        result.append({"name": sc.name, "slug": sc.slug, "groups": groups})
    return result


# =====================================================================
# ADMIN ENDPOINTS — GLOBAL MEDIA LIBRARY
# =====================================================================

class MediaAssetWrite(BaseModel):
    title: str = ""
    file_url: str = Field(..., min_length=1, max_length=500)
    thumbnail_url: Optional[str] = None
    media_type: str = "image"
    scope: str = "school"
    category: str = "general"
    caption: str = ""
    alt_text: str = ""
    focal_position: str = "center"
    is_published: bool = True


@admin_router.post("/media-library/upload")
async def admin_upload_library_asset(
    file: UploadFile = File(...),
    scope: str = Form("school"),
    category: str = Form("general"),
    title: str = Form(""),
    caption: str = Form(""),
    alt_text: str = Form(""),
    db: Session = Depends(get_db),
):
    ct = (file.content_type or "").lower()
    if ct.startswith("video/"):
        info = await save_uploaded_video(file, subfolder="videos")
    else:
        info = await save_uploaded_image_with_meta(file, subfolder="library")

    asset = MediaAsset(
        title=title.strip() or (file.filename or "Media").rsplit(".", 1)[0],
        file_url=info["file_url"],
        thumbnail_url=info["thumbnail_url"],
        media_type=info["media_type"],
        scope=scope,
        category=category,
        caption=caption.strip(),
        alt_text=alt_text.strip(),
        is_published=True,
    )
    db.add(asset)
    db.commit()
    db.refresh(asset)
    return _serialize_asset(asset)


@admin_router.get("/media-library")
def admin_list_library(
    scope: Optional[str] = Query(None),
    media_type: Optional[str] = Query(None),
    search: Optional[str] = Query(None),
    db: Session = Depends(get_db),
):
    q = db.query(MediaAsset).order_by(MediaAsset.id.desc())
    if scope and scope != "all":
        q = q.filter(MediaAsset.scope == scope)
    if media_type and media_type != "all":
        q = q.filter(MediaAsset.media_type == media_type)
    rows = q.all()
    if search:
        s = search.strip().lower()
        rows = [
            a
            for a in rows
            if s in a.title.lower() or s in a.caption.lower() or s in a.alt_text.lower() or s in a.category.lower()
        ]
    return [_serialize_asset(a) for a in rows]


@admin_router.put("/media-library/{asset_id}")
def admin_update_library_asset(asset_id: int, payload: MediaAssetWrite, db: Session = Depends(get_db)):
    a = db.query(MediaAsset).filter(MediaAsset.id == asset_id).first()
    if not a:
        raise HTTPException(status_code=404, detail="Media asset not found.")
    for k, v in payload.model_dump().items():
        setattr(a, k, v)
    db.commit()
    db.refresh(a)
    return _serialize_asset(a)


@admin_router.delete("/media-library/{asset_id}", status_code=204)
def admin_delete_library_asset(asset_id: int, db: Session = Depends(get_db)):
    a = db.query(MediaAsset).filter(MediaAsset.id == asset_id).first()
    if not a:
        raise HTTPException(status_code=404, detail="Media asset not found.")
    delete_uploaded_file_if_local(a.file_url)
    if a.thumbnail_url and a.thumbnail_url != a.file_url:
        delete_uploaded_file_if_local(a.thumbnail_url)
    db.delete(a)
    db.commit()
    return None


# =====================================================================
# ADMIN ENDPOINTS — GLOBAL IMAGE SLOTS
# =====================================================================

class ImageSlotUpdate(BaseModel):
    desktop_media_id: Optional[int] = None
    desktop_url: Optional[str] = None
    mobile_url: Optional[str] = None
    caption: str = ""
    alt_text: str = ""
    focal_position: str = "center"
    is_visible: bool = True


@admin_router.get("/image-slots")
def admin_list_image_slots(page_scope: Optional[str] = Query(None), db: Session = Depends(get_db)):
    q = db.query(ImageSlot)
    if page_scope and page_scope != "all":
        q = q.filter(ImageSlot.page_scope == page_scope)
    return [_serialize_slot(s) for s in q.order_by(ImageSlot.page_scope, ImageSlot.display_order).all()]


@admin_router.put("/image-slots/{slot_key}")
def admin_update_image_slot(slot_key: str, payload: ImageSlotUpdate, db: Session = Depends(get_db)):
    slot = db.query(ImageSlot).filter(ImageSlot.slot_key == slot_key).first()
    if not slot:
        raise HTTPException(status_code=404, detail="Image slot not found.")
    for k, v in payload.model_dump().items():
        setattr(slot, k, v)
    db.commit()
    db.refresh(slot)
    return _serialize_slot(slot)


# =====================================================================
# ADMIN ENDPOINTS — DEDICATED VIRTUAL TOUR VIDEO & CHAPTERS
# =====================================================================

class TourUpdatePayload(BaseModel):
    title: str = Field(..., min_length=1, max_length=220)
    subtitle: str = ""
    description: str = ""
    video_url: Optional[str] = None
    external_video_url: Optional[str] = None
    poster_url: Optional[str] = None
    subtitle_url: Optional[str] = None
    is_published: bool = True
    is_draft: bool = False


class ChapterWritePayload(BaseModel):
    chapter_number: int = 1
    slug: Optional[str] = None
    title: str = Field(..., min_length=1, max_length=180)
    description: str = ""
    timestamp_seconds: int = 0
    thumbnail_url: Optional[str] = None
    supporting_images: List[Dict[str, Any]] = []
    linked_route: str = ""
    display_order: int = 0
    is_published: bool = True


class TourHotspotPayload(BaseModel):
    chapter_id: Optional[int] = None
    label: str = Field(..., min_length=1, max_length=160)
    description: str = ""
    target_url: str = Field(..., min_length=1, max_length=300)
    timestamp_seconds: int = 0
    display_order: int = 0


def _get_tour(db: Session) -> VirtualTour:
    tour = (
        db.query(VirtualTour)
        .options(joinedload(VirtualTour.chapters), joinedload(VirtualTour.hotspots))
        .filter(VirtualTour.slug == "main-campus-tour")
        .first()
    )
    if not tour:
        raise HTTPException(status_code=404, detail="Virtual tour not initialized.")
    return tour


@admin_router.get("/virtual-tour")
def admin_get_virtual_tour(db: Session = Depends(get_db)):
    return _serialize_tour(_get_tour(db), only_published=False)


@admin_router.put("/virtual-tour")
def admin_update_virtual_tour(payload: TourUpdatePayload, db: Session = Depends(get_db)):
    tour = _get_tour(db)
    for k, v in payload.model_dump().items():
        setattr(tour, k, v)
    db.commit()
    return _serialize_tour(_get_tour(db), only_published=False)


@admin_router.post("/virtual-tour/upload-video")
async def admin_upload_tour_video(file: UploadFile = File(...)):
    return await save_uploaded_video(file, subfolder="tour-videos")


@admin_router.post("/virtual-tour/chapters", status_code=201)
def admin_create_chapter(payload: ChapterWritePayload, db: Session = Depends(get_db)):
    tour = _get_tour(db)
    ch = TourChapter(
        tour_id=tour.id,
        chapter_number=payload.chapter_number,
        slug=_slugify(payload.slug or payload.title),
        title=payload.title.strip(),
        description=payload.description,
        timestamp_seconds=max(0, payload.timestamp_seconds),
        thumbnail_url=payload.thumbnail_url,
        supporting_images=payload.supporting_images,
        linked_route=payload.linked_route,
        display_order=payload.display_order or payload.chapter_number,
        is_published=payload.is_published,
    )
    db.add(ch)
    db.commit()
    return _serialize_tour(_get_tour(db), only_published=False)


@admin_router.put("/virtual-tour/chapters/{chapter_id}")
def admin_update_chapter(chapter_id: int, payload: ChapterWritePayload, db: Session = Depends(get_db)):
    ch = db.query(TourChapter).filter(TourChapter.id == chapter_id).first()
    if not ch:
        raise HTTPException(status_code=404, detail="Chapter not found.")
    ch.chapter_number = payload.chapter_number
    ch.slug = _slugify(payload.slug or payload.title)
    ch.title = payload.title.strip()
    ch.description = payload.description
    ch.timestamp_seconds = max(0, payload.timestamp_seconds)
    ch.thumbnail_url = payload.thumbnail_url
    ch.supporting_images = payload.supporting_images
    ch.linked_route = payload.linked_route
    ch.display_order = payload.display_order
    ch.is_published = payload.is_published
    db.commit()
    return _serialize_tour(_get_tour(db), only_published=False)


@admin_router.delete("/virtual-tour/chapters/{chapter_id}", status_code=204)
def admin_delete_chapter(chapter_id: int, db: Session = Depends(get_db)):
    ch = db.query(TourChapter).filter(TourChapter.id == chapter_id).first()
    if not ch:
        raise HTTPException(status_code=404, detail="Chapter not found.")
    db.delete(ch)
    db.commit()
    return None


@admin_router.post("/virtual-tour/hotspots", status_code=201)
def admin_create_tour_hotspot(payload: TourHotspotPayload, db: Session = Depends(get_db)):
    tour = _get_tour(db)
    db.add(TourHotspot(tour_id=tour.id, **payload.model_dump()))
    db.commit()
    return _serialize_tour(_get_tour(db), only_published=False)


@admin_router.delete("/virtual-tour/hotspots/{hotspot_id}", status_code=204)
def admin_delete_tour_hotspot(hotspot_id: int, db: Session = Depends(get_db)):
    hs = db.query(TourHotspot).filter(TourHotspot.id == hotspot_id).first()
    if not hs:
        raise HTTPException(status_code=404, detail="Hotspot not found.")
    db.delete(hs)
    db.commit()
    return None
