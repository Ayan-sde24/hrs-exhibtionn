import re
from typing import Any, Dict, List, Optional

from fastapi import APIRouter, Depends, File, Form, HTTPException, Query, UploadFile, status
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session, joinedload

from app.database import get_db
from app.models import (
    ClassSection,
    ExhibitionMedia,
    ExhibitionRoom,
    Panorama,
    PanoramaHotspot,
    Project,
    ProjectGroup,
    ProjectTeamMember,
    QRCodeRecord,
    RoomLayoutElement,
    RoomZone,
    SchoolClass,
    SectionProjectAssignment,
    Simulation,
    WebsiteSetting,
)
from app.routers.public import serialize_class_summary, serialize_project_summary
from app.security import get_current_admin
from app.seed_virtual import sync_qr_records
from app.uploads import (
    delete_uploaded_file_if_local,
    save_uploaded_image,
    save_uploaded_image_with_meta,
    save_uploaded_video,
)

public_router = APIRouter(prefix="/api/public/virtual", tags=["Virtual Exhibition"])
admin_router = APIRouter(
    prefix="/api/admin/virtual",
    tags=["Virtual Exhibition Manager"],
    dependencies=[Depends(get_current_admin)],
)


def _slugify(val: str) -> str:
    return re.sub(r"[^a-zA-Z0-9]+", "-", val.strip().lower()).strip("-") or "viewpoint"


def _serialize_hotspot(h: PanoramaHotspot) -> dict:
    return {
        "id": h.id,
        "panorama_id": h.panorama_id,
        "hotspot_type": h.hotspot_type,
        "pitch": h.pitch,
        "yaw": h.yaw,
        "label": h.label,
        "description": h.description,
        "target_panorama_id": h.target_panorama_id,
        "target_url": h.target_url,
        "display_order": h.display_order,
    }


def _serialize_panorama(p: Panorama) -> dict:
    return {
        "id": p.id,
        "room_id": p.room_id,
        "zone_id": p.zone_id,
        "section_id": p.section_id,
        "title": p.title,
        "slug": p.slug,
        "description": p.description,
        "image_url": p.image_url,
        "preview_image": p.preview_image,
        "initial_pitch": p.initial_pitch,
        "initial_yaw": p.initial_yaw,
        "initial_hfov": p.initial_hfov,
        "pos_x": p.pos_x,
        "pos_y": p.pos_y,
        "display_order": p.display_order,
        "is_published": p.is_published,
        "hotspots": [_serialize_hotspot(h) for h in p.hotspots],
    }


def _serialize_media(m: ExhibitionMedia) -> dict:
    return {
        "id": m.id,
        "room_id": m.room_id,
        "zone_id": m.zone_id,
        "section_id": m.section_id,
        "project_id": m.project_id,
        "media_type": m.media_type,
        "category": m.category,
        "title": m.title,
        "caption": m.caption,
        "file_url": m.file_url,
        "thumbnail_url": m.thumbnail_url or m.file_url,
        "hotspots": m.hotspots or [],
        "display_order": m.display_order,
        "is_published": m.is_published,
        "is_featured": m.is_featured,
        "created_at": m.created_at.isoformat() if m.created_at else None,
    }


def _serialize_section_brief(sec: ClassSection) -> dict:
    return {
        "id": sec.id,
        "class_id": sec.class_id,
        "class_name": sec.school_class.name if sec.school_class else "",
        "class_slug": sec.school_class.slug if sec.school_class else "",
        "section_number": sec.section_number,
        "slug": sec.slug,
        "title": sec.title,
        "subtitle": sec.subtitle,
        "description": sec.description,
        "cover_image": sec.cover_image,
        "display_order": sec.display_order,
        "is_published": sec.is_published,
        "is_draft": sec.is_draft,
        "project_count": len(sec.assignments),
    }


