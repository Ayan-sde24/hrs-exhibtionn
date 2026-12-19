import re
from typing import List, Optional

from fastapi import APIRouter, Depends, File, Form, HTTPException, Query, UploadFile, status
from sqlalchemy import func
from sqlalchemy.orm import Session, joinedload

from app.database import get_db
from app.models import (
    AdminUser,
    Enquiry,
    FacultyMember,
    GalleryCategory,
    GalleryImage,
    HomepageSection,
    Project,
    ProjectChart,
    ProjectGroup,
    ProjectImage,
    ProjectTeamMember,
    ProjectTopic,
    SchoolClass,
    SchoolTimeline,
    Simulation,
    Student,
    WebsiteSetting,
)
from app.routers.public import serialize_class_summary, serialize_project_summary
from app.schemas import (
    AdminOverviewOut,
    ClassSummaryOut,
    ClassWrite,
    EnquiryOut,
    EnquiryUpdate,
    FacultyOut,
    FacultyWrite,
    GalleryCategoryOut,
    GalleryCategoryWrite,
    GalleryImageOut,
    GalleryImageWrite,
    GroupOut,
    GroupWrite,
    HomepageSectionOut,
    HomepageSectionWrite,
    ProjectDetailOut,
    ProjectSummaryOut,
    ProjectWrite,
    SettingOut,
    SettingUpdateBatch,
    StudentOut,
    TeamMemberOut,
    TimelineOut,
    TimelineWrite,
)
from app.security import get_current_admin
from app.uploads import delete_uploaded_file_if_local, save_uploaded_image

router = APIRouter(
    prefix="/api/admin",
    tags=["Admin CMS"],
    dependencies=[Depends(get_current_admin)],
)


def _slugify(value: str) -> str:
    s = re.sub(r"[^a-zA-Z0-9]+", "-", value.strip().lower()).strip("-")
    return s or "item"


def _unique_slug(db: Session, model, base: str, exclude_id: Optional[int] = None) -> str:
    slug = _slugify(base)
    candidate = slug
    counter = 2
    while True:
        q = db.query(model).filter(model.slug == candidate)
        if exclude_id is not None:
            q = q.filter(model.id != exclude_id)
        if not q.first():
            return candidate
        candidate = f"{slug}-{counter}"
        counter += 1


# ---------- Overview ----------
@router.get("/overview", response_model=AdminOverviewOut)
def get_overview(db: Session = Depends(get_db)):
    total_projects = db.query(Project).count()
    published_projects = db.query(Project).filter(Project.is_published == True).count()
    total_classes = db.query(SchoolClass).count()
    total_groups = db.query(ProjectGroup).count()
    total_unique_students = db.query(Student).count()
    total_team_assignments = db.query(ProjectTeamMember).count()
    total_gallery_images = db.query(GalleryImage).count()
    total_faculty = db.query(FacultyMember).count()
    total_enquiries = db.query(Enquiry).count()
    pending_enquiries = db.query(Enquiry).filter(Enquiry.status == "pending").count()

    classes = (
        db.query(SchoolClass)
        .options(joinedload(SchoolClass.groups).joinedload(ProjectGroup.projects))
        .order_by(SchoolClass.display_order)
        .all()
    )
    projects_by_class = [
        {
            "name": c.short_label or c.name,
            "full_name": c.name,
            "projects": sum(len(g.projects) for g in c.groups),
            "groups": len(c.groups),
        }
        for c in classes
    ]

    enq_type_rows = (
        db.query(Enquiry.enquiry_type, func.count(Enquiry.id))
        .group_by(Enquiry.enquiry_type)
        .all()
    )
    enquiries_by_type = [{"type": t, "count": cnt} for t, cnt in enq_type_rows]

    recent_enquiries = (
        db.query(Enquiry).order_by(Enquiry.created_at.desc()).limit(5).all()
    )
    recent_proj_rows = (
        db.query(Project)
        .options(joinedload(Project.group).joinedload(ProjectGroup.school_class))
        .order_by(Project.updated_at.desc())
        .limit(6)
        .all()
    )
    recent_projects = [
        {
            "id": p.id,
            "slug": p.slug,
            "title": p.title,
            "class_name": p.group.school_class.name,
            "group_code": p.group.code,
            "is_published": p.is_published,
            "updated_at": p.updated_at.isoformat(),
        }
        for p in recent_proj_rows
    ]

    return AdminOverviewOut(
        total_projects=total_projects,
        published_projects=published_projects,
        total_classes=total_classes,
        total_groups=total_groups,
        total_unique_students=total_unique_students,
        total_team_assignments=total_team_assignments,
        total_gallery_images=total_gallery_images,
        total_faculty=total_faculty,
        total_enquiries=total_enquiries,
        pending_enquiries=pending_enquiries,
        projects_by_class=projects_by_class,
        enquiries_by_type=enquiries_by_type,
        recent_enquiries=recent_enquiries,
        recent_projects=recent_projects,
    )


