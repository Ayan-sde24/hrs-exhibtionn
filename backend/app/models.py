from datetime import datetime, timezone
from typing import List, Optional

from sqlalchemy import (
    Boolean,
    DateTime,
    Float,
    ForeignKey,
    Integer,
    JSON,
    String,
    Text,
    UniqueConstraint,
)
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database import Base


def utcnow() -> datetime:
    return datetime.now(timezone.utc)


class TimestampMixin:
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), default=utcnow, nullable=False
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), default=utcnow, onupdate=utcnow, nullable=False
    )


# 1. AdminUsers
class AdminUser(Base, TimestampMixin):
    __tablename__ = "admin_users"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    full_name: Mapped[str] = mapped_column(String(120), nullable=False)
    email: Mapped[str] = mapped_column(String(180), unique=True, index=True, nullable=False)
    password_hash: Mapped[str] = mapped_column(String(255), nullable=False)
    role: Mapped[str] = mapped_column(String(40), default="admin", nullable=False)
    is_active: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)
    last_login_at: Mapped[Optional[datetime]] = mapped_column(DateTime(timezone=True), nullable=True)


# 2. Classes
class SchoolClass(Base, TimestampMixin):
    __tablename__ = "classes"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    name: Mapped[str] = mapped_column(String(120), unique=True, nullable=False)
    slug: Mapped[str] = mapped_column(String(120), unique=True, index=True, nullable=False)
    short_label: Mapped[str] = mapped_column(String(40), default="", nullable=False)
    description: Mapped[str] = mapped_column(Text, default="", nullable=False)
    theme_accent: Mapped[str] = mapped_column(String(40), default="cyan", nullable=False)
    representative_image: Mapped[Optional[str]] = mapped_column(String(500), nullable=True)
    display_order: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    is_published: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)

    groups: Mapped[List["ProjectGroup"]] = relationship(
        "ProjectGroup",
        back_populates="school_class",
        cascade="all, delete-orphan",
        order_by="ProjectGroup.display_order",
    )


# 3. Groups
class ProjectGroup(Base, TimestampMixin):
    __tablename__ = "groups"
    __table_args__ = (UniqueConstraint("class_id", "code", name="uq_group_class_code"),)

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    class_id: Mapped[int] = mapped_column(ForeignKey("classes.id", ondelete="CASCADE"), nullable=False, index=True)
    code: Mapped[str] = mapped_column(String(50), nullable=False)
    name: Mapped[str] = mapped_column(String(150), nullable=False)
    description: Mapped[str] = mapped_column(Text, default="", nullable=False)
    display_order: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    is_published: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)

    school_class: Mapped["SchoolClass"] = relationship("SchoolClass", back_populates="groups")
    projects: Mapped[List["Project"]] = relationship(
        "Project",
        back_populates="group",
        cascade="all, delete-orphan",
        order_by="Project.display_order",
    )