def _serialize_room_payload(db: Session, room: ExhibitionRoom, only_published: bool = True) -> dict:
    zones_q = [z for z in room.zones if (z.is_published or not only_published)]
    all_sections = (
        db.query(ClassSection)
        .options(joinedload(ClassSection.school_class), joinedload(ClassSection.assignments))
        .order_by(ClassSection.class_id, ClassSection.section_number)
        .all()
    )
    sections_by_class: Dict[int, list] = {}
    for s in all_sections:
        if only_published and (not s.is_published or s.is_draft):
            continue
        sections_by_class.setdefault(s.class_id, []).append(_serialize_section_brief(s))

    zones_out = []
    for z in zones_q:
        sc = z.school_class
        zones_out.append(
            {
                "id": z.id,
                "room_id": z.room_id,
                "class_id": z.class_id,
                "class_name": sc.name if sc else z.label,
                "class_slug": sc.slug if sc else None,
                "label": z.label,
                "description": z.description,
                "color": z.color,
                "pos_x": z.pos_x,
                "pos_y": z.pos_y,
                "width": z.width,
                "height": z.height,
                "display_order": z.display_order,
                "is_published": z.is_published,
                "sections": sections_by_class.get(z.class_id, []) if z.class_id else [],
            }
        )

    elements_out = [
        {
            "id": e.id,
            "room_id": e.room_id,
            "zone_id": e.zone_id,
            "section_id": e.section_id,
            "element_type": e.element_type,
            "label": e.label,
            "pos_x": e.pos_x,
            "pos_y": e.pos_y,
            "width": e.width,
            "height": e.height,
            "rotation": e.rotation,
            "color": e.color,
            "meta": e.meta or {},
            "display_order": e.display_order,
        }
        for e in room.elements
    ]

    panos_out = [
        _serialize_panorama(p)
        for p in room.panoramas
        if (p.is_published or not only_published)
    ]

    media_q = db.query(ExhibitionMedia).filter(ExhibitionMedia.room_id == room.id)
    if only_published:
        media_q = media_q.filter(ExhibitionMedia.is_published == True)
    media_rows = media_q.order_by(ExhibitionMedia.display_order, ExhibitionMedia.id.desc()).all()

    return {
        "room": {
            "id": room.id,
            "name": room.name,
            "slug": room.slug,
            "description": room.description,
            "cover_image": room.cover_image,
            "floor_plan_image": room.floor_plan_image,
            "width_ratio": room.width_ratio,
            "height_ratio": room.height_ratio,
            "is_published": room.is_published,
            "is_draft": room.is_draft,
        },
        "zones": zones_out,
        "elements": elements_out,
        "panoramas": panos_out,
        "media": [_serialize_media(m) for m in media_rows],
    }


def _get_primary_room(db: Session) -> ExhibitionRoom:
    room = (
        db.query(ExhibitionRoom)
        .options(
            joinedload(ExhibitionRoom.zones).joinedload(RoomZone.school_class),
            joinedload(ExhibitionRoom.elements),
            joinedload(ExhibitionRoom.panoramas).joinedload(Panorama.hotspots),
        )
        .order_by(ExhibitionRoom.id)
        .first()
    )
    if not room:
        raise HTTPException(status_code=404, detail="Exhibition room not initialized.")
    return room


# =====================================================================
# PUBLIC ENDPOINTS
# =====================================================================

@public_router.get("/overview")
def get_department_overview(db: Session = Depends(get_db)):
    room = _get_primary_room(db)
    classes = (
        db.query(SchoolClass)
        .filter(SchoolClass.is_published == True)
        .options(
            joinedload(SchoolClass.groups)
            .joinedload(ProjectGroup.projects)
            .joinedload(Project.team_members)
        )
        .order_by(SchoolClass.display_order)
        .all()
    )
    all_sections = (
        db.query(ClassSection)
        .filter(ClassSection.is_published == True, ClassSection.is_draft == False)
        .options(joinedload(ClassSection.school_class), joinedload(ClassSection.assignments))
        .order_by(ClassSection.class_id, ClassSection.section_number)
        .all()
    )
    sec_map: Dict[int, list] = {}
    for s in all_sections:
        sec_map.setdefault(s.class_id, []).append(_serialize_section_brief(s))

    featured_projects = (
        db.query(Project)
        .join(ProjectGroup)
        .join(SchoolClass)
        .filter(Project.is_published == True, Project.is_featured == True)
        .options(
            joinedload(Project.group).joinedload(ProjectGroup.school_class),
            joinedload(Project.team_members).joinedload(ProjectTeamMember.student),
            joinedload(Project.charts),
            joinedload(Project.simulations),
        )
        .order_by(SchoolClass.display_order, ProjectGroup.display_order)
        .limit(6)
        .all()
    )
    total_projects = db.query(Project).filter(Project.is_published == True).count()
    total_sims = db.query(Simulation).filter(Simulation.is_enabled == True).count()
    total_panos = (
        db.query(Panorama)
        .filter(Panorama.is_published == True, Panorama.image_url != "")
        .count()
    )
    total_media = db.query(ExhibitionMedia).filter(ExhibitionMedia.is_published == True).count()

    return {
        "room": {
            "id": room.id,
            "name": room.name,
            "description": room.description,
            "cover_image": room.cover_image,
            "floor_plan_image": room.floor_plan_image,
        },
        "stats": {
            "total_classes": len(classes),
            "total_sections": len(all_sections),
            "total_projects": total_projects,
            "total_simulations": total_sims,
            "uploaded_panoramas": total_panos,
            "total_media": total_media,
        },
        "classes": [
            {
                **serialize_class_summary(c, True).model_dump(),
                "sections": sec_map.get(c.id, []),
            }
            for c in classes
        ],
        "featured_projects": [serialize_project_summary(p).model_dump() for p in featured_projects],
    }