# ---------- Upload ----------
@router.post("/upload")
async def upload_image(
    file: UploadFile = File(...),
    folder: str = Form("general"),
):
    url = await save_uploaded_image(file, subfolder=folder)
    return {"image_url": url}


@router.post("/upload/multiple")
async def upload_multiple_images(
    files: List[UploadFile] = File(...),
    folder: str = Form("gallery"),
):
    urls = []
    for f in files:
        urls.append(await save_uploaded_image(f, subfolder=folder))
    return {"image_urls": urls}


# ---------- Classes ----------
@router.get("/classes", response_model=List[ClassSummaryOut])
def admin_list_classes(db: Session = Depends(get_db)):
    rows = (
        db.query(SchoolClass)
        .options(
            joinedload(SchoolClass.groups)
            .joinedload(ProjectGroup.projects)
            .joinedload(Project.team_members)
        )
        .order_by(SchoolClass.display_order)
        .all()
    )
    return [serialize_class_summary(c, False) for c in rows]


@router.post("/classes", response_model=ClassSummaryOut, status_code=201)
def admin_create_class(payload: ClassWrite, db: Session = Depends(get_db)):
    slug = _unique_slug(db, SchoolClass, payload.slug or payload.name)
    sc = SchoolClass(
        name=payload.name.strip(),
        slug=slug,
        short_label=payload.short_label.strip() or payload.name.strip(),
        description=payload.description,
        theme_accent=payload.theme_accent,
        representative_image=payload.representative_image,
        display_order=payload.display_order,
        is_published=payload.is_published,
    )
    db.add(sc)
    db.commit()
    db.refresh(sc)
    return serialize_class_summary(sc, False)


@router.put("/classes/{class_id}", response_model=ClassSummaryOut)
def admin_update_class(class_id: int, payload: ClassWrite, db: Session = Depends(get_db)):
    sc = db.query(SchoolClass).filter(SchoolClass.id == class_id).first()
    if not sc:
        raise HTTPException(status_code=404, detail="Class not found.")
    if payload.slug and payload.slug != sc.slug:
        sc.slug = _unique_slug(db, SchoolClass, payload.slug, exclude_id=class_id)
    sc.name = payload.name.strip()
    sc.short_label = payload.short_label.strip() or sc.short_label
    sc.description = payload.description
    sc.theme_accent = payload.theme_accent
    sc.representative_image = payload.representative_image
    sc.display_order = payload.display_order
    sc.is_published = payload.is_published
    db.commit()
    db.refresh(sc)
    return serialize_class_summary(sc, False)


@router.delete("/classes/{class_id}", status_code=204)
def admin_delete_class(class_id: int, db: Session = Depends(get_db)):
    sc = db.query(SchoolClass).filter(SchoolClass.id == class_id).first()
    if not sc:
        raise HTTPException(status_code=404, detail="Class not found.")
    db.delete(sc)
    db.commit()
    return None