# 4. Projects
class Project(Base, TimestampMixin):
    __tablename__ = "projects"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    group_id: Mapped[int] = mapped_column(ForeignKey("groups.id", ondelete="CASCADE"), nullable=False, index=True)
    slug: Mapped[str] = mapped_column(String(140), unique=True, index=True, nullable=False)
    title: Mapped[str] = mapped_column(String(220), nullable=False)
    subtitle: Mapped[str] = mapped_column(String(300), default="", nullable=False)
    category: Mapped[str] = mapped_column(String(100), default="Computer Science", nullable=False)
    project_type: Mapped[str] = mapped_column(String(100), default="Working Model & Charts", nullable=False)
    cover_image: Mapped[Optional[str]] = mapped_column(String(500), nullable=True)

    summary: Mapped[str] = mapped_column(Text, default="", nullable=False)
    problem_statement: Mapped[str] = mapped_column(Text, default="", nullable=False)
    importance: Mapped[str] = mapped_column(Text, default="", nullable=False)
    real_world_applications: Mapped[str] = mapped_column(Text, default="", nullable=False)
    working_principle: Mapped[str] = mapped_column(Text, default="", nullable=False)
    working_steps: Mapped[list] = mapped_column(JSON, default=list, nullable=False)

    components_used: Mapped[list] = mapped_column(JSON, default=list, nullable=False)
    technologies_involved: Mapped[list] = mapped_column(JSON, default=list, nullable=False)
    key_terminology: Mapped[list] = mapped_column(JSON, default=list, nullable=False)
    advantages: Mapped[list] = mapped_column(JSON, default=list, nullable=False)
    limitations: Mapped[list] = mapped_column(JSON, default=list, nullable=False)
    external_resources: Mapped[list] = mapped_column(JSON, default=list, nullable=False)
    related_project_slugs: Mapped[list] = mapped_column(JSON, default=list, nullable=False)

    # Extra structured metadata (e.g. area_network, transmission_media, notes)
    meta_details: Mapped[dict] = mapped_column(JSON, default=dict, nullable=False)
    allocation_note: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    educational_objectives: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    video_url: Mapped[Optional[str]] = mapped_column(String(500), nullable=True)

    display_order: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    is_published: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)
    is_featured: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)

    group: Mapped["ProjectGroup"] = relationship("ProjectGroup", back_populates="projects")
    team_members: Mapped[List["ProjectTeamMember"]] = relationship(
        "ProjectTeamMember",
        back_populates="project",
        cascade="all, delete-orphan",
        order_by="ProjectTeamMember.display_order",
    )
    topics: Mapped[List["ProjectTopic"]] = relationship(
        "ProjectTopic",
        back_populates="project",
        cascade="all, delete-orphan",
        order_by="ProjectTopic.display_order",
    )
    charts: Mapped[List["ProjectChart"]] = relationship(
        "ProjectChart",
        back_populates="project",
        cascade="all, delete-orphan",
        order_by="ProjectChart.display_order",
    )
    images: Mapped[List["ProjectImage"]] = relationship(
        "ProjectImage",
        back_populates="project",
        cascade="all, delete-orphan",
        order_by="ProjectImage.display_order",
    )
    simulations: Mapped[List["Simulation"]] = relationship(
        "Simulation",
        back_populates="project",
        cascade="all, delete-orphan",
        order_by="Simulation.display_order",
    )


# 5. Students
class Student(Base, TimestampMixin):
    __tablename__ = "students"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    name: Mapped[str] = mapped_column(String(120), unique=True, index=True, nullable=False)
    class_label: Mapped[str] = mapped_column(String(80), default="", nullable=False)
    notes: Mapped[str] = mapped_column(Text, default="", nullable=False)

    memberships: Mapped[List["ProjectTeamMember"]] = relationship(
        "ProjectTeamMember", back_populates="student", cascade="all, delete-orphan"
    )


# 6. ProjectTeamMembers
class ProjectTeamMember(Base, TimestampMixin):
    __tablename__ = "project_team_members"
    __table_args__ = (UniqueConstraint("project_id", "student_id", name="uq_project_student"),)

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    project_id: Mapped[int] = mapped_column(ForeignKey("projects.id", ondelete="CASCADE"), nullable=False, index=True)
    student_id: Mapped[int] = mapped_column(ForeignKey("students.id", ondelete="CASCADE"), nullable=False, index=True)
    role: Mapped[str] = mapped_column(String(100), default="Team Member", nullable=False)
    display_order: Mapped[int] = mapped_column(Integer, default=0, nullable=False)

    project: Mapped["Project"] = relationship("Project", back_populates="team_members")
    student: Mapped["Student"] = relationship("Student", back_populates="memberships")


# 7. ProjectTopics
class ProjectTopic(Base, TimestampMixin):
    __tablename__ = "project_topics"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    project_id: Mapped[int] = mapped_column(ForeignKey("projects.id", ondelete="CASCADE"), nullable=False, index=True)
    topic_type: Mapped[str] = mapped_column(String(80), default="Core Topic", nullable=False)
    title: Mapped[str] = mapped_column(String(220), nullable=False)
    description: Mapped[str] = mapped_column(Text, default="", nullable=False)
    key_points: Mapped[list] = mapped_column(JSON, default=list, nullable=False)
    display_order: Mapped[int] = mapped_column(Integer, default=0, nullable=False)

    project: Mapped["Project"] = relationship("Project", back_populates="topics")