@public_router.get("/room")
def get_public_room(db: Session = Depends(get_db)):
    room = _get_primary_room(db)
    return _serialize_room_payload(db, room, only_published=True)


@public_router.get("/media")
def get_public_media(
    category: Optional[str] = Query(None),
    zone_id: Optional[int] = Query(None),
    section_id: Optional[int] = Query(None),
    project_id: Optional[int] = Query(None),
    db: Session = Depends(get_db),
):
    q = db.query(ExhibitionMedia).filter(ExhibitionMedia.is_published == True)
    if category and category != "all":
        q = q.filter(ExhibitionMedia.category == category)
    if zone_id:
        q = q.filter(ExhibitionMedia.zone_id == zone_id)
    if section_id:
        q = q.filter(ExhibitionMedia.section_id == section_id)
    if project_id:
        q = q.filter(ExhibitionMedia.project_id == project_id)
    rows = q.order_by(ExhibitionMedia.display_order, ExhibitionMedia.id.desc()).all()
    return [_serialize_media(m) for m in rows]


@public_router.get("/panoramas")
def get_public_panoramas(db: Session = Depends(get_db)):
    panos = (
        db.query(Panorama)
        .filter(Panorama.is_published == True)
        .options(joinedload(Panorama.hotspots))
        .order_by(Panorama.display_order)
        .all()
    )
    return [_serialize_panorama(p) for p in panos]


@public_router.get("/project-location/{project_slug}")
def get_project_section_location(project_slug: str, db: Session = Depends(get_db)):
    proj = db.query(Project).filter(Project.slug == project_slug).first()
    if not proj:
        return {"assigned": False}
    assign = (
        db.query(SectionProjectAssignment)
        .options(joinedload(SectionProjectAssignment.section).joinedload(ClassSection.school_class))
        .filter(SectionProjectAssignment.project_id == proj.id)
        .first()
    )
    if not assign or not assign.section:
        return {"assigned": False}
    sec = assign.section
    return {
        "assigned": True,
        "section_id": sec.id,
        "section_slug": sec.slug,
        "section_title": sec.title,
        "section_number": sec.section_number,
        "class_slug": sec.school_class.slug,
        "class_name": sec.school_class.name,
        "position_label": assign.position_label,
        "url": f"/cs-department/{sec.school_class.slug}/{sec.slug}",
    }