# ---------- Groups ----------
@router.get("/groups", response_model=List[GroupOut])
def admin_list_groups(
    class_id: Optional[int] = Query(None), db: Session = Depends(get_db)
):
    q = (
        db.query(ProjectGroup)
        .options(
            joinedload(ProjectGroup.projects)
            .joinedload(Project.team_members)
            .joinedload(ProjectTeamMember.student),
            joinedload(ProjectGroup.projects).joinedload(Project.charts),
            joinedload(ProjectGroup.projects).joinedload(Project.simulations),
            joinedload(ProjectGroup.school_class),
        )
        .order_by(ProjectGroup.class_id, ProjectGroup.display_order)
    )
    if class_id:
        q = q.filter(ProjectGroup.class_id == class_id)
    groups = q.all()
    return [
        GroupOut(
            id=g.id,
            class_id=g.class_id,
            code=g.code,
            name=g.name,
            description=g.description,
            display_order=g.display_order,
            is_published=g.is_published,
            projects=[serialize_project_summary(p) for p in g.projects],
        )
        for g in groups
    ]


@router.post("/groups", response_model=GroupOut, status_code=201)
def admin_create_group(payload: GroupWrite, db: Session = Depends(get_db)):
    sc = db.query(SchoolClass).filter(SchoolClass.id == payload.class_id).first()
    if not sc:
        raise HTTPException(status_code=404, detail="Target class not found.")
    g = ProjectGroup(
        class_id=payload.class_id,
        code=payload.code.strip(),
        name=payload.name.strip(),
        description=payload.description,
        display_order=payload.display_order,
        is_published=payload.is_published,
    )
    db.add(g)
    db.commit()
    db.refresh(g)
    return GroupOut(
        id=g.id,
        class_id=g.class_id,
        code=g.code,
        name=g.name,
        description=g.description,
        display_order=g.display_order,
        is_published=g.is_published,
        projects=[],
    )


@router.put("/groups/{group_id}", response_model=GroupOut)
def admin_update_group(group_id: int, payload: GroupWrite, db: Session = Depends(get_db)):
    g = db.query(ProjectGroup).filter(ProjectGroup.id == group_id).first()
    if not g:
        raise HTTPException(status_code=404, detail="Group not found.")
    g.class_id = payload.class_id
    g.code = payload.code.strip()
    g.name = payload.name.strip()
    g.description = payload.description
    g.display_order = payload.display_order
    g.is_published = payload.is_published
    db.commit()
    db.refresh(g)
    return GroupOut(
        id=g.id,
        class_id=g.class_id,
        code=g.code,
        name=g.name,
        description=g.description,
        display_order=g.display_order,
        is_published=g.is_published,
        projects=[],
    )


@router.delete("/groups/{group_id}", status_code=204)
def admin_delete_group(group_id: int, db: Session = Depends(get_db)):
    g = db.query(ProjectGroup).filter(ProjectGroup.id == group_id).first()
    if not g:
        raise HTTPException(status_code=404, detail="Group not found.")
    db.delete(g)
    db.commit()
    return None