# 8. ProjectCharts
class ProjectChart(Base, TimestampMixin):
    __tablename__ = "project_charts"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    project_id: Mapped[int] = mapped_column(ForeignKey("projects.id", ondelete="CASCADE"), nullable=False, index=True)
    chart_number: Mapped[Optional[int]] = mapped_column(Integer, nullable=True)
    title: Mapped[str] = mapped_column(String(240), nullable=False)
    description: Mapped[str] = mapped_column(Text, default="", nullable=False)
    subtopics: Mapped[list] = mapped_column(JSON, default=list, nullable=False)
    image_url: Mapped[Optional[str]] = mapped_column(String(500), nullable=True)
    is_pending: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    display_order: Mapped[int] = mapped_column(Integer, default=0, nullable=False)

    project: Mapped["Project"] = relationship("Project", back_populates="charts")


# 9. ProjectImages
class ProjectImage(Base, TimestampMixin):
    __tablename__ = "project_images"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    project_id: Mapped[int] = mapped_column(ForeignKey("projects.id", ondelete="CASCADE"), nullable=False, index=True)
    image_url: Mapped[str] = mapped_column(String(500), nullable=False)
    caption: Mapped[str] = mapped_column(String(300), default="", nullable=False)
    image_type: Mapped[str] = mapped_column(String(60), default="model", nullable=False)
    display_order: Mapped[int] = mapped_column(Integer, default=0, nullable=False)

    project: Mapped["Project"] = relationship("Project", back_populates="images")


# 10. Simulations
class Simulation(Base, TimestampMixin):
    __tablename__ = "simulations"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    project_id: Mapped[int] = mapped_column(ForeignKey("projects.id", ondelete="CASCADE"), nullable=False, index=True)
    component_key: Mapped[str] = mapped_column(String(100), nullable=False)
    title: Mapped[str] = mapped_column(String(200), nullable=False)
    description: Mapped[str] = mapped_column(Text, default="", nullable=False)
    config: Mapped[dict] = mapped_column(JSON, default=dict, nullable=False)
    display_order: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    is_enabled: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)

    project: Mapped["Project"] = relationship("Project", back_populates="simulations")


# 11. GalleryCategories
class GalleryCategory(Base, TimestampMixin):
    __tablename__ = "gallery_categories"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    name: Mapped[str] = mapped_column(String(120), unique=True, nullable=False)
    slug: Mapped[str] = mapped_column(String(120), unique=True, index=True, nullable=False)
    description: Mapped[str] = mapped_column(Text, default="", nullable=False)
    display_order: Mapped[int] = mapped_column(Integer, default=0, nullable=False)

    images: Mapped[List["GalleryImage"]] = relationship(
        "GalleryImage", back_populates="category", order_by="GalleryImage.display_order"
    )


# 12. GalleryImages
class GalleryImage(Base, TimestampMixin):
    __tablename__ = "gallery_images"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    category_id: Mapped[Optional[int]] = mapped_column(
        ForeignKey("gallery_categories.id", ondelete="SET NULL"), nullable=True, index=True
    )
    title: Mapped[str] = mapped_column(String(200), default="", nullable=False)
    caption: Mapped[str] = mapped_column(String(400), default="", nullable=False)
    image_url: Mapped[str] = mapped_column(String(500), nullable=False)
    display_order: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    is_published: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)

    category: Mapped[Optional["GalleryCategory"]] = relationship("GalleryCategory", back_populates="images")


# 13. FacultyMembers
class FacultyMember(Base, TimestampMixin):
    __tablename__ = "faculty_members"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    name: Mapped[str] = mapped_column(String(150), nullable=False)
    photo_url: Mapped[Optional[str]] = mapped_column(String(500), nullable=True)
    designation: Mapped[str] = mapped_column(String(150), default="", nullable=False)
    department: Mapped[str] = mapped_column(String(120), default="", nullable=False)
    subject: Mapped[str] = mapped_column(String(150), default="", nullable=False)
    qualification: Mapped[str] = mapped_column(String(200), default="", nullable=False)
    biography: Mapped[str] = mapped_column(Text, default="", nullable=False)
    experience: Mapped[str] = mapped_column(String(100), default="", nullable=False)
    display_order: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    is_published: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)