@public_router.get("/classes/{class_slug}/sections/{section_slug}")
def get_public_section_detail(class_slug: str, section_slug: str, db: Session = Depends(get_db)):
    sc = (
        db.query(SchoolClass)
        .filter(SchoolClass.slug == class_slug, SchoolClass.is_published == True)
        .first()
    )
    if not sc:
        raise HTTPException(status_code=404, detail="Class not found.")

    sec = (
        db.query(ClassSection)
        .filter(
            ClassSection.class_id == sc.id,
            ClassSection.slug == section_slug,
            ClassSection.is_published == True,
        )
        .options(
            joinedload(ClassSection.school_class),
            joinedload(ClassSection.assignments)
            .joinedload(SectionProjectAssignment.project)
            .joinedload(Project.group)
            .joinedload(ProjectGroup.school_class),
            joinedload(ClassSection.assignments)
            .joinedload(SectionProjectAssignment.project)
            .joinedload(Project.team_members)
            .joinedload(ProjectTeamMember.student),
            joinedload(ClassSection.assignments)
            .joinedload(SectionProjectAssignment.project)
            .joinedload(Project.charts),
            joinedload(ClassSection.assignments)
            .joinedload(SectionProjectAssignment.project)
            .joinedload(Project.simulations),
            joinedload(ClassSection.assignments)
            .joinedload(SectionProjectAssignment.project)
            .joinedload(Project.images),
        )
        .first()
    )
    if not sec:
        raise HTTPException(status_code=404, detail="Section not found.")

    # Sibling sections in the same class
    siblings = (
        db.query(ClassSection)
        .filter(ClassSection.class_id == sc.id, ClassSection.is_published == True)
        .options(joinedload(ClassSection.school_class), joinedload(ClassSection.assignments))
        .order_by(ClassSection.section_number)
        .all()
    )

    # Assigned projects with enriched working model, charts, teams, and sims
    assigned_projects = []
    project_ids = []
    related_in_class_ids = set()
    for a in sorted(sec.assignments, key=lambda x: x.display_order):
        p = a.project
        if not p or not p.is_published:
            continue
        project_ids.append(p.id)
        related_in_class_ids.add(p.id)
        assigned_projects.append(
            {
                "assignment_id": a.id,
                "position_label": a.position_label,
                "summary": serialize_project_summary(p).model_dump(),
                "working_principle": p.working_principle,
                "problem_statement": p.problem_statement,
                "importance": p.importance,
                "real_world_applications": p.real_world_applications,
                "components_used": p.components_used or [],
                "technologies_involved": p.technologies_involved or [],
                "charts": [
                    {
                        "id": c.id,
                        "chart_number": c.chart_number,
                        "title": c.title,
                        "description": c.description,
                        "image_url": c.image_url,
                        "is_pending": c.is_pending,
                        "subtopics": c.subtopics or [],
                    }
                    for c in p.charts
                ],
                "simulations": [
                    {
                        "id": s.id,
                        "component_key": s.component_key,
                        "title": s.title,
                        "description": s.description,
                        "config": s.config or {},
                        "display_order": s.display_order,
                        "is_enabled": s.is_enabled,
                    }
                    for s in p.simulations
                    if s.is_enabled
                ],
                "images": [
                    {"id": img.id, "image_url": img.image_url, "caption": img.caption, "image_type": img.image_type}
                    for img in p.images
                ],
                "team_members": [
                    {"id": tm.id, "name": tm.student.name if tm.student else "", "role": tm.role}
                    for tm in p.team_members
                ],
            }
        )

    # Related projects from sibling sections in the same class
    other_class_projects = (
        db.query(Project)
        .join(ProjectGroup)
        .filter(ProjectGroup.class_id == sc.id, Project.is_published == True)
        .options(
            joinedload(Project.group).joinedload(ProjectGroup.school_class),
            joinedload(Project.team_members).joinedload(ProjectTeamMember.student),
            joinedload(Project.charts),
            joinedload(Project.simulations),
        )
        .all()
    )
    related_projects = [
        serialize_project_summary(op).model_dump()
        for op in other_class_projects
        if op.id not in related_in_class_ids
    ]

    # Section media (display photos, project photos, chart photos, videos)
    media_rows = (
        db.query(ExhibitionMedia)
        .filter(
            ExhibitionMedia.is_published == True,
            (ExhibitionMedia.section_id == sec.id)
            | (ExhibitionMedia.project_id.in_(project_ids) if project_ids else False),
        )
        .order_by(ExhibitionMedia.display_order, ExhibitionMedia.id.desc())
        .all()
    )

    # Linked panorama(s) for this section or class zone
    linked_pano = (
        db.query(Panorama)
        .options(joinedload(Panorama.hotspots))
        .filter(Panorama.is_published == True, Panorama.section_id == sec.id)
        .first()
    )
    if not linked_pano:
        zone = db.query(RoomZone).filter(RoomZone.class_id == sc.id).first()
        if zone:
            linked_pano = (
                db.query(Panorama)
                .options(joinedload(Panorama.hotspots))
                .filter(Panorama.is_published == True, Panorama.zone_id == zone.id)
                .first()
            )

    return {
        "class_info": {"id": sc.id, "name": sc.name, "slug": sc.slug, "description": sc.description},
        "section": _serialize_section_brief(sec),
        "sibling_sections": [_serialize_section_brief(s) for s in siblings],
        "projects": assigned_projects,
        "related_projects": related_projects,
        "media": [_serialize_media(m) for m in media_rows],
        "panorama": _serialize_panorama(linked_pano) if linked_pano else None,
    }


# =====================================================================
# ADMIN ENDPOINTS — VIRTUAL EXHIBITION MANAGER
# =====================================================================

class RoomUpdatePayload(BaseModel):
    name: str = Field(..., min_length=1, max_length=180)
    description: str = ""
    cover_image: Optional[str] = None
    floor_plan_image: Optional[str] = None
    width_ratio: float = 16.0
    height_ratio: float = 10.0
    is_published: bool = True
    is_draft: bool = False


class ZoneItemPayload(BaseModel):
    id: Optional[int] = None
    class_id: Optional[int] = None
    label: str
    description: str = ""
    color: str = "#0EA5E9"
    pos_x: float
    pos_y: float
    width: float
    height: float
    display_order: int = 0
    is_published: bool = True


class ElementItemPayload(BaseModel):
    id: Optional[int] = None
    zone_id: Optional[int] = None
    section_id: Optional[int] = None
    element_type: str = "table"
    label: str = ""
    pos_x: float
    pos_y: float
    width: float
    height: float
    rotation: float = 0.0
    color: str = "#334155"
    meta: Dict[str, Any] = {}
    display_order: int = 0


class LayoutSavePayload(BaseModel):
    zones: List[ZoneItemPayload]
    elements: List[ElementItemPayload]