# ---------- Projects ----------
def _sync_project_relations(db: Session, p: Project, payload: ProjectWrite) -> None:
    if payload.team_members is not None:
        db.query(ProjectTeamMember).filter(ProjectTeamMember.project_id == p.id).delete()
        db.flush()
        class_label = p.group.school_class.name if p.group and p.group.school_class else ""
        seen_student_ids = set()
        for idx, tm in enumerate(payload.team_members, start=1):
            nm = tm.name.strip()
            if not nm:
                continue
            student = db.query(Student).filter(Student.name == nm).first()
            if not student:
                student = Student(name=nm, class_label=class_label)
                db.add(student)
                db.flush()
            if student.id in seen_student_ids:
                continue
            seen_student_ids.add(student.id)
            db.add(
                ProjectTeamMember(
                    project_id=p.id,
                    student_id=student.id,
                    role=tm.role or "Team Member",
                    display_order=tm.display_order or idx,
                )
            )

    if payload.topics is not None:
        db.query(ProjectTopic).filter(ProjectTopic.project_id == p.id).delete()
        for idx, t in enumerate(payload.topics, start=1):
            db.add(
                ProjectTopic(
                    project_id=p.id,
                    topic_type=t.topic_type,
                    title=t.title,
                    description=t.description,
                    key_points=t.key_points,
                    display_order=t.display_order or idx,
                )
            )

    if payload.charts is not None:
        db.query(ProjectChart).filter(ProjectChart.project_id == p.id).delete()
        for idx, c in enumerate(payload.charts, start=1):
            db.add(
                ProjectChart(
                    project_id=p.id,
                    chart_number=c.chart_number,
                    title=c.title,
                    description=c.description,
                    subtopics=c.subtopics,
                    image_url=c.image_url,
                    is_pending=c.is_pending,
                    display_order=c.display_order or idx,
                )
            )

    if payload.images is not None:
        db.query(ProjectImage).filter(ProjectImage.project_id == p.id).delete()
        for idx, img in enumerate(payload.images, start=1):
            db.add(
                ProjectImage(
                    project_id=p.id,
                    image_url=img.image_url,
                    caption=img.caption,
                    image_type=img.image_type,
                    display_order=img.display_order or idx,
                )
            )

    if payload.simulations is not None:
        db.query(Simulation).filter(Simulation.project_id == p.id).delete()
        for idx, sim in enumerate(payload.simulations, start=1):
            db.add(
                Simulation(
                    project_id=p.id,
                    component_key=sim.component_key,
                    title=sim.title,
                    description=sim.description,
                    config=sim.config,
                    display_order=sim.display_order or idx,
                    is_enabled=sim.is_enabled,
                )
            )


def _load_project_detail_admin(db: Session, project_id: int) -> ProjectDetailOut:
    p = (
        db.query(Project)
        .filter(Project.id == project_id)
        .options(
            joinedload(Project.group).joinedload(ProjectGroup.school_class),
            joinedload(Project.team_members).joinedload(ProjectTeamMember.student),
            joinedload(Project.topics),
            joinedload(Project.charts),
            joinedload(Project.images),
            joinedload(Project.simulations),
        )
        .first()
    )
    if not p:
        raise HTTPException(status_code=404, detail="Project not found.")
    return ProjectDetailOut(
        id=p.id,
        group_id=p.group_id,
        group_code=p.group.code,
        group_name=p.group.name,
        class_id=p.group.school_class.id,
        class_name=p.group.school_class.name,
        class_slug=p.group.school_class.slug,
        slug=p.slug,
        title=p.title,
        subtitle=p.subtitle,
        category=p.category,
        project_type=p.project_type,
        cover_image=p.cover_image,
        summary=p.summary,
        problem_statement=p.problem_statement,
        importance=p.importance,
        real_world_applications=p.real_world_applications,
        working_principle=p.working_principle,
        working_steps=p.working_steps or [],
        components_used=p.components_used or [],
        technologies_involved=p.technologies_involved or [],
        key_terminology=p.key_terminology or [],
        advantages=p.advantages or [],
        limitations=p.limitations or [],
        external_resources=p.external_resources or [],
        related_project_slugs=p.related_project_slugs or [],
        meta_details=p.meta_details or {},
        allocation_note=p.allocation_note,
        educational_objectives=p.educational_objectives,
        video_url=p.video_url,
        display_order=p.display_order,
        is_published=p.is_published,
        is_featured=p.is_featured,
        team_members=[
            TeamMemberOut(
                id=tm.id,
                student_id=tm.student_id,
                name=tm.student.name if tm.student else "",
                role=tm.role,
                display_order=tm.display_order,
            )
            for tm in p.team_members
        ],
        topics=p.topics,
        charts=p.charts,
        images=p.images,
        simulations=p.simulations,
        related_projects=[],
        previous_project=None,
        next_project=None,
        created_at=p.created_at,
        updated_at=p.updated_at,
    )