# 14. HomepageSections
class HomepageSection(Base, TimestampMixin):
    __tablename__ = "homepage_sections"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    section_key: Mapped[str] = mapped_column(String(80), unique=True, index=True, nullable=False)
    title: Mapped[str] = mapped_column(String(250), default="", nullable=False)
    subtitle: Mapped[str] = mapped_column(String(500), default="", nullable=False)
    body: Mapped[str] = mapped_column(Text, default="", nullable=False)
    image_url: Mapped[Optional[str]] = mapped_column(String(500), nullable=True)
    cta_primary_text: Mapped[str] = mapped_column(String(120), default="", nullable=False)
    cta_primary_link: Mapped[str] = mapped_column(String(250), default="", nullable=False)
    cta_secondary_text: Mapped[str] = mapped_column(String(120), default="", nullable=False)
    cta_secondary_link: Mapped[str] = mapped_column(String(250), default="", nullable=False)
    items: Mapped[list] = mapped_column(JSON, default=list, nullable=False)
    extra: Mapped[dict] = mapped_column(JSON, default=dict, nullable=False)
    is_published: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)
    display_order: Mapped[int] = mapped_column(Integer, default=0, nullable=False)


# 15. SchoolTimeline
class SchoolTimeline(Base, TimestampMixin):
    __tablename__ = "school_timeline"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    period_label: Mapped[str] = mapped_column(String(80), nullable=False)
    title: Mapped[str] = mapped_column(String(180), nullable=False)
    description: Mapped[str] = mapped_column(Text, default="", nullable=False)
    image_url: Mapped[Optional[str]] = mapped_column(String(500), nullable=True)
    is_confirmed_fact: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    display_order: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    is_published: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)


# 16. Enquiries
class Enquiry(Base, TimestampMixin):
    __tablename__ = "enquiries"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    visitor_name: Mapped[str] = mapped_column(String(140), nullable=False)
    email: Mapped[str] = mapped_column(String(180), nullable=False, index=True)
    phone: Mapped[str] = mapped_column(String(40), default="", nullable=False)
    subject: Mapped[str] = mapped_column(String(220), nullable=False)
    enquiry_type: Mapped[str] = mapped_column(String(80), default="General Enquiry", nullable=False, index=True)
    message: Mapped[str] = mapped_column(Text, nullable=False)
    status: Mapped[str] = mapped_column(String(40), default="pending", nullable=False, index=True)
    admin_notes: Mapped[str] = mapped_column(Text, default="", nullable=False)


# 17. WebsiteSettings
class WebsiteSetting(Base, TimestampMixin):
    __tablename__ = "website_settings"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    key: Mapped[str] = mapped_column(String(100), unique=True, index=True, nullable=False)
    value: Mapped[str] = mapped_column(Text, default="", nullable=False)
    label: Mapped[str] = mapped_column(String(150), default="", nullable=False)
    group_name: Mapped[str] = mapped_column(String(80), default="general", nullable=False)


# =====================================================================
# VIRTUAL COMPUTER SCIENCE EXHIBITION EXTENSIONS (NON-DESTRUCTIVE)
# =====================================================================

# 18. ExhibitionRoom
class ExhibitionRoom(Base, TimestampMixin):
    __tablename__ = "exhibition_rooms"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    name: Mapped[str] = mapped_column(String(180), nullable=False)
    slug: Mapped[str] = mapped_column(String(120), unique=True, index=True, nullable=False)
    description: Mapped[str] = mapped_column(Text, default="", nullable=False)
    cover_image: Mapped[Optional[str]] = mapped_column(String(500), nullable=True)
    floor_plan_image: Mapped[Optional[str]] = mapped_column(String(500), nullable=True)
    width_ratio: Mapped[float] = mapped_column(Float, default=16.0, nullable=False)
    height_ratio: Mapped[float] = mapped_column(Float, default=10.0, nullable=False)
    is_published: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)
    is_draft: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)

    zones: Mapped[List["RoomZone"]] = relationship(
        "RoomZone",
        back_populates="room",
        cascade="all, delete-orphan",
        order_by="RoomZone.display_order",
    )
    elements: Mapped[List["RoomLayoutElement"]] = relationship(
        "RoomLayoutElement",
        back_populates="room",
        cascade="all, delete-orphan",
        order_by="RoomLayoutElement.display_order",
    )
    panoramas: Mapped[List["Panorama"]] = relationship(
        "Panorama",
        back_populates="room",
        cascade="all, delete-orphan",
        order_by="Panorama.display_order",
    )