class SectionUpdatePayload(BaseModel):
    title: str = Field(..., min_length=1, max_length=180)
    subtitle: str = ""
    description: str = ""
    cover_image: Optional[str] = None
    display_order: int = 0
    is_published: bool = True
    is_draft: bool = False


class SectionCreatePayload(SectionUpdatePayload):
    class_id: int
    section_number: int = 1
    slug: Optional[str] = None


class AssignmentMovePayload(BaseModel):
    project_id: int
    section_id: int
    position_label: str = ""
    display_order: int = 0


class MediaWritePayload(BaseModel):
    room_id: Optional[int] = None
    zone_id: Optional[int] = None
    section_id: Optional[int] = None
    project_id: Optional[int] = None
    media_type: str = "image"
    category: str = "overview"
    title: str = ""
    caption: str = ""
    file_url: str = Field(..., min_length=1, max_length=500)
    thumbnail_url: Optional[str] = None
    hotspots: List[Dict[str, Any]] = []
    display_order: int = 0
    is_published: bool = True
    is_featured: bool = False


class PanoramaHotspotPayload(BaseModel):
    id: Optional[int] = None
    hotspot_type: str = "scene"
    pitch: float = 0.0
    yaw: float = 0.0
    label: str
    description: str = ""
    target_panorama_id: Optional[int] = None
    target_url: Optional[str] = None
    display_order: int = 0


class PanoramaWritePayload(BaseModel):
    zone_id: Optional[int] = None
    section_id: Optional[int] = None
    title: str = Field(..., min_length=1, max_length=180)
    slug: Optional[str] = None
    description: str = ""
    image_url: str = ""
    preview_image: Optional[str] = None
    initial_pitch: float = 0.0
    initial_yaw: float = 0.0
    initial_hfov: float = 100.0
    pos_x: float = 50.0
    pos_y: float = 50.0
    display_order: int = 0
    is_published: bool = True
    hotspots: Optional[List[PanoramaHotspotPayload]] = None


class QRCreatePayload(BaseModel):
    label: str = Field(..., min_length=1, max_length=200)
    entity_type: str = "custom"
    target_path: str = Field(..., min_length=1, max_length=300)
    notes: str = ""


@admin_router.get("/room")
def admin_get_room(db: Session = Depends(get_db)):
    room = _get_primary_room(db)
    return _serialize_room_payload(db, room, only_published=False)


@admin_router.put("/room")
def admin_update_room(payload: RoomUpdatePayload, db: Session = Depends(get_db)):
    room = _get_primary_room(db)
    for k, v in payload.model_dump().items():
        setattr(room, k, v)
    db.commit()
    return _serialize_room_payload(db, _get_primary_room(db), only_published=False)


@admin_router.put("/layout")
def admin_save_layout(payload: LayoutSavePayload, db: Session = Depends(get_db)):
    room = _get_primary_room(db)

    # Update or create zones (preserving IDs so foreign keys remain intact)
    existing_zone_ids = {z.id for z in room.zones}
    kept_zone_ids = set()
    for idx, zi in enumerate(payload.zones, start=1):
        if zi.id and zi.id in existing_zone_ids:
            z = db.query(RoomZone).filter(RoomZone.id == zi.id).first()
            z.class_id = zi.class_id
            z.label = zi.label.strip()
            z.description = zi.description
            z.color = zi.color
            z.pos_x = max(0.0, min(98.0, zi.pos_x))
            z.pos_y = max(0.0, min(98.0, zi.pos_y))
            z.width = max(4.0, min(100.0, zi.width))
            z.height = max(4.0, min(100.0, zi.height))
            z.display_order = zi.display_order or idx
            z.is_published = zi.is_published
            kept_zone_ids.add(z.id)
        else:
            z = RoomZone(
                room_id=room.id,
                class_id=zi.class_id,
                label=zi.label.strip(),
                description=zi.description,
                color=zi.color,
                pos_x=max(0.0, min(98.0, zi.pos_x)),
                pos_y=max(0.0, min(98.0, zi.pos_y)),
                width=max(4.0, min(100.0, zi.width)),
                height=max(4.0, min(100.0, zi.height)),
                display_order=zi.display_order or idx,
                is_published=zi.is_published,
            )
            db.add(z)
            db.flush()
            kept_zone_ids.add(z.id)

    for zid in existing_zone_ids - kept_zone_ids:
        old = db.query(RoomZone).filter(RoomZone.id == zid).first()
        if old:
            db.delete(old)

    # Sync elements
    existing_el_ids = {e.id for e in room.elements}
    kept_el_ids = set()
    for idx, ei in enumerate(payload.elements, start=1):
        if ei.id and ei.id in existing_el_ids:
            el = db.query(RoomLayoutElement).filter(RoomLayoutElement.id == ei.id).first()
            el.zone_id = ei.zone_id if ei.zone_id in kept_zone_ids else None
            el.section_id = ei.section_id
            el.element_type = ei.element_type
            el.label = ei.label
            el.pos_x = max(0.0, min(98.0, ei.pos_x))
            el.pos_y = max(0.0, min(98.0, ei.pos_y))
            el.width = max(2.0, min(100.0, ei.width))
            el.height = max(2.0, min(100.0, ei.height))
            el.rotation = ei.rotation
            el.color = ei.color
            el.meta = ei.meta
            el.display_order = ei.display_order or idx
            kept_el_ids.add(el.id)
        else:
            el = RoomLayoutElement(
                room_id=room.id,
                zone_id=ei.zone_id if ei.zone_id in kept_zone_ids else None,
                section_id=ei.section_id,
                element_type=ei.element_type,
                label=ei.label,
                pos_x=max(0.0, min(98.0, ei.pos_x)),
                pos_y=max(0.0, min(98.0, ei.pos_y)),
                width=max(2.0, min(100.0, ei.width)),
                height=max(2.0, min(100.0, ei.height)),
                rotation=ei.rotation,
                color=ei.color,
                meta=ei.meta,
                display_order=ei.display_order or idx,
            )
            db.add(el)
            db.flush()
            kept_el_ids.add(el.id)

    for eid in existing_el_ids - kept_el_ids:
        old = db.query(RoomLayoutElement).filter(RoomLayoutElement.id == eid).first()
        if old:
            db.delete(old)

    db.commit()
    return _serialize_room_payload(db, _get_primary_room(db), only_published=False)


