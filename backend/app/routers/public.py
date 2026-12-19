from typing import Dict, List, Optional

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session, joinedload

from app.database import get_db
from app.models import (
    Enquiry,
    FacultyMember,
    GalleryCategory,
    GalleryImage,
    HomepageSection,
    Project,
    ProjectGroup,
    ProjectTeamMember,
    SchoolClass,
    SchoolTimeline,
    Simulation,
    Student,
    WebsiteSetting,
)
from app.schemas import (
    ClassDetailOut,
    ClassSummaryOut,
    EnquiryCreate,
    EnquiryOut,
    FacultyOut,
    GalleryCategoryOut,
    GalleryImageOut,
    GroupOut,
    HomepageSectionOut,
    ProjectDetailOut,
    ProjectNavItem,
    ProjectSummaryOut,
    PublicStatsOut,
    TeamMemberOut,
    TimelineOut,
)

router = APIRouter(prefix="/api/public", tags=["Public"])


def serialize_project_summary(p: Project) -> ProjectSummaryOut:
    group = p.group
    sc = group.school_class
    team_names = [tm.student.name for tm in p.team_members if tm.student]
    sim_keys = [s.component_key for s in p.simulations if s.is_enabled]
    return ProjectSummaryOut(
        id=p.id,
        group_id=group.id,
        group_code=group.code,
        group_name=group.name,
        class_id=sc.id,
        class_name=sc.name,
        class_slug=sc.slug,
        slug=p.slug,
        title=p.title,
        subtitle=p.subtitle,
        category=p.category,
        project_type=p.project_type,
        cover_image=p.cover_image,
        summary=p.summary,
        meta_details=p.meta_details or {},
        allocation_note=p.allocation_note,
        educational_objectives=p.educational_objectives,
        video_url=p.video_url,
        team_count=len(team_names),
        team_names=team_names,
        chart_count=len(p.charts),
        simulation_keys=sim_keys,
        display_order=p.display_order,
        is_published=p.is_published,
        is_featured=p.is_featured,
    )


def serialize_class_summary(sc: SchoolClass, only_published: bool = True) -> ClassSummaryOut:
    groups = [g for g in sc.groups if (g.is_published or not only_published)]
    projects = []
    for g in groups:
        projects.extend([p for p in g.projects if (p.is_published or not only_published)])
    categories = sorted({p.category for p in projects if p.category})
    assignments = 0
    student_ids = set()
    for p in projects:
        for tm in p.team_members:
            assignments += 1
            student_ids.add(tm.student_id)
    return ClassSummaryOut(
        id=sc.id,
        name=sc.name,
        slug=sc.slug,
        short_label=sc.short_label,
        description=sc.description,
        theme_accent=sc.theme_accent,
        representative_image=sc.representative_image,
        display_order=sc.display_order,
        is_published=sc.is_published,
        group_count=len(groups),
        project_count=len(projects),
        student_assignments_count=assignments,
        unique_students_count=len(student_ids),
        categories=categories,
    )


@router.get("/bootstrap")
def get_bootstrap(db: Session = Depends(get_db)):
    settings_rows = db.query(WebsiteSetting).all()
    settings_map: Dict[str, str] = {s.key: s.value for s in settings_rows}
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
    return {
        "settings": settings_map,
        "classes": [serialize_class_summary(c, True).model_dump() for c in classes],
    }


@router.get("/stats", response_model=PublicStatsOut)
def get_stats(db: Session = Depends(get_db)):
    total_classes = db.query(SchoolClass).filter(SchoolClass.is_published == True).count()
    total_groups = (
        db.query(ProjectGroup)
        .join(SchoolClass)
        .filter(ProjectGroup.is_published == True, SchoolClass.is_published == True)
        .count()
    )
    published_projects = (
        db.query(Project)
        .join(ProjectGroup)
        .join(SchoolClass)
        .filter(
            Project.is_published == True,
            ProjectGroup.is_published == True,
            SchoolClass.is_published == True,
        )
        .all()
    )
    project_ids = [p.id for p in published_projects]
    total_sims = (
        db.query(Simulation)
        .filter(Simulation.project_id.in_(project_ids), Simulation.is_enabled == True)
        .count()
        if project_ids
        else 0
    )
    total_assignments = (
        db.query(ProjectTeamMember)
        .filter(ProjectTeamMember.project_id.in_(project_ids))
        .count()
        if project_ids
        else 0
    )
    total_unique = (
        db.query(ProjectTeamMember.student_id)
        .filter(ProjectTeamMember.project_id.in_(project_ids))
        .distinct()
        .count()
        if project_ids
        else 0
    )
    return PublicStatsOut(
        total_classes=total_classes,
        total_groups=total_groups,
        total_projects=len(published_projects),
        total_simulations=total_sims,
        total_team_assignments=total_assignments,
        total_unique_students=total_unique,
    )


