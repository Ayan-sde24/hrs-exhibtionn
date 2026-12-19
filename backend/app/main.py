from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

from app.config import get_settings
from app.database import Base, SessionLocal, engine
from app.routers import admin, auth, enhancement, public, virtual
from app.seed import seed_database
from app.seed_enhancement import run_safe_schema_upgrades

settings = get_settings()


@asynccontextmanager
async def lifespan(_app: FastAPI):
    # Ensure database schema exists, apply safe additive columns, and seed idempotently
    Base.metadata.create_all(bind=engine)
    run_safe_schema_upgrades(engine)
    db = SessionLocal()
    try:
        seed_database(db)
    finally:
        db.close()
    yield


app = FastAPI(
    title="Holy Rock School – Digital Exhibition 2026 API",
    description="REST API powering the Holy Rock School, Burdwan Digital Science & Computer Exhibition portal and CMS.",
    version="1.0.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origin_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.mount("/uploads", StaticFiles(directory=str(settings.upload_path)), name="uploads")

app.include_router(auth.router)
app.include_router(public.router)
app.include_router(admin.router)
app.include_router(virtual.public_router)
app.include_router(virtual.admin_router)
app.include_router(enhancement.public_router)
app.include_router(enhancement.admin_router)


@app.api_route("/", methods=["GET", "HEAD"], tags=["Health"])
def root_status():
    return {
        "status": "ok",
        "service": "Holy Rock School Digital Exhibition API",
        "health": "/api/health",
        "docs": "/docs",
    }


@app.get("/api/health", tags=["Health"])
def health_check():
    return {"status": "ok", "service": "hrs-exhibition-api"}