# 19. ClassSection (2 sections per class; DepartmentClass maps to existing `classes`)
class ClassSection(Base, TimestampMixin):
    __tablename__ = "class_sections"
    __table_args__ = (UniqueConstraint("class_id", "slug", name="uq_class_section_slug"),)

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    class_id: Mapped[int] = mapped_column(
        ForeignKey("classes.id", ondelete="CASCADE"), nullable=False, index=True
    )
    section_number: Mapped[int] = mapped_column(Integer, default=1, nullable=False)
    slug: Mapped[str] = mapped_column(String(80), nullable=False, index=True)
    title: Mapped[str] = mapped_column(String(180), nullable=False)
    subtitle: Mapped[str] = mapped_column(String(260), default="", nullable=False)
    description: Mapped[str] = mapped_column(Text, default="", nullable=False)
    cover_image: Mapped[Optional[str]] = mapped_column(String(500), nullable=True)
    display_order: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    is_published: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)
    is_draft: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)

    school_class: Mapped["SchoolClass"] = relationship("SchoolClass")
    assignments: Mapped[List["SectionProjectAssignment"]] = relationship(
        "SectionProjectAssignment",
        back_populates="section",
        cascade="all, delete-orphan",
        order_by="SectionProjectAssignment.display_order",
    )


# 20. SectionProjectAssignment (each project maps to a physical section & table position)
class SectionProjectAssignment(Base, TimestampMixin):
    __tablename__ = "section_project_assignments"
    __table_args__ = (UniqueConstraint("project_id", name="uq_project_single_section"),)

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    section_id: Mapped[int] = mapped_column(
        ForeignKey("class_sections.id", ondelete="CASCADE"), nullable=False, index=True
    )
    project_id: Mapped[int] = mapped_column(
        ForeignKey("projects.id", ondelete="CASCADE"), nullable=False, index=True
    )
    position_label: Mapped[str] = mapped_column(String(100), default="", nullable=False)
    display_order: Mapped[int] = mapped_column(Integer, default=0, nullable=False)

    section: Mapped["ClassSection"] = relationship("ClassSection", back_populates="assignments")
    project: Mapped["Project"] = relationship("Project")


# 21. RoomZone (normalized 0-100 coordinates on room floor plan)
class RoomZone(Base, TimestampMixin):
    __tablename__ = "room_zones"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    room_id: Mapped[int] = mapped_column(
        ForeignKey("exhibition_rooms.id", ondelete="CASCADE"), nullable=False, index=True
    )
    class_id: Mapped[Optional[int]] = mapped_column(
        ForeignKey("classes.id", ondelete="SET NULL"), nullable=True, index=True
    )
    label: Mapped[str] = mapped_column(String(150), nullable=False)
    description: Mapped[str] = mapped_column(Text, default="", nullable=False)
    color: Mapped[str] = mapped_column(String(40), default="#0EA5E9", nullable=False)
    pos_x: Mapped[float] = mapped_column(Float, default=10.0, nullable=False)
    pos_y: Mapped[float] = mapped_column(Float, default=15.0, nullable=False)
    width: Mapped[float] = mapped_column(Float, default=26.0, nullable=False)
    height: Mapped[float] = mapped_column(Float, default=28.0, nullable=False)
    display_order: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    is_published: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)

    room: Mapped["ExhibitionRoom"] = relationship("ExhibitionRoom", back_populates="zones")
    school_class: Mapped[Optional["SchoolClass"]] = relationship("SchoolClass")