@router.get("/projects", response_model=List[ProjectSummaryOut])
def admin_list_projects(db: Session = Depends(get_db)):
    rows = (
        db.query(Project)
        .join(ProjectGroup)
        .join(SchoolClass)
        .options(
            joinedload(Project.group).joinedload(ProjectGroup.school_class),
            joinedload(Project.team_members).joinedload(ProjectTeamMember.student),
            joinedload(Project.charts),
            joinedload(Project.simulations),
        )
        .order_by(SchoolClass.display_order, ProjectGroup.display_order, Project.display_order)
        .all()
    )
    return [serialize_project_summary(p) for p in rows]


@router.get("/projects/{project_id}", response_model=ProjectDetailOut)
def admin_get_project(project_id: int, db: Session = Depends(get_db)):
    return _load_project_detail_admin(db, project_id)


@router.post("/projects", response_model=ProjectDetailOut, status_code=201)
def admin_create_project(payload: ProjectWrite, db: Session = Depends(get_db)):
    group = (
        db.query(ProjectGroup)
        .options(joinedload(ProjectGroup.school_class))
        .filter(ProjectGroup.id == payload.group_id)
        .first()
    )
    if not group:
        raise HTTPException(status_code=404, detail="Target group not found.")
    slug = _unique_slug(db, Project, payload.slug or f"{group.code}-{payload.title}")
    p = Project(
        group_id=payload.group_id,
        slug=slug,
        title=payload.title.strip(),
        subtitle=payload.subtitle,
        category=payload.category,
        project_type=payload.project_type,
        cover_image=payload.cover_image,
        summary=payload.summary,
        problem_statement=payload.problem_statement,
        importance=payload.importance,
        real_world_applications=payload.real_world_applications,
        working_principle=payload.working_principle,
        working_steps=payload.working_steps,
        components_used=payload.components_used,
        technologies_involved=payload.technologies_involved,
        key_terminology=payload.key_terminology,
        advantages=payload.advantages,
        limitations=payload.limitations,
        external_resources=payload.external_resources,
        related_project_slugs=payload.related_project_slugs,
        meta_details=payload.meta_details,
        allocation_note=payload.allocation_note,
        educational_objectives=payload.educational_objectives,
        video_url=payload.video_url,
        display_order=payload.display_order,
        is_published=payload.is_published,
        is_featured=payload.is_featured,
    )
    db.add(p)
    db.flush()
    p.group = group
    _sync_project_relations(db, p, payload)
    db.commit()
    return _load_project_detail_admin(db, p.id)


@router.put("/projects/{project_id}", response_model=ProjectDetailOut)
def admin_update_project(project_id: int, payload: ProjectWrite, db: Session = Depends(get_db)):
    p = (
        db.query(Project)
        .options(joinedload(Project.group).joinedload(ProjectGroup.school_class))
        .filter(Project.id == project_id)
        .first()
    )
    if not p:
        raise HTTPException(status_code=404, detail="Project not found.")
    if payload.slug and payload.slug != p.slug:
        p.slug = _unique_slug(db, Project, payload.slug, exclude_id=project_id)
    p.group_id = payload.group_id
    p.title = payload.title.strip()
    p.subtitle = payload.subtitle
    p.category = payload.category
    p.project_type = payload.project_type
    p.cover_image = payload.cover_image
    p.summary = payload.summary
    p.problem_statement = payload.problem_statement
    p.importance = payload.importance
    p.real_world_applications = payload.real_world_applications
    p.working_principle = payload.working_principle
    p.working_steps = payload.working_steps
    p.components_used = payload.components_used
    p.technologies_involved = payload.technologies_involved
    p.key_terminology = payload.key_terminology
    p.advantages = payload.advantages
    p.limitations = payload.limitations
    p.external_resources = payload.external_resources
    p.related_project_slugs = payload.related_project_slugs
    p.meta_details = payload.meta_details
    p.allocation_note = payload.allocation_note
    p.educational_objectives = payload.educational_objectives
    p.video_url = payload.video_url
    p.display_order = payload.display_order
    p.is_published = payload.is_published
    p.is_featured = payload.is_featured
    _sync_project_relations(db, p, payload)
    db.commit()
    return _load_project_detail_admin(db, p.id)