# --- Class Sections & Assignments ---
@admin_router.get("/sections")
def admin_list_sections(db: Session = Depends(get_db)):
    sections = (
        db.query(ClassSection)
        .options(
            joinedload(ClassSection.school_class),
            joinedload(ClassSection.assignments)
            .joinedload(SectionProjectAssignment.project)
            .joinedload(Project.group),
        )
        .order_by(ClassSection.class_id, ClassSection.section_number)
        .all()
    )
    out = []
    for s in sections:
        out.append(
            {
                **_serialize_section_brief(s),
                "assignments": [
                    {
                        "id": a.id,
                        "project_id": a.project_id,
                        "project_slug": a.project.slug,
                        "project_title": a.project.title,
                        "group_code": a.project.group.code if a.project and a.project.group else "",
                        "position_label": a.position_label,
                        "display_order": a.display_order,
                    }
                    for a in sorted(s.assignments, key=lambda x: x.display_order)
                    if a.project
                ],
            }
        )
    return out


@admin_router.post("/sections", status_code=201)
def admin_create_section(payload: SectionCreatePayload, db: Session = Depends(get_db)):
    slug = _slugify(payload.slug or f"section-{payload.section_number}")
    exists = (
        db.query(ClassSection)
        .filter(ClassSection.class_id == payload.class_id, ClassSection.slug == slug)
        .first()
    )
    if exists:
        raise HTTPException(status_code=400, detail="A section with this slug already exists for this class.")
    sec = ClassSection(
        class_id=payload.class_id,
        section_number=payload.section_number,
        slug=slug,
        title=payload.title,
        subtitle=payload.subtitle,
        description=payload.description,
        cover_image=payload.cover_image,
        display_order=payload.display_order or payload.section_number,
        is_published=payload.is_published,
        is_draft=payload.is_draft,
    )
    db.add(sec)
    db.commit()
    sync_qr_records(db)
    db.commit()
    db.refresh(sec)
    return _serialize_section_brief(sec)


@admin_router.put("/sections/{section_id}")
def admin_update_section(
    section_id: int, payload: SectionUpdatePayload, db: Session = Depends(get_db)
):
    sec = (
        db.query(ClassSection)
        .options(joinedload(ClassSection.school_class), joinedload(ClassSection.assignments))
        .filter(ClassSection.id == section_id)
        .first()
    )
    if not sec:
        raise HTTPException(status_code=404, detail="Section not found.")
    for k, v in payload.model_dump().items():
        setattr(sec, k, v)
    db.commit()
    db.refresh(sec)
    return _serialize_section_brief(sec)


