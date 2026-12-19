export interface ClassSummary {
  id: number;
  name: string;
  slug: string;
  short_label: string;
  description: string;
  theme_accent: string;
  representative_image?: string | null;
  display_order: number;
  is_published: boolean;
  group_count: number;
  project_count: number;
  student_assignments_count: number;
  unique_students_count: number;
  categories: string[];
}

export interface ProjectSummary {
  id: number;
  group_id: number;
  group_code: string;
  group_name: string;
  class_id: number;
  class_name: string;
  class_slug: string;
  slug: string;
  title: string;
  subtitle: string;
  category: string;
  project_type: string;
  cover_image?: string | null;
  summary: string;
  meta_details: Record<string, any>;
  allocation_note?: string | null;
  educational_objectives?: string | null;
  video_url?: string | null;
  team_count: number;
  team_names: string[];
  chart_count: number;
  simulation_keys: string[];
  display_order: number;
  is_published: boolean;
  is_featured: boolean;
}

export interface GroupDetail {
  id: number;
  class_id: number;
  code: string;
  name: string;
  description: string;
  display_order: number;
  is_published: boolean;
  projects: ProjectSummary[];
}

export interface ClassDetail extends ClassSummary {
  groups: GroupDetail[];
}

export interface TeamMember {
  id: number;
  student_id: number;
  name: string;
  role: string;
  display_order: number;
}

export interface ProjectTopic {
  id: number;
  topic_type: string;
  title: string;
  description: string;
  key_points: string[];
  display_order: number;
}

export interface ProjectChart {
  id: number;
  chart_number?: number | null;
  title: string;
  description: string;
  subtopics: string[];
  image_url?: string | null;
  is_pending: boolean;
  display_order: number;
}

export interface ProjectImage {
  id: number;
  image_url: string;
  caption: string;
  image_type: string;
  display_order: number;
}

export interface SimulationConfig {
  id: number;
  component_key: string;
  title: string;
  description: string;
  config: Record<string, any>;
  display_order: number;
  is_enabled: boolean;
}

export interface ProjectNavItem {
  slug: string;
  title: string;
  group_code: string;
}

export interface ProjectDetail {
  id: number;
  group_id: number;
  group_code: string;
  group_name: string;
  class_id: number;
  class_name: string;
  class_slug: string;
  slug: string;
  title: string;
  subtitle: string;
  category: string;
  project_type: string;
  cover_image?: string | null;
  summary: string;
  problem_statement: string;
  importance: string;
  real_world_applications: string;
  working_principle: string;
  working_steps: Array<{ step: string; detail: string } | string>;
  components_used: string[];
  technologies_involved: string[];
  key_terminology: Array<{ term: string; definition: string } | string>;
  advantages: string[];
  limitations: string[];
  external_resources: Array<{ label: string; url: string }>;
  related_project_slugs: string[];
  meta_details: Record<string, any>;
  allocation_note?: string | null;
  educational_objectives?: string | null;
  video_url?: string | null;
  display_order: number;
  is_published: boolean;
  is_featured: boolean;
  team_members: TeamMember[];
  topics: ProjectTopic[];
  charts: ProjectChart[];
  images: ProjectImage[];
  simulations: SimulationConfig[];
  related_projects: ProjectSummary[];
  previous_project?: ProjectNavItem | null;
  next_project?: ProjectNavItem | null;
  created_at: string;
  updated_at: string;
}

export interface HomepageSection {
  id: number;
  section_key: string;
  title: string;
  subtitle: string;
  body: string;
  image_url?: string | null;
  cta_primary_text: string;
  cta_primary_link: string;
  cta_secondary_text: string;
  cta_secondary_link: string;
  items: any[];
  extra: Record<string, any>;
  is_published: boolean;
  display_order: number;
}

export interface TimelineItem {
  id: number;
  period_label: string;
  title: string;
  description: string;
  image_url?: string | null;
  is_confirmed_fact: boolean;
  display_order: number;
  is_published: boolean;
}

export interface GalleryCategory {
  id: number;
  name: string;
  slug: string;
  description: string;
  display_order: number;
  image_count: number;
}

export interface GalleryImage {
  id: number;
  category_id?: number | null;
  category_name?: string | null;
  category_slug?: string | null;
  title: string;
  caption: string;
  image_url: string;
  display_order: number;
  is_published: boolean;
  created_at: string;
}

export interface FacultyMember {
  id: number;
  name: string;
  photo_url?: string | null;
  designation: string;
  department?: string;
  subject: string;
  qualification: string;
  biography: string;
  experience: string;
  display_order: number;
  is_published: boolean;
}

export interface Enquiry {
  id: number;
  visitor_name: string;
  email: string;
  phone: string;
  subject: string;
  enquiry_type: string;
  message: string;
  status: "pending" | "contacted" | "resolved";
  admin_notes: string;
  created_at: string;
  updated_at: string;
}

export interface WebsiteSetting {
  id: number;
  key: string;
  value: string;
  label: string;
  group_name: string;
}

export interface PublicStats {
  total_classes: number;
  total_groups: number;
  total_projects: number;
  total_simulations: number;
  total_team_assignments: number;
  total_unique_students: number;
}

export interface AdminUser {
  id: number;
  full_name: string;
  email: string;
  role: string;
  is_active: boolean;
  last_login_at?: string | null;
}

export interface AdminOverview {
  total_projects: number;
  published_projects: number;
  total_classes: number;
  total_groups: number;
  total_unique_students: number;
  total_team_assignments: number;
  total_gallery_images: number;
  total_faculty: number;
  total_enquiries: number;
  pending_enquiries: number;
  projects_by_class: Array<{ name: string; full_name: string; projects: number; groups: number }>;
  enquiries_by_type: Array<{ type: string; count: number }>;
  recent_enquiries: Enquiry[];
  recent_projects: Array<{
    id: number;
    slug: string;
    title: string;
    class_name: string;
    group_code: string;
    is_published: boolean;
    updated_at: string;
  }>;
}