# 22. RoomLayoutElement (tables, boards, entrance, aisles, markers, hotspots)
class RoomLayoutElement(Base, TimestampMixin):
    __tablename__ = "room_layout_elements"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    room_id: Mapped[int] = mapped_column(
        ForeignKey("exhibition_rooms.id", ondelete="CASCADE"), nullable=False, index=True
    )
    zone_id: Mapped[Optional[int]] = mapped_column(
        ForeignKey("room_zones.id", ondelete="SET NULL"), nullable=True, index=True
    )
    section_id: Mapped[Optional[int]] = mapped_column(
        ForeignKey("class_sections.id", ondelete="SET NULL"), nullable=True, index=True
    )
    element_type: Mapped[str] = mapped_column(String(40), default="table", nullable=False)
    label: Mapped[str] = mapped_column(String(160), default="", nullable=False)
    pos_x: Mapped[float] = mapped_column(Float, default=10.0, nullable=False)
    pos_y: Mapped[float] = mapped_column(Float, default=10.0, nullable=False)
    width: Mapped[float] = mapped_column(Float, default=12.0, nullable=False)
    height: Mapped[float] = mapped_column(Float, default=6.0, nullable=False)
    rotation: Mapped[float] = mapped_column(Float, default=0.0, nullable=False)
    color: Mapped[str] = mapped_column(String(40), default="#334155", nullable=False)
    meta: Mapped[dict] = mapped_column(JSON, default=dict, nullable=False)
    display_order: Mapped[int] = mapped_column(Integer, default=0, nullable=False)

    room: Mapped["ExhibitionRoom"] = relationship("ExhibitionRoom", back_populates="elements")


# 23. ExhibitionMedia (photos & videos with optional clickable hotspots)
class ExhibitionMedia(Base, TimestampMixin):
    __tablename__ = "exhibition_media"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    room_id: Mapped[Optional[int]] = mapped_column(
        ForeignKey("exhibition_rooms.id", ondelete="SET NULL"), nullable=True, index=True
    )
    zone_id: Mapped[Optional[int]] = mapped_column(
        ForeignKey("room_zones.id", ondelete="SET NULL"), nullable=True, index=True
    )
    section_id: Mapped[Optional[int]] = mapped_column(
        ForeignKey("class_sections.id", ondelete="SET NULL"), nullable=True, index=True
    )
    project_id: Mapped[Optional[int]] = mapped_column(
        ForeignKey("projects.id", ondelete="SET NULL"), nullable=True, index=True
    )
    media_type: Mapped[str] = mapped_column(String(20), default="image", nullable=False)
    category: Mapped[str] = mapped_column(String(60), default="overview", nullable=False, index=True)
    title: Mapped[str] = mapped_column(String(200), default="", nullable=False)
    caption: Mapped[str] = mapped_column(String(500), default="", nullable=False)
    file_url: Mapped[str] = mapped_column(String(500), nullable=False)
    thumbnail_url: Mapped[Optional[str]] = mapped_column(String(500), nullable=True)
    hotspots: Mapped[list] = mapped_column(JSON, default=list, nullable=False)
    display_order: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    is_published: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)
    is_featured: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)


# 24. Panorama (equirectangular 360-degree viewpoints)
class Panorama(Base, TimestampMixin):
    __tablename__ = "panoramas"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    room_id: Mapped[int] = mapped_column(
        ForeignKey("exhibition_rooms.id", ondelete="CASCADE"), nullable=False, index=True
    )
    zone_id: Mapped[Optional[int]] = mapped_column(
        ForeignKey("room_zones.id", ondelete="SET NULL"), nullable=True, index=True
    )
    section_id: Mapped[Optional[int]] = mapped_column(
        ForeignKey("class_sections.id", ondelete="SET NULL"), nullable=True, index=True
    )
    title: Mapped[str] = mapped_column(String(180), nullable=False)
    slug: Mapped[str] = mapped_column(String(120), unique=True, index=True, nullable=False)
    description: Mapped[str] = mapped_column(Text, default="", nullable=False)
    image_url: Mapped[str] = mapped_column(String(500), default="", nullable=False)
    preview_image: Mapped[Optional[str]] = mapped_column(String(500), nullable=True)
    initial_pitch: Mapped[float] = mapped_column(Float, default=0.0, nullable=False)
    initial_yaw: Mapped[float] = mapped_column(Float, default=0.0, nullable=False)
    initial_hfov: Mapped[float] = mapped_column(Float, default=100.0, nullable=False)
    pos_x: Mapped[float] = mapped_column(Float, default=50.0, nullable=False)
    pos_y: Mapped[float] = mapped_column(Float, default=50.0, nullable=False)
    display_order: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    is_published: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)

    room: Mapped["ExhibitionRoom"] = relationship("ExhibitionRoom", back_populates="panoramas")
    hotspots: Mapped[List["PanoramaHotspot"]] = relationship(
        "PanoramaHotspot",
        back_populates="panorama",
        foreign_keys="PanoramaHotspot.panorama_id",
        cascade="all, delete-orphan",
        order_by="PanoramaHotspot.display_order",
    )


