import type { ProjectSummary, SimulationConfig } from "./index";

export interface ClassSectionBrief {
  id: number;
  class_id: number;
  class_name: string;
  class_slug: string;
  section_number: number;
  slug: string;
  title: string;
  subtitle: string;
  description: string;
  cover_image?: string | null;
  display_order: number;
  is_published: boolean;
  is_draft: boolean;
  project_count: number;
}

export interface RoomInfo {
  id: number;
  name: string;
  slug: string;
  description: string;
  cover_image?: string | null;
  floor_plan_image?: string | null;
  width_ratio: number;
  height_ratio: number;
  is_published: boolean;
  is_draft: boolean;
}

export interface RoomZone {
  id: number;
  room_id: number;
  class_id?: number | null;
  class_name: string;
  class_slug?: string | null;
  label: string;
  description: string;
  color: string;
  pos_x: number;
  pos_y: number;
  width: number;
  height: number;
  display_order: number;
  is_published: boolean;
  sections: ClassSectionBrief[];
}

export interface RoomLayoutElement {
  id: number;
  room_id: number;
  zone_id?: number | null;
  section_id?: number | null;
  element_type: "entrance" | "aisle" | "table" | "board" | "marker" | "hotspot" | "label" | string;
  label: string;
  pos_x: number;
  pos_y: number;
  width: number;
  height: number;
  rotation: number;
  color: string;
  meta: Record<string, any>;
  display_order: number;
}

export interface MediaHotspot {
  id: string;
  x: number;
  y: number;
  label: string;
  target_type: "class" | "section" | "project" | "url";
  target_url: string;
}

export interface ExhibitionMediaItem {
  id: number;
  room_id?: number | null;
  zone_id?: number | null;
  section_id?: number | null;
  project_id?: number | null;
  media_type: "image" | "video" | string;
  category: string;
  title: string;
  caption: string;
  file_url: string;
  thumbnail_url?: string | null;
  hotspots: MediaHotspot[];
  display_order: number;
  is_published: boolean;
  is_featured: boolean;
  created_at?: string | null;
}

export interface PanoramaHotspot {
  id?: number;
  panorama_id?: number;
  hotspot_type: "scene" | "info" | "link" | string;
  pitch: number;
  yaw: number;
  label: string;
  description: string;
  target_panorama_id?: number | null;
  target_url?: string | null;
  display_order: number;
}

export interface PanoramaItem {
  id: number;
  room_id: number;
  zone_id?: number | null;
  section_id?: number | null;
  title: string;
  slug: string;
  description: string;
  image_url: string;
  preview_image?: string | null;
  initial_pitch: number;
  initial_yaw: number;
  initial_hfov: number;
  pos_x: number;
  pos_y: number;
  display_order: number;
  is_published: boolean;
  hotspots: PanoramaHotspot[];
}

export interface VirtualRoomPayload {
  room: RoomInfo;
  zones: RoomZone[];
  elements: RoomLayoutElement[];
  panoramas: PanoramaItem[];
  media: ExhibitionMediaItem[];
}

export interface SectionProjectItem {
  assignment_id: number;
  position_label: string;
  summary: ProjectSummary;
  working_principle: string;
  problem_statement: string;
  importance: string;
  real_world_applications: string;
  components_used: string[];
  technologies_involved: string[];
  charts: Array<{
    id: number;
    chart_number?: number | null;
    title: string;
    description: string;
    image_url?: string | null;
    is_pending: boolean;
    subtopics: string[];
  }>;
  simulations: SimulationConfig[];
  images: Array<{ id: number; image_url: string; caption: string; image_type: string }>;
  team_members: Array<{ id: number; name: string; role: string }>;
}

export interface ClassSectionDetailPayload {
  class_info: { id: number; name: string; slug: string; description: string };
  section: ClassSectionBrief;
  sibling_sections: ClassSectionBrief[];
  projects: SectionProjectItem[];
  related_projects: ProjectSummary[];
  media: ExhibitionMediaItem[];
  panorama?: PanoramaItem | null;
}

export interface QRCodeRecordItem {
  id: number;
  label: string;
  entity_type: string;
  entity_id?: number | null;
  target_path: string;
  notes: string;
  scan_count: number;
  is_active: boolean;
}