@router.patch("/projects/{project_id}/publish")
def admin_toggle_project_publish(
    project_id: int, is_published: bool = Query(...), db: Session = Depends(get_db)
):
    p = db.query(Project).filter(Project.id == project_id).first()
    if not p:
        raise HTTPException(status_code=404, detail="Project not found.")
    p.is_published = is_published
    db.commit()
    return {"id": p.id, "is_published": p.is_published}


@router.delete("/projects/{project_id}", status_code=204)
def admin_delete_project(project_id: int, db: Session = Depends(get_db)):
    p = db.query(Project).options(joinedload(Project.images)).filter(Project.id == project_id).first()
    if not p:
        raise HTTPException(status_code=404, detail="Project not found.")
    delete_uploaded_file_if_local(p.cover_image)
    for img in p.images:
        delete_uploaded_file_if_local(img.image_url)
    db.delete(p)
    db.commit()
    return None


# ---------- Students ----------
@router.get("/students", response_model=List[StudentOut])
def admin_list_students(db: Session = Depends(get_db)):
    rows = db.query(Student).options(joinedload(Student.memberships)).order_by(Student.name).all()
    return [
        StudentOut(
            id=s.id,
            name=s.name,
            class_label=s.class_label,
            notes=s.notes,
            project_count=len(s.memberships),
        )
        for s in rows
    ]


# ---------- Gallery ----------
@router.get("/gallery/categories", response_model=List[GalleryCategoryOut])
def admin_list_gallery_categories(db: Session = Depends(get_db)):
    cats = (
        db.query(GalleryCategory)
        .options(joinedload(GalleryCategory.images))
        .order_by(GalleryCategory.display_order)
        .all()
    )
    return [
        GalleryCategoryOut(
            id=c.id,
            name=c.name,
            slug=c.slug,
            description=c.description,
            display_order=c.display_order,
            image_count=len(c.images),
        )
        for c in cats
    ]


@router.post("/gallery/categories", response_model=GalleryCategoryOut, status_code=201)
def admin_create_gallery_category(payload: GalleryCategoryWrite, db: Session = Depends(get_db)):
    slug = _unique_slug(db, GalleryCategory, payload.slug or payload.name)
    c = GalleryCategory(
        name=payload.name.strip(),
        slug=slug,
        description=payload.description,
        display_order=payload.display_order,
    )
    db.add(c)
    db.commit()
    db.refresh(c)
    return GalleryCategoryOut(
        id=c.id,
        name=c.name,
        slug=c.slug,
        description=c.description,
        display_order=c.display_order,
        image_count=0,
    )


@router.get("/gallery/images", response_model=List[GalleryImageOut])
def admin_list_gallery_images(db: Session = Depends(get_db)):
    rows = (
        db.query(GalleryImage)
        .options(joinedload(GalleryImage.category))
        .order_by(GalleryImage.display_order, GalleryImage.created_at.desc())
        .all()
    )
    return [
        GalleryImageOut(
            id=img.id,
            category_id=img.category_id,
            category_name=img.category.name if img.category else None,
            category_slug=img.category.slug if img.category else None,
            title=img.title,
            caption=img.caption,
            image_url=img.image_url,
            display_order=img.display_order,
            is_published=img.is_published,
            created_at=img.created_at,
        )
        for img in rows
    ]


@router.post("/gallery/images", response_model=GalleryImageOut, status_code=201)
def admin_create_gallery_image(payload: GalleryImageWrite, db: Session = Depends(get_db)):
    img = GalleryImage(
        category_id=payload.category_id,
        title=payload.title.strip(),
        caption=payload.caption.strip(),
        image_url=payload.image_url,
        display_order=payload.display_order,
        is_published=payload.is_published,
    )
    db.add(img)
    db.commit()
    db.refresh(img)
    return GalleryImageOut(
        id=img.id,
        category_id=img.category_id,
        category_name=img.category.name if img.category else None,
        category_slug=img.category.slug if img.category else None,
        title=img.title,
        caption=img.caption,
        image_url=img.image_url,
        display_order=img.display_order,
        is_published=img.is_published,
        created_at=img.created_at,
    )


