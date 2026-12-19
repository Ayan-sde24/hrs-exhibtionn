import os
import secrets
from functools import lru_cache
from pathlib import Path
from typing import List

from pydantic_settings import BaseSettings, SettingsConfigDict

BASE_DIR = Path(__file__).resolve().parent.parent


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=str(BASE_DIR / ".env"),
        env_file_encoding="utf-8",
        extra="ignore",
    )

    APP_ENV: str = "development"
    DATABASE_URL: str = f"sqlite:///{(BASE_DIR / 'hrs_exhibition.db').as_posix()}"
    SECRET_KEY: str = ""
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 720
    ALGORITHM: str = "HS256"
    CORS_ORIGINS: str = "http://localhost:5173,http://127.0.0.1:5173"
    UPLOAD_DIR: str = str(BASE_DIR / "uploads")
    MAX_UPLOAD_SIZE_MB: int = 8
    MAX_PANORAMA_SIZE_MB: int = 25
    MAX_VIDEO_SIZE_MB: int = 80

    # Optional persistent cloud storage (Cloudinary) for production deployments
    CLOUDINARY_CLOUD_NAME: str = ""
    CLOUDINARY_API_KEY: str = ""
    CLOUDINARY_API_SECRET: str = ""
    CLOUDINARY_FOLDER: str = "hrs-exhibition"

    @property
    def use_cloudinary(self) -> bool:
        return bool(
            self.CLOUDINARY_CLOUD_NAME.strip()
            and self.CLOUDINARY_API_KEY.strip()
            and self.CLOUDINARY_API_SECRET.strip()
        )

    @property
    def cors_origin_list(self) -> List[str]:
        origins = [o.strip() for o in self.CORS_ORIGINS.split(",") if o.strip()]
        return origins or ["http://localhost:5173"]

    @property
    def upload_path(self) -> Path:
        p = Path(self.UPLOAD_DIR)
        if not p.is_absolute():
            p = BASE_DIR / p
        p.mkdir(parents=True, exist_ok=True)
        return p.resolve()

    @property
    def normalized_database_url(self) -> str:
        url = self.DATABASE_URL.strip()
        # Render supplies postgres:// and SQLAlchemy 2.1+ defaults postgresql:// to psycopg (v3);
        # explicitly target psycopg2 which is installed via psycopg2-binary.
        if url.startswith("postgres://"):
            url = "postgresql+psycopg2://" + url[len("postgres://") :]
        elif url.startswith("postgresql://"):
            url = "postgresql+psycopg2://" + url[len("postgresql://") :]
        return url

    @property
    def resolved_secret_key(self) -> str:
        if self.SECRET_KEY and self.SECRET_KEY != "CHANGE_ME_TO_A_LONG_RANDOM_SECRET_KEY":
            return self.SECRET_KEY
        if self.APP_ENV.lower() == "production":
            raise RuntimeError(
                "SECRET_KEY must be set to a strong random value in production."
            )
        # Ephemeral dev-only fallback stored in env for process lifetime
        env_fallback = os.environ.get("_HRS_DEV_SECRET_KEY")
        if not env_fallback:
            env_fallback = secrets.token_urlsafe(48)
            os.environ["_HRS_DEV_SECRET_KEY"] = env_fallback
        return env_fallback


@lru_cache
def get_settings() -> Settings:
    return Settings()