# 25. PanoramaHotspot
class PanoramaHotspot(Base, TimestampMixin):
    __tablename__ = "panorama_hotspots"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    panorama_id: Mapped[int] = mapped_column(
        ForeignKey("panoramas.id", ondelete="CASCADE"), nullable=False, index=True
    )
    hotspot_type: Mapped[str] = mapped_column(String(30), default="scene", nullable=False)
    pitch: Mapped[float] = mapped_column(Float, default=0.0, nullable=False)
    yaw: Mapped[float] = mapped_column(Float, default=0.0, nullable=False)
    label: Mapped[str] = mapped_column(String(160), nullable=False)
    description: Mapped[str] = mapped_column(Text, default="", nullable=False)
    target_panorama_id: Mapped[Optional[int]] = mapped_column(
        ForeignKey("panoramas.id", ondelete="SET NULL"), nullable=True
    )
    target_url: Mapped[Optional[str]] = mapped_column(String(300), nullable=True)
    display_order: Mapped[int] = mapped_column(Integer, default=0, nullable=False)

    panorama: Mapped["Panorama"] = relationship(
        "Panorama",
        back_populates="hotspots",
        foreign_keys=[panorama_id],
    )


# 26. QRCodeRecord
class QRCodeRecord(Base, TimestampMixin):
    __tablename__ = "qr_code_records"
    __table_args__ = (UniqueConstraint("target_path", name="uq_qr_target_path"),)

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    label: Mapped[str] = mapped_column(String(200), nullable=False)
    entity_type: Mapped[str] = mapped_column(String(40), default="project", nullable=False, index=True)
    entity_id: Mapped[Optional[int]] = mapped_column(Integer, nullable=True)
    target_path: Mapped[str] = mapped_column(String(300), nullable=False)
    notes: Mapped[str] = mapped_column(Text, default="", nullable=False)
    scan_count: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    is_active: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)


# =====================================================================
# FINAL MULTIMEDIA, IMAGE SLOTS, SUBJECTS & DEDICATED VIRTUAL TOUR
# =====================================================================

# 27. MediaAsset (Central reusable media library)
class MediaAsset(Base, TimestampMixin):
    __tablename__ = "media_assets"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    title: Mapped[str] = mapped_column(String(200), default="", nullable=False)
    file_url: Mapped[str] = mapped_column(String(500), nullable=False)
    thumbnail_url: Mapped[Optional[str]] = mapped_column(String(500), nullable=True)
    media_type: Mapped[str] = mapped_column(String(20), default="image", nullable=False, index=True)
    scope: Mapped[str] = mapped_column(String(40), default="school", nullable=False, index=True)
    category: Mapped[str] = mapped_column(String(80), default="general", nullable=False, index=True)
    caption: Mapped[str] = mapped_column(String(500), default="", nullable=False)
    alt_text: Mapped[str] = mapped_column(String(300), default="", nullable=False)
    focal_position: Mapped[str] = mapped_column(String(40), default="center", nullable=False)
    is_published: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)


# 28. ImageSlot (Predefined editable visual slots for Homepage & About Us)
class ImageSlot(Base, TimestampMixin):
    __tablename__ = "image_slots"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    slot_key: Mapped[str] = mapped_column(String(100), unique=True, index=True, nullable=False)
    page_scope: Mapped[str] = mapped_column(String(40), default="homepage", nullable=False, index=True)
    label: Mapped[str] = mapped_column(String(180), nullable=False)
    description: Mapped[str] = mapped_column(String(320), default="", nullable=False)
    aspect_ratio: Mapped[str] = mapped_column(String(30), default="16/10", nullable=False)
    desktop_media_id: Mapped[Optional[int]] = mapped_column(
        ForeignKey("media_assets.id", ondelete="SET NULL"), nullable=True
    )
    desktop_url: Mapped[Optional[str]] = mapped_column(String(500), nullable=True)
    mobile_url: Mapped[Optional[str]] = mapped_column(String(500), nullable=True)
    caption: Mapped[str] = mapped_column(String(400), default="", nullable=False)
    alt_text: Mapped[str] = mapped_column(String(300), default="", nullable=False)
    focal_position: Mapped[str] = mapped_column(String(40), default="center", nullable=False)
    is_visible: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)
    display_order: Mapped[int] = mapped_column(Integer, default=0, nullable=False)