@router.put("/gallery/images/{image_id}", response_model=GalleryImageOut)
def admin_update_gallery_image(
    image_id: int, payload: GalleryImageWrite, db: Session = Depends(get_db)
):
    img = db.query(GalleryImage).filter(GalleryImage.id == image_id).first()
    if not img:
        raise HTTPException(status_code=404, detail="Gallery image not found.")
    img.category_id = payload.category_id
    img.title = payload.title.strip()
    img.caption = payload.caption.strip()
    img.image_url = payload.image_url
    img.display_order = payload.display_order
    img.is_published = payload.is_published
    db.commit()
    db.refresh(img)
    return GalleryImageOut(
        id=img.id,
        category_id=img.category_id,
        category_name=img.category.name if img.category else None,
        category_slug=img.category.slug if img.category else None,
        title=img.title,
        caption=img.caption,
        image_url=img.image_url,
        display_order=img.display_order,
        is_published=img.is_published,
        created_at=img.created_at,
    )


@router.delete("/gallery/images/{image_id}", status_code=204)
def admin_delete_gallery_image(image_id: int, db: Session = Depends(get_db)):
    img = db.query(GalleryImage).filter(GalleryImage.id == image_id).first()
    if not img:
        raise HTTPException(status_code=404, detail="Gallery image not found.")
    delete_uploaded_file_if_local(img.image_url)
    db.delete(img)
    db.commit()
    return None


# ---------- Faculty ----------
@router.get("/faculty", response_model=List[FacultyOut])
def admin_list_faculty(db: Session = Depends(get_db)):
    return (
        db.query(FacultyMember)
        .order_by(FacultyMember.display_order, FacultyMember.name)
        .all()
    )


@router.post("/faculty", response_model=FacultyOut, status_code=201)
def admin_create_faculty(payload: FacultyWrite, db: Session = Depends(get_db)):
    f = FacultyMember(**payload.model_dump())
    db.add(f)
    db.commit()
    db.refresh(f)
    return f


@router.put("/faculty/{faculty_id}", response_model=FacultyOut)
def admin_update_faculty(faculty_id: int, payload: FacultyWrite, db: Session = Depends(get_db)):
    f = db.query(FacultyMember).filter(FacultyMember.id == faculty_id).first()
    if not f:
        raise HTTPException(status_code=404, detail="Faculty member not found.")
    for k, v in payload.model_dump().items():
        setattr(f, k, v)
    db.commit()
    db.refresh(f)
    return f


@router.delete("/faculty/{faculty_id}", status_code=204)
def admin_delete_faculty(faculty_id: int, db: Session = Depends(get_db)):
    f = db.query(FacultyMember).filter(FacultyMember.id == faculty_id).first()
    if not f:
        raise HTTPException(status_code=404, detail="Faculty member not found.")
    delete_uploaded_file_if_local(f.photo_url)
    db.delete(f)
    db.commit()
    return None


# ---------- Homepage Sections ----------
@router.get("/homepage", response_model=List[HomepageSectionOut])
def admin_list_homepage(db: Session = Depends(get_db)):
    return db.query(HomepageSection).order_by(HomepageSection.display_order).all()


@router.put("/homepage/{section_key}", response_model=HomepageSectionOut)
def admin_update_homepage_section(
    section_key: str, payload: HomepageSectionWrite, db: Session = Depends(get_db)
):
    sec = (
        db.query(HomepageSection)
        .filter(HomepageSection.section_key == section_key)
        .first()
    )
    if not sec:
        raise HTTPException(status_code=404, detail="Section not found.")
    for k, v in payload.model_dump().items():
        setattr(sec, k, v)
    db.commit()
    db.refresh(sec)
    return sec


# ---------- Timeline ----------
@router.get("/timeline", response_model=List[TimelineOut])
def admin_list_timeline(db: Session = Depends(get_db)):
    return db.query(SchoolTimeline).order_by(SchoolTimeline.display_order).all()