@admin_router.put("/assignments")
def admin_move_project_assignment(payload: AssignmentMovePayload, db: Session = Depends(get_db)):
    proj = db.query(Project).filter(Project.id == payload.project_id).first()
    sec = db.query(ClassSection).filter(ClassSection.id == payload.section_id).first()
    if not proj or not sec:
        raise HTTPException(status_code=404, detail="Project or Section not found.")

    assign = (
        db.query(SectionProjectAssignment)
        .filter(SectionProjectAssignment.project_id == proj.id)
        .first()
    )
    if assign:
        assign.section_id = sec.id
        assign.position_label = payload.position_label
        assign.display_order = payload.display_order
    else:
        assign = SectionProjectAssignment(
            section_id=sec.id,
            project_id=proj.id,
            position_label=payload.position_label,
            display_order=payload.display_order,
        )
        db.add(assign)
    db.commit()
    return {"status": "updated", "project_id": proj.id, "section_id": sec.id, "position_label": assign.position_label}


# --- Media Manager (Photos & Videos) ---
@admin_router.post("/upload-media")
async def admin_upload_media_file(
    file: UploadFile = File(...),
    folder: str = Form("exhibition"),
):
    ct = (file.content_type or "").lower()
    if ct.startswith("video/"):
        return await save_uploaded_video(file, subfolder="videos")
    return await save_uploaded_image_with_meta(file, subfolder=folder)


@admin_router.post("/upload-panorama")
async def admin_upload_panorama_file(file: UploadFile = File(...)):
    url = await save_uploaded_image(file, subfolder="panoramas", is_panorama=True)
    return {"image_url": url}


@admin_router.get("/media")
def admin_list_media(
    category: Optional[str] = Query(None),
    section_id: Optional[int] = Query(None),
    db: Session = Depends(get_db),
):
    q = db.query(ExhibitionMedia)
    if category and category != "all":
        q = q.filter(ExhibitionMedia.category == category)
    if section_id:
        q = q.filter(ExhibitionMedia.section_id == section_id)
    rows = q.order_by(ExhibitionMedia.display_order, ExhibitionMedia.id.desc()).all()
    return [_serialize_media(m) for m in rows]


@admin_router.post("/media", status_code=201)
def admin_create_media(payload: MediaWritePayload, db: Session = Depends(get_db)):
    room = _get_primary_room(db)
    data = payload.model_dump()
    if not data.get("room_id"):
        data["room_id"] = room.id
    m = ExhibitionMedia(**data)
    db.add(m)
    db.commit()
    db.refresh(m)
    return _serialize_media(m)


@admin_router.put("/media/{media_id}")
def admin_update_media(media_id: int, payload: MediaWritePayload, db: Session = Depends(get_db)):
    m = db.query(ExhibitionMedia).filter(ExhibitionMedia.id == media_id).first()
    if not m:
        raise HTTPException(status_code=404, detail="Media item not found.")
    for k, v in payload.model_dump().items():
        if k == "room_id" and v is None:
            continue
        setattr(m, k, v)
    db.commit()
    db.refresh(m)
    return _serialize_media(m)


@admin_router.delete("/media/{media_id}", status_code=204)
def admin_delete_media(media_id: int, db: Session = Depends(get_db)):
    m = db.query(ExhibitionMedia).filter(ExhibitionMedia.id == media_id).first()
    if not m:
        raise HTTPException(status_code=404, detail="Media item not found.")
    delete_uploaded_file_if_local(m.file_url)
    if m.thumbnail_url and m.thumbnail_url != m.file_url:
        delete_uploaded_file_if_local(m.thumbnail_url)
    db.delete(m)
    db.commit()
    return None


# --- Panorama Manager ---
@admin_router.get("/panoramas")
def admin_list_panoramas(db: Session = Depends(get_db)):
    rows = (
        db.query(Panorama)
        .options(joinedload(Panorama.hotspots))
        .order_by(Panorama.display_order)
        .all()
    )
    return [_serialize_panorama(p) for p in rows]


@admin_router.post("/panoramas", status_code=201)
def admin_create_panorama(payload: PanoramaWritePayload, db: Session = Depends(get_db)):
    room = _get_primary_room(db)
    base_slug = _slugify(payload.slug or payload.title)
    slug = base_slug
    i = 2
    while db.query(Panorama).filter(Panorama.slug == slug).first():
        slug = f"{base_slug}-{i}"
        i += 1
    p = Panorama(
        room_id=room.id,
        zone_id=payload.zone_id,
        section_id=payload.section_id,
        title=payload.title.strip(),
        slug=slug,
        description=payload.description,
        image_url=payload.image_url,
        preview_image=payload.preview_image,
        initial_pitch=payload.initial_pitch,
        initial_yaw=payload.initial_yaw,
        initial_hfov=payload.initial_hfov,
        pos_x=payload.pos_x,
        pos_y=payload.pos_y,
        display_order=payload.display_order,
        is_published=payload.is_published,
    )
    db.add(p)
    db.flush()
    if payload.hotspots:
        for idx, h in enumerate(payload.hotspots, start=1):
            db.add(
                PanoramaHotspot(
                    panorama_id=p.id,
                    hotspot_type=h.hotspot_type,
                    pitch=h.pitch,
                    yaw=h.yaw,
                    label=h.label,
                    description=h.description,
                    target_panorama_id=h.target_panorama_id,
                    target_url=h.target_url,
                    display_order=h.display_order or idx,
                )
            )
    db.commit()
    db.refresh(p)
    return _serialize_panorama(p)