@router.get("/homepage", response_model=List[HomepageSectionOut])
def get_homepage(db: Session = Depends(get_db)):
    sections = (
        db.query(HomepageSection)
        .filter(HomepageSection.is_published == True)
        .order_by(HomepageSection.display_order)
        .all()
    )
    return sections


@router.get("/timeline", response_model=List[TimelineOut])
def get_timeline(db: Session = Depends(get_db)):
    return (
        db.query(SchoolTimeline)
        .filter(SchoolTimeline.is_published == True)
        .order_by(SchoolTimeline.display_order)
        .all()
    )


@router.get("/classes", response_model=List[ClassSummaryOut])
def list_classes(db: Session = Depends(get_db)):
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
    return [serialize_class_summary(c, True) for c in classes]


@router.get("/classes/{class_slug}", response_model=ClassDetailOut)
def get_class_detail(class_slug: str, db: Session = Depends(get_db)):
    sc = (
        db.query(SchoolClass)
        .filter(SchoolClass.slug == class_slug, SchoolClass.is_published == True)
        .options(
            joinedload(SchoolClass.groups)
            .joinedload(ProjectGroup.projects)
            .joinedload(Project.team_members)
            .joinedload(ProjectTeamMember.student),
            joinedload(SchoolClass.groups)
            .joinedload(ProjectGroup.projects)
            .joinedload(Project.charts),
            joinedload(SchoolClass.groups)
            .joinedload(ProjectGroup.projects)
            .joinedload(Project.simulations),
        )
        .first()
    )
    if not sc:
        raise HTTPException(status_code=404, detail="Class not found.")

    summary = serialize_class_summary(sc, True)
    groups_out: List[GroupOut] = []
    for g in sc.groups:
        if not g.is_published:
            continue
        projects_out = [
            serialize_project_summary(p) for p in g.projects if p.is_published
        ]
        groups_out.append(
            GroupOut(
                id=g.id,
                class_id=g.class_id,
                code=g.code,
                name=g.name,
                description=g.description,
                display_order=g.display_order,
                is_published=g.is_published,
                projects=projects_out,
            )
        )

    return ClassDetailOut(**summary.model_dump(), groups=groups_out)


@router.get("/projects", response_model=List[ProjectSummaryOut])
def list_projects(
    class_slug: Optional[str] = Query(None),
    category: Optional[str] = Query(None),
    search: Optional[str] = Query(None),
    featured: Optional[bool] = Query(None),
    db: Session = Depends(get_db),
):
    q = (
        db.query(Project)
        .join(ProjectGroup)
        .join(SchoolClass)
        .filter(
            Project.is_published == True,
            ProjectGroup.is_published == True,
            SchoolClass.is_published == True,
        )
        .options(
            joinedload(Project.group).joinedload(ProjectGroup.school_class),
            joinedload(Project.team_members).joinedload(ProjectTeamMember.student),
            joinedload(Project.charts),
            joinedload(Project.simulations),
        )
        .order_by(SchoolClass.display_order, ProjectGroup.display_order, Project.display_order)
    )
    if class_slug:
        q = q.filter(SchoolClass.slug == class_slug)
    if category:
        q = q.filter(Project.category == category)
    if featured is not None:
        q = q.filter(Project.is_featured == featured)
    rows = q.all()
    if search:
        s = search.strip().lower()
        rows = [
            p
            for p in rows
            if s in p.title.lower()
            or s in p.subtitle.lower()
            or s in p.summary.lower()
            or s in p.group.code.lower()
            or s in p.group.school_class.name.lower()
            or any(s in tm.student.name.lower() for tm in p.team_members if tm.student)
        ]
    return [serialize_project_summary(p) for p in rows]