@router.post("/timeline", response_model=TimelineOut, status_code=201)
def admin_create_timeline(payload: TimelineWrite, db: Session = Depends(get_db)):
    t = SchoolTimeline(**payload.model_dump())
    db.add(t)
    db.commit()
    db.refresh(t)
    return t


@router.put("/timeline/{item_id}", response_model=TimelineOut)
def admin_update_timeline(item_id: int, payload: TimelineWrite, db: Session = Depends(get_db)):
    t = db.query(SchoolTimeline).filter(SchoolTimeline.id == item_id).first()
    if not t:
        raise HTTPException(status_code=404, detail="Timeline item not found.")
    for k, v in payload.model_dump().items():
        setattr(t, k, v)
    db.commit()
    db.refresh(t)
    return t


@router.delete("/timeline/{item_id}", status_code=204)
def admin_delete_timeline(item_id: int, db: Session = Depends(get_db)):
    t = db.query(SchoolTimeline).filter(SchoolTimeline.id == item_id).first()
    if not t:
        raise HTTPException(status_code=404, detail="Timeline item not found.")
    db.delete(t)
    db.commit()
    return None


# ---------- Enquiries ----------
@router.get("/enquiries", response_model=List[EnquiryOut])
def admin_list_enquiries(
    status_filter: Optional[str] = Query(None, alias="status"),
    enquiry_type: Optional[str] = Query(None),
    search: Optional[str] = Query(None),
    db: Session = Depends(get_db),
):
    q = db.query(Enquiry).order_by(Enquiry.created_at.desc())
    if status_filter and status_filter != "all":
        q = q.filter(Enquiry.status == status_filter)
    if enquiry_type and enquiry_type != "all":
        q = q.filter(Enquiry.enquiry_type == enquiry_type)
    rows = q.all()
    if search:
        s = search.strip().lower()
        rows = [
            e
            for e in rows
            if s in e.visitor_name.lower()
            or s in e.email.lower()
            or s in e.subject.lower()
            or s in e.message.lower()
        ]
    return rows


@router.patch("/enquiries/{enquiry_id}", response_model=EnquiryOut)
def admin_update_enquiry(
    enquiry_id: int, payload: EnquiryUpdate, db: Session = Depends(get_db)
):
    enq = db.query(Enquiry).filter(Enquiry.id == enquiry_id).first()
    if not enq:
        raise HTTPException(status_code=404, detail="Enquiry not found.")
    allowed_statuses = {"pending", "contacted", "resolved"}
    if payload.status is not None:
        if payload.status not in allowed_statuses:
            raise HTTPException(status_code=400, detail="Invalid enquiry status.")
        enq.status = payload.status
    if payload.admin_notes is not None:
        enq.admin_notes = payload.admin_notes
    db.commit()
    db.refresh(enq)
    return enq


@router.delete("/enquiries/{enquiry_id}", status_code=204)
def admin_delete_enquiry(enquiry_id: int, db: Session = Depends(get_db)):
    enq = db.query(Enquiry).filter(Enquiry.id == enquiry_id).first()
    if not enq:
        raise HTTPException(status_code=404, detail="Enquiry not found.")
    db.delete(enq)
    db.commit()
    return None


# ---------- Settings ----------
@router.get("/settings", response_model=List[SettingOut])
def admin_list_settings(db: Session = Depends(get_db)):
    return db.query(WebsiteSetting).order_by(WebsiteSetting.group_name, WebsiteSetting.key).all()


@router.put("/settings", response_model=List[SettingOut])
def admin_update_settings(payload: SettingUpdateBatch, db: Session = Depends(get_db)):
    for key, value in payload.settings.items():
        row = db.query(WebsiteSetting).filter(WebsiteSetting.key == key).first()
        if row:
            row.value = value
        else:
            db.add(
                WebsiteSetting(
                    key=key,
                    value=value,
                    label=key.replace("_", " ").title(),
                    group_name="general",
                )
            )
    db.commit()
    return db.query(WebsiteSetting).order_by(WebsiteSetting.group_name, WebsiteSetting.key).all()