@admin_router.put("/panoramas/{panorama_id}")
def admin_update_panorama(
    panorama_id: int, payload: PanoramaWritePayload, db: Session = Depends(get_db)
):
    p = (
        db.query(Panorama)
        .options(joinedload(Panorama.hotspots))
        .filter(Panorama.id == panorama_id)
        .first()
    )
    if not p:
        raise HTTPException(status_code=404, detail="Panorama not found.")
    p.zone_id = payload.zone_id
    p.section_id = payload.section_id
    p.title = payload.title.strip()
    p.description = payload.description
    p.image_url = payload.image_url
    p.preview_image = payload.preview_image
    p.initial_pitch = payload.initial_pitch
    p.initial_yaw = payload.initial_yaw
    p.initial_hfov = payload.initial_hfov
    p.pos_x = payload.pos_x
    p.pos_y = payload.pos_y
    p.display_order = payload.display_order
    p.is_published = payload.is_published
    if payload.hotspots is not None:
        db.query(PanoramaHotspot).filter(PanoramaHotspot.panorama_id == p.id).delete()
        for idx, h in enumerate(payload.hotspots, start=1):
            db.add(
                PanoramaHotspot(
                    panorama_id=p.id,
                    hotspot_type=h.hotspot_type,
                    pitch=h.pitch,
                    yaw=h.yaw,
                    label=h.label,
                    description=h.description,
                    target_panorama_id=h.target_panorama_id,
                    target_url=h.target_url,
                    display_order=h.display_order or idx,
                )
            )
    db.commit()
    db.refresh(p)
    return _serialize_panorama(p)


@admin_router.delete("/panoramas/{panorama_id}", status_code=204)
def admin_delete_panorama(panorama_id: int, db: Session = Depends(get_db)):
    p = db.query(Panorama).filter(Panorama.id == panorama_id).first()
    if not p:
        raise HTTPException(status_code=404, detail="Panorama not found.")
    delete_uploaded_file_if_local(p.image_url)
    db.delete(p)
    db.commit()
    return None


# --- QR Code Manager ---
@admin_router.get("/qr-codes")
def admin_list_qr_codes(db: Session = Depends(get_db)):
    base_setting = db.query(WebsiteSetting).filter(WebsiteSetting.key == "public_base_url").first()
    records = db.query(QRCodeRecord).order_by(QRCodeRecord.entity_type, QRCodeRecord.id).all()
    return {
        "public_base_url": base_setting.value.strip().rstrip("/") if base_setting and base_setting.value else "",
        "records": [
            {
                "id": r.id,
                "label": r.label,
                "entity_type": r.entity_type,
                "entity_id": r.entity_id,
                "target_path": r.target_path,
                "notes": r.notes,
                "scan_count": r.scan_count,
                "is_active": r.is_active,
            }
            for r in records
        ],
    }


@admin_router.post("/qr-codes/sync")
def admin_sync_qr_codes(db: Session = Depends(get_db)):
    created = sync_qr_records(db)
    db.commit()
    return {"created": created}


@admin_router.post("/qr-codes", status_code=201)
def admin_create_qr_code(payload: QRCreatePayload, db: Session = Depends(get_db)):
    path = payload.target_path.strip()
    if not path.startswith("/"):
        path = "/" + path
    if db.query(QRCodeRecord).filter(QRCodeRecord.target_path == path).first():
        raise HTTPException(status_code=400, detail="QR code for this path already exists.")
    r = QRCodeRecord(
        label=payload.label.strip(),
        entity_type=payload.entity_type,
        target_path=path,
        notes=payload.notes,
        is_active=True,
    )
    db.add(r)
    db.commit()
    db.refresh(r)
    return {
        "id": r.id,
        "label": r.label,
        "entity_type": r.entity_type,
        "target_path": r.target_path,
        "notes": r.notes,
        "is_active": r.is_active,
    }


@admin_router.delete("/qr-codes/{qr_id}", status_code=204)
def admin_delete_qr_code(qr_id: int, db: Session = Depends(get_db)):
    r = db.query(QRCodeRecord).filter(QRCodeRecord.id == qr_id).first()
    if not r:
        raise HTTPException(status_code=404, detail="QR code not found.")
    db.delete(r)
    db.commit()
    return None
