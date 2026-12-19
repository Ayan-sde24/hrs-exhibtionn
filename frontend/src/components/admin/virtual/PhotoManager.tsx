import React, { useEffect, useRef, useState } from "react";
import { Loader2, Trash2, UploadCloud } from "lucide-react";
import { api, resolveMediaUrl } from "../../../api/client";
import type { ProjectSummary } from "../../../types";
import type { ExhibitionMediaItem } from "../../../types/virtual";
import { ConfirmationModal } from "../../shared/ConfirmationModal";

export const PhotoManager: React.FC = () => {
  const [items, setItems] = useState<ExhibitionMediaItem[]>([]);
  const [sections, setSections] = useState<any[]>([]);
  const [projects, setProjects] = useState<ProjectSummary[]>([]);
  const [category, setCategory] = useState("overview");
  const [sectionId, setSectionId] = useState<number | "">("");
  const [projectId, setProjectId] = useState<number | "">("");
  const [title, setTitle] = useState("");
  const [caption, setCaption] = useState("");
  const [uploading, setUploading] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<ExhibitionMediaItem | null>(null);
  const fileRef = useRef<HTMLInputElement | null>(null);

  const load = async () => {
    const [m, s, p] = await Promise.all([
      api.get<ExhibitionMediaItem[]>("/api/admin/virtual/media"),
      api.get<any[]>("/api/admin/virtual/sections"),
      api.get<ProjectSummary[]>("/api/admin/projects"),
    ]);
    setItems(m);
    setSections(s);
    setProjects(p);
  };

  useEffect(() => {
    load();
  }, []);

  const uploadFiles = async (files: FileList | null) => {
    if (!files || !files.length) return;
    setUploading(true);
    try {
      for (const f of Array.from(files)) {
        const fd = new FormData();
        fd.append("file", f);
        fd.append("folder", "exhibition");
        const uploaded = await api.post<{ file_url: string; thumbnail_url: string | null; media_type: string }>(
          "/api/admin/virtual/upload-media",
          fd
        );
        await api.post("/api/admin/virtual/media", {
          media_type: uploaded.media_type,
          category,
          section_id: sectionId === "" ? null : Number(sectionId),
          project_id: projectId === "" ? null : Number(projectId),
          title: title.trim() || f.name.replace(/\.[^.]+$/, ""),
          caption: caption.trim(),
          file_url: uploaded.file_url,
          thumbnail_url: uploaded.thumbnail_url,
          is_published: true,
        });
      }
      setTitle("");
      setCaption("");
      await load();
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-4">
        <h3 className="font-display text-base font-bold text-navy-900">
          Upload Exhibition Photos &amp; Videos
        </h3>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4 text-xs">
          <select value={category} onChange={(e) => setCategory(e.target.value)} className="rounded-lg border border-slate-300 bg-white px-3 py-2">
            <option value="entrance">Entrance</option>
            <option value="overview">Room Overview</option>
            <option value="row">Exhibition Rows</option>
            <option value="zone">Class Zone</option>
            <option value="section">Class Section</option>
            <option value="project">Project Display</option>
            <option value="chart">Explanatory Chart</option>
          </select>
          <select value={sectionId} onChange={(e) => setSectionId(e.target.value ? Number(e.target.value) : "")} className="rounded-lg border border-slate-300 bg-white px-3 py-2">
            <option value="">Link to Section (optional)</option>
            {sections.map((s) => (
              <option key={s.id} value={s.id}>{s.class_name} – Sec {s.section_number}</option>
            ))}
          </select>
          <select value={projectId} onChange={(e) => setProjectId(e.target.value ? Number(e.target.value) : "")} className="rounded-lg border border-slate-300 bg-white px-3 py-2">
            <option value="">Link to Project (optional)</option>
            {projects.map((p) => (
              <option key={p.id} value={p.id}>[{p.group_code}] {p.title}</option>
            ))}
          </select>
          <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Title (optional)" className="rounded-lg border border-slate-300 px-3 py-2" />
        </div>
        <input value={caption} onChange={(e) => setCaption(e.target.value)} placeholder="Caption describing this photo/video..." className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs" />

        <input
          ref={fileRef}
          type="file"
          multiple
          accept="image/jpeg,image/png,image/webp,image/gif,video/mp4,video/webm,video/quicktime"
          onChange={(e) => uploadFiles(e.target.files)}
          className="hidden"
        />
        <div
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            uploadFiles(e.dataTransfer.files);
          }}
          onClick={() => fileRef.current?.click()}
          className="cursor-pointer rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50 p-8 text-center hover:border-accent-blue hover:bg-sky-50/40 transition-colors"
        >
          {uploading ? (
            <Loader2 className="mx-auto h-7 w-7 animate-spin text-accent-blue" />
          ) : (
            <UploadCloud className="mx-auto h-7 w-7 text-accent-blue" />
          )}
          <p className="mt-2 text-sm font-semibold text-navy-900">
            {uploading ? "Optimising & uploading..." : "Drag & drop photos/videos here, or click to select"}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Images are automatically resized &amp; thumbnailed for fast smartphone viewing.
          </p>
        </div>
      </div>

      {items.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-10 text-center text-sm text-slate-500">
          No virtual tour photos or videos uploaded yet.
        </p>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {items.map((m) => (
            <div key={m.id} className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
              {m.media_type === "video" ? (
                <video src={resolveMediaUrl(m.file_url)} className="aspect-[4/3] w-full bg-black object-cover" controls preload="metadata" />
              ) : (
                <img src={resolveMediaUrl(m.thumbnail_url || m.file_url)} alt={m.title} className="aspect-[4/3] w-full object-cover" />
              )}
              <div className="p-3 flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <span className="text-[10px] font-bold uppercase text-accent-blue">{m.category}</span>
                  <p className="truncate text-xs font-bold text-navy-900">{m.title || "Untitled"}</p>
                  {m.caption && <p className="truncate text-[11px] text-slate-500">{m.caption}</p>}
                </div>
                <button type="button" onClick={() => setDeleteTarget(m)} className="rounded-lg p-1.5 text-rose-600 hover:bg-rose-50">
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <ConfirmationModal
        open={!!deleteTarget}
        title="Delete Exhibition Media"
        message="Remove this file permanently from the virtual tour?"
        onConfirm={async () => {
          if (!deleteTarget) return;
          await api.delete(`/api/admin/virtual/media/${deleteTarget.id}`);
          setDeleteTarget(null);
          await load();
        }}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
};