@router.get("/projects/{slug}", response_model=ProjectDetailOut)
def get_project_detail(slug: str, db: Session = Depends(get_db)):
    p = (
        db.query(Project)
        .join(ProjectGroup)
        .join(SchoolClass)
        .filter(
            Project.slug == slug,
            Project.is_published == True,
            ProjectGroup.is_published == True,
            SchoolClass.is_published == True,
        )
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

    # Compute ordered project list in same class for Prev/Next and Related
    class_projects = (
        db.query(Project)
        .join(ProjectGroup)
        .join(SchoolClass)
        .filter(
            SchoolClass.id == p.group.school_class.id,
            Project.is_published == True,
            ProjectGroup.is_published == True,
        )
        .options(
            joinedload(Project.group).joinedload(ProjectGroup.school_class),
            joinedload(Project.team_members).joinedload(ProjectTeamMember.student),
            joinedload(Project.charts),
            joinedload(Project.simulations),
        )
        .order_by(ProjectGroup.display_order, Project.display_order)
        .all()
    )

    # Full ordered list across exhibition for prev/next navigation across classes if at boundary
    all_projects = (
        db.query(Project)
        .join(ProjectGroup)
        .join(SchoolClass)
        .filter(
            Project.is_published == True,
            ProjectGroup.is_published == True,
            SchoolClass.is_published == True,
        )
        .options(joinedload(Project.group))
        .order_by(SchoolClass.display_order, ProjectGroup.display_order, Project.display_order)
        .all()
    )
    idx = next((i for i, item in enumerate(all_projects) if item.id == p.id), -1)
    prev_item = (
        ProjectNavItem(
            slug=all_projects[idx - 1].slug,
            title=all_projects[idx - 1].title,
            group_code=all_projects[idx - 1].group.code,
        )
        if idx > 0
        else None
    )
    next_item = (
        ProjectNavItem(
            slug=all_projects[idx + 1].slug,
            title=all_projects[idx + 1].title,
            group_code=all_projects[idx + 1].group.code,
        )
        if 0 <= idx < len(all_projects) - 1
        else None
    )

    related = [serialize_project_summary(cp) for cp in class_projects if cp.id != p.id]
    if p.related_project_slugs:
        explicit = (
            db.query(Project)
            .filter(Project.slug.in_(p.related_project_slugs), Project.is_published == True)
            .options(
                joinedload(Project.group).joinedload(ProjectGroup.school_class),
                joinedload(Project.team_members).joinedload(ProjectTeamMember.student),
                joinedload(Project.charts),
                joinedload(Project.simulations),
            )
            .all()
        )
        seen = {r.id for r in related}
        for ep in explicit:
            if ep.id != p.id and ep.id not in seen:
                related.append(serialize_project_summary(ep))

    team_out = [
        TeamMemberOut(
            id=tm.id,
            student_id=tm.student_id,
            name=tm.student.name if tm.student else "",
            role=tm.role,
            display_order=tm.display_order,
        )
        for tm in p.team_members
    ]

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
        team_members=team_out,
        topics=p.topics,
        charts=p.charts,
        images=p.images,
        simulations=[s for s in p.simulations if s.is_enabled],
        related_projects=related[:6],
        previous_project=prev_item,
        next_project=next_item,
        created_at=p.created_at,
        updated_at=p.updated_at,
    )


@router.get("/gallery/categories", response_model=List[GalleryCategoryOut])
def list_gallery_categories(db: Session = Depends(get_db)):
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
            image_count=len([img for img in c.images if img.is_published]),
        )
        for c in cats
    ]


@router.get("/gallery/images", response_model=List[GalleryImageOut])
def list_gallery_images(
    category_slug: Optional[str] = Query(None), db: Session = Depends(get_db)
):
    q = (
        db.query(GalleryImage)
        .filter(GalleryImage.is_published == True)
        .options(joinedload(GalleryImage.category))
        .order_by(GalleryImage.display_order, GalleryImage.created_at.desc())
    )
    if category_slug and category_slug != "all":
        q = q.join(GalleryCategory).filter(GalleryCategory.slug == category_slug)
    rows = q.all()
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


@router.get("/faculty", response_model=List[FacultyOut])
def list_faculty(db: Session = Depends(get_db)):
    return (
        db.query(FacultyMember)
        .filter(FacultyMember.is_published == True)
        .order_by(FacultyMember.display_order, FacultyMember.name)
        .all()
    )


@router.post("/enquiries", response_model=EnquiryOut, status_code=status.HTTP_201_CREATED)
def submit_enquiry(payload: EnquiryCreate, db: Session = Depends(get_db)):
    # Simple honeypot spam protection
    if payload.website_url and payload.website_url.strip():
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Spam detected.",
        )

    allowed_types = {
        "Admission Enquiry",
        "Exhibition Enquiry",
        "Academic Enquiry",
        "General Enquiry",
        "Other",
    }
    enq_type = payload.enquiry_type if payload.enquiry_type in allowed_types else "General Enquiry"

    enquiry = Enquiry(
        visitor_name=payload.visitor_name.strip(),
        email=payload.email.strip().lower(),
        phone=payload.phone.strip(),
        subject=payload.subject.strip(),
        enquiry_type=enq_type,
        message=payload.message.strip(),
        status="pending",
    )
    db.add(enquiry)
    db.commit()
    db.refresh(enquiry)
    return enquiry