# 29. Subject (General Exhibition subject directory)
class Subject(Base, TimestampMixin):
    __tablename__ = "subjects"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    name: Mapped[str] = mapped_column(String(140), unique=True, nullable=False)
    slug: Mapped[str] = mapped_column(String(140), unique=True, index=True, nullable=False)
    description: Mapped[str] = mapped_column(Text, default="", nullable=False)
    display_order: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    is_published: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)


# 30. VirtualTour (Dedicated school walkthrough video experience)
class VirtualTour(Base, TimestampMixin):
    __tablename__ = "virtual_tours"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    slug: Mapped[str] = mapped_column(String(80), unique=True, index=True, nullable=False)
    title: Mapped[str] = mapped_column(String(220), nullable=False)
    subtitle: Mapped[str] = mapped_column(String(500), default="", nullable=False)
    description: Mapped[str] = mapped_column(Text, default="", nullable=False)
    video_url: Mapped[Optional[str]] = mapped_column(String(500), nullable=True)
    external_video_url: Mapped[Optional[str]] = mapped_column(String(500), nullable=True)
    poster_url: Mapped[Optional[str]] = mapped_column(String(500), nullable=True)
    subtitle_url: Mapped[Optional[str]] = mapped_column(String(500), nullable=True)
    is_published: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)
    is_draft: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)

    chapters: Mapped[List["TourChapter"]] = relationship(
        "TourChapter",
        back_populates="tour",
        cascade="all, delete-orphan",
        order_by="TourChapter.display_order",
    )
    hotspots: Mapped[List["TourHotspot"]] = relationship(
        "TourHotspot",
        back_populates="tour",
        cascade="all, delete-orphan",
        order_by="TourHotspot.display_order",
    )


# 31. TourChapter
class TourChapter(Base, TimestampMixin):
    __tablename__ = "tour_chapters"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    tour_id: Mapped[int] = mapped_column(
        ForeignKey("virtual_tours.id", ondelete="CASCADE"), nullable=False, index=True
    )
    chapter_number: Mapped[int] = mapped_column(Integer, default=1, nullable=False)
    slug: Mapped[str] = mapped_column(String(100), nullable=False, index=True)
    title: Mapped[str] = mapped_column(String(180), nullable=False)
    description: Mapped[str] = mapped_column(Text, default="", nullable=False)
    timestamp_seconds: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    thumbnail_url: Mapped[Optional[str]] = mapped_column(String(500), nullable=True)
    supporting_images: Mapped[list] = mapped_column(JSON, default=list, nullable=False)
    linked_route: Mapped[str] = mapped_column(String(240), default="", nullable=False)
    display_order: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    is_published: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)

    tour: Mapped["VirtualTour"] = relationship("VirtualTour", back_populates="chapters")


# 32. TourHotspot
class TourHotspot(Base, TimestampMixin):
    __tablename__ = "tour_hotspots"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    tour_id: Mapped[int] = mapped_column(
        ForeignKey("virtual_tours.id", ondelete="CASCADE"), nullable=False, index=True
    )
    chapter_id: Mapped[Optional[int]] = mapped_column(
        ForeignKey("tour_chapters.id", ondelete="SET NULL"), nullable=True
    )
    label: Mapped[str] = mapped_column(String(160), nullable=False)
    description: Mapped[str] = mapped_column(String(320), default="", nullable=False)
    target_url: Mapped[str] = mapped_column(String(300), nullable=False)
    timestamp_seconds: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    display_order: Mapped[int] = mapped_column(Integer, default=0, nullable=False)

    tour: Mapped["VirtualTour"] = relationship("VirtualTour", back_populates="hotspots")
