from datetime import datetime
from typing import Any, Dict, List, Optional

from pydantic import BaseModel, ConfigDict, EmailStr, Field


# ---------- Auth ----------
class LoginRequest(BaseModel):
    email: EmailStr
    password: str = Field(..., min_length=1, max_length=128)


class AdminProfile(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    full_name: str
    email: str
    role: str
    is_active: bool
    last_login_at: Optional[datetime] = None


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    admin: AdminProfile


# ---------- Nested Project Entities ----------
class TeamMemberOut(BaseModel):
    id: int
    student_id: int
    name: str
    role: str
    display_order: int


class TeamMemberInput(BaseModel):
    name: str = Field(..., min_length=1, max_length=120)
    role: str = Field(default="Team Member", max_length=100)
    display_order: int = 0


class ProjectTopicOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    topic_type: str
    title: str
    description: str
    key_points: List[Any] = []
    display_order: int


class ProjectTopicInput(BaseModel):
    topic_type: str = Field(default="Core Topic", max_length=80)
    title: str = Field(..., min_length=1, max_length=220)
    description: str = ""
    key_points: List[str] = []
    display_order: int = 0


class ProjectChartOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    chart_number: Optional[int] = None
    title: str
    description: str
    subtopics: List[Any] = []
    image_url: Optional[str] = None
    is_pending: bool = False
    display_order: int


class ProjectChartInput(BaseModel):
    chart_number: Optional[int] = None
    title: str = Field(..., min_length=1, max_length=240)
    description: str = ""
    subtopics: List[str] = []
    image_url: Optional[str] = None
    is_pending: bool = False
    display_order: int = 0


class ProjectImageOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    image_url: str
    caption: str
    image_type: str
    display_order: int


class ProjectImageInput(BaseModel):
    image_url: str = Field(..., min_length=1, max_length=500)
    caption: str = ""
    image_type: str = "model"
    display_order: int = 0


class SimulationOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    component_key: str
    title: str
    description: str
    config: Dict[str, Any] = {}
    display_order: int
    is_enabled: bool


class SimulationInput(BaseModel):
    component_key: str = Field(..., min_length=1, max_length=100)
    title: str = Field(..., min_length=1, max_length=200)
    description: str = ""
    config: Dict[str, Any] = {}
    display_order: int = 0
    is_enabled: bool = True


# ---------- Projects ----------
class ProjectSummaryOut(BaseModel):
    id: int
    group_id: int
    group_code: str
    group_name: str
    class_id: int
    class_name: str
    class_slug: str
    slug: str
    title: str
    subtitle: str
    category: str
    project_type: str
    cover_image: Optional[str] = None
    summary: str
    meta_details: Dict[str, Any] = {}
    allocation_note: Optional[str] = None
    educational_objectives: Optional[str] = None
    video_url: Optional[str] = None
    team_count: int = 0
    team_names: List[str] = []
    chart_count: int = 0
    simulation_keys: List[str] = []
    display_order: int
    is_published: bool
    is_featured: bool


class ProjectNavItem(BaseModel):
    slug: str
    title: str
    group_code: str


class ProjectDetailOut(BaseModel):
    id: int
    group_id: int
    group_code: str
    group_name: str
    class_id: int
    class_name: str
    class_slug: str
    slug: str
    title: str
    subtitle: str
    category: str
    project_type: str
    cover_image: Optional[str] = None
    summary: str
    problem_statement: str
    importance: str
    real_world_applications: str
    working_principle: str
    working_steps: List[Any] = []
    components_used: List[str] = []
    technologies_involved: List[str] = []
    key_terminology: List[Any] = []
    advantages: List[str] = []
    limitations: List[str] = []
    external_resources: List[Any] = []
    related_project_slugs: List[str] = []
    meta_details: Dict[str, Any] = {}
    allocation_note: Optional[str] = None
    educational_objectives: Optional[str] = None
    video_url: Optional[str] = None
    display_order: int
    is_published: bool
    is_featured: bool
    team_members: List[TeamMemberOut] = []
    topics: List[ProjectTopicOut] = []
    charts: List[ProjectChartOut] = []
    images: List[ProjectImageOut] = []
    simulations: List[SimulationOut] = []
    related_projects: List[ProjectSummaryOut] = []
    previous_project: Optional[ProjectNavItem] = None
    next_project: Optional[ProjectNavItem] = None
    created_at: datetime
    updated_at: datetime


class ProjectWrite(BaseModel):
    group_id: int
    slug: Optional[str] = None
    title: str = Field(..., min_length=1, max_length=220)
    subtitle: str = ""
    category: str = "Computer Science"
    project_type: str = "Working Model & Charts"
    cover_image: Optional[str] = None
    summary: str = ""
    problem_statement: str = ""
    importance: str = ""
    real_world_applications: str = ""
    working_principle: str = ""
    working_steps: List[Any] = []
    components_used: List[str] = []
    technologies_involved: List[str] = []
    key_terminology: List[Any] = []
    advantages: List[str] = []
    limitations: List[str] = []
    external_resources: List[Any] = []
    related_project_slugs: List[str] = []
    meta_details: Dict[str, Any] = {}
    allocation_note: Optional[str] = None
    educational_objectives: Optional[str] = None
    video_url: Optional[str] = None
    display_order: int = 0
    is_published: bool = True
    is_featured: bool = False
    team_members: Optional[List[TeamMemberInput]] = None
    topics: Optional[List[ProjectTopicInput]] = None
    charts: Optional[List[ProjectChartInput]] = None
    images: Optional[List[ProjectImageInput]] = None
    simulations: Optional[List[SimulationInput]] = None


# ---------- Classes & Groups ----------
class GroupOut(BaseModel):
    id: int
    class_id: int
    code: str
    name: str
    description: str
    display_order: int
    is_published: bool
    projects: List[ProjectSummaryOut] = []


class GroupWrite(BaseModel):
    class_id: int
    code: str = Field(..., min_length=1, max_length=50)
    name: str = Field(..., min_length=1, max_length=150)
    description: str = ""
    display_order: int = 0
    is_published: bool = True


class ClassSummaryOut(BaseModel):
    id: int
    name: str
    slug: str
    short_label: str
    description: str
    theme_accent: str
    representative_image: Optional[str] = None
    display_order: int
    is_published: bool
    group_count: int = 0
    project_count: int = 0
    student_assignments_count: int = 0
    unique_students_count: int = 0
    categories: List[str] = []


class ClassDetailOut(ClassSummaryOut):
    groups: List[GroupOut] = []


class ClassWrite(BaseModel):
    name: str = Field(..., min_length=1, max_length=120)
    slug: Optional[str] = None
    short_label: str = ""
    description: str = ""
    theme_accent: str = "cyan"
    representative_image: Optional[str] = None
    display_order: int = 0
    is_published: bool = True


# ---------- Gallery ----------
class GalleryCategoryOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    name: str
    slug: str
    description: str
    display_order: int
    image_count: int = 0


class GalleryCategoryWrite(BaseModel):
    name: str = Field(..., min_length=1, max_length=120)
    slug: Optional[str] = None
    description: str = ""
    display_order: int = 0


class GalleryImageOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    category_id: Optional[int] = None
    category_name: Optional[str] = None
    category_slug: Optional[str] = None
    title: str
    caption: str
    image_url: str
    display_order: int
    is_published: bool
    created_at: datetime


class GalleryImageWrite(BaseModel):
    category_id: Optional[int] = None
    title: str = ""
    caption: str = ""
    image_url: str = Field(..., min_length=1, max_length=500)
    display_order: int = 0
    is_published: bool = True


# ---------- Faculty ----------
class FacultyOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    name: str
    photo_url: Optional[str] = None
    designation: str
    department: str = ""
    subject: str
    qualification: str
    biography: str
    experience: str
    display_order: int
    is_published: bool


class FacultyWrite(BaseModel):
    name: str = Field(..., min_length=1, max_length=150)
    photo_url: Optional[str] = None
    designation: str = ""
    department: str = ""
    subject: str = ""
    qualification: str = ""
    biography: str = ""
    experience: str = ""
    display_order: int = 0
    is_published: bool = True


# ---------- Homepage & Timeline ----------
class HomepageSectionOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    section_key: str
    title: str
    subtitle: str
    body: str
    image_url: Optional[str] = None
    cta_primary_text: str
    cta_primary_link: str
    cta_secondary_text: str
    cta_secondary_link: str
    items: List[Any] = []
    extra: Dict[str, Any] = {}
    is_published: bool
    display_order: int


class HomepageSectionWrite(BaseModel):
    title: str = ""
    subtitle: str = ""
    body: str = ""
    image_url: Optional[str] = None
    cta_primary_text: str = ""
    cta_primary_link: str = ""
    cta_secondary_text: str = ""
    cta_secondary_link: str = ""
    items: List[Any] = []
    extra: Dict[str, Any] = {}
    is_published: bool = True
    display_order: int = 0


class TimelineOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    period_label: str
    title: str
    description: str
    image_url: Optional[str] = None
    is_confirmed_fact: bool
    display_order: int
    is_published: bool


class TimelineWrite(BaseModel):
    period_label: str = Field(..., min_length=1, max_length=80)
    title: str = Field(..., min_length=1, max_length=180)
    description: str = ""
    image_url: Optional[str] = None
    is_confirmed_fact: bool = False
    display_order: int = 0
    is_published: bool = True


# ---------- Enquiries ----------
class EnquiryCreate(BaseModel):
    visitor_name: str = Field(..., min_length=2, max_length=140)
    email: EmailStr
    phone: str = Field(default="", max_length=40)
    subject: str = Field(..., min_length=2, max_length=220)
    enquiry_type: str = Field(default="General Enquiry", max_length=80)
    message: str = Field(..., min_length=5, max_length=4000)
    # Honeypot field for lightweight spam protection
    website_url: Optional[str] = Field(default="", max_length=200)


class EnquiryOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    visitor_name: str
    email: str
    phone: str
    subject: str
    enquiry_type: str
    message: str
    status: str
    admin_notes: str
    created_at: datetime
    updated_at: datetime


class EnquiryUpdate(BaseModel):
    status: Optional[str] = None
    admin_notes: Optional[str] = None


# ---------- Website Settings ----------
class SettingOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    key: str
    value: str
    label: str
    group_name: str


class SettingUpdateBatch(BaseModel):
    settings: Dict[str, str]


# ---------- Students ----------
class StudentOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    name: str
    class_label: str
    notes: str
    project_count: int = 0


# ---------- Stats / Overview ----------
class PublicStatsOut(BaseModel):
    total_classes: int
    total_groups: int
    total_projects: int
    total_simulations: int
    total_team_assignments: int
    total_unique_students: int


class AdminOverviewOut(BaseModel):
    total_projects: int
    published_projects: int
    total_classes: int
    total_groups: int
    total_unique_students: int
    total_team_assignments: int
    total_gallery_images: int
    total_faculty: int
    total_enquiries: int
    pending_enquiries: int
    projects_by_class: List[Dict[str, Any]]
    enquiries_by_type: List[Dict[str, Any]]
    recent_enquiries: List[EnquiryOut]
    recent_projects: List[Dict[str, Any]]
