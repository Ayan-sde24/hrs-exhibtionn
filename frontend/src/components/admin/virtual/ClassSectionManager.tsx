import React, { useEffect, useState } from "react";
import { ArrowRightLeft, ExternalLink, Save } from "lucide-react";
import { api } from "../../../api/client";
import type { ProjectSummary } from "../../../types";
import { ImageUploader } from "../../shared/ImageUploader";

interface AdminSectionRow {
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
  assignments: Array<{
    id: number;
    project_id: number;
    project_slug: string;
    project_title: string;
    group_code: string;
    position_label: string;
  }>;
}

export const ClassSectionManager: React.FC = () => {
  const [sections, setSections] = useState<AdminSectionRow[]>([]);
  const [projects, setProjects] = useState<ProjectSummary[]>([]);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [edit, setEdit] = useState<AdminSectionRow | null>(null);
  const [moveProjectId, setMoveProjectId] = useState<number | "">("");
  const [movePosition, setMovePosition] = useState("Table 1");
  const [msg, setMsg] = useState("");

  const load = async () => {
    const [secs, projs] = await Promise.all([
      api.get<AdminSectionRow[]>("/api/admin/virtual/sections"),
      api.get<ProjectSummary[]>("/api/admin/projects"),
    ]);
    setSections(secs);
    setProjects(projs);
    const chosen = selectedId ? secs.find((s) => s.id === selectedId) : secs[0];
    if (chosen) {
      setSelectedId(chosen.id);
      setEdit(chosen);
    }
    if (projs.length && moveProjectId === "") setMoveProjectId(projs[0].id);
  };

  useEffect(() => {
    load();
  }, []);

  const saveSection = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!edit) return;
    await api.put(`/api/admin/virtual/sections/${edit.id}`, {
      title: edit.title,
      subtitle: edit.subtitle,
      description: edit.description,
      cover_image: edit.cover_image || null,
      display_order: edit.display_order,
      is_published: edit.is_published,
      is_draft: edit.is_draft,
    });
    setMsg("Section updated successfully.");
    await load();
  };

  const assignProject = async () => {
    if (!edit || !moveProjectId) return;
    await api.put("/api/admin/virtual/assignments", {
      project_id: Number(moveProjectId),
      section_id: edit.id,
      position_label: movePosition.trim(),
      display_order: edit.assignments.length + 1,
    });
    setMsg("Project assigned/moved to this section.");
    await load();
  };

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      <div className="lg:col-span-4 space-y-2 max-h-[640px] overflow-y-auto pr-1">
        {sections.map((s) => (
          <button
            key={s.id}
            type="button"
            onClick={() => {
              setSelectedId(s.id);
              setEdit(s);
              setMsg("");
            }}
            className={`w-full rounded-xl border px-4 py-3 text-left transition-colors ${
              selectedId === s.id
                ? "border-accent-blue bg-sky-50"
                : "border-slate-200 bg-white hover:bg-slate-50"
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase text-accent-blue">{s.class_name}</span>
              <span className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${s.is_published && !s.is_draft ? "bg-emerald-100 text-emerald-700" : "bg-amber-100 text-amber-700"}`}>
                {s.is_draft ? "Draft" : s.is_published ? "Live" : "Hidden"}
              </span>
            </div>
            <p className="font-display text-sm font-bold text-navy-900">Section {s.section_number}</p>
            <p className="text-xs text-slate-500">{s.assignments.length} assigned projects</p>
          </button>
        ))}
      </div>

      {edit && (
        <div className="lg:col-span-8 space-y-5">
          <form onSubmit={saveSection} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4 text-sm">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-bold text-navy-900">
                {edit.class_name} — Section {edit.section_number}
              </h3>
              <a
                href={`/cs-department/${edit.class_slug}/${edit.slug}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-xs font-semibold text-accent-blue hover:underline"
              >
                Open Section <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </div>
            <input value={edit.title} onChange={(e) => setEdit({ ...edit, title: e.target.value })} placeholder="Section Title" className="w-full rounded-lg border border-slate-300 px-3 py-2" />
            <input value={edit.subtitle} onChange={(e) => setEdit({ ...edit, subtitle: e.target.value })} placeholder="Subtitle" className="w-full rounded-lg border border-slate-300 px-3 py-2" />
            <textarea rows={3} value={edit.description} onChange={(e) => setEdit({ ...edit, description: e.target.value })} placeholder="Description" className="w-full rounded-lg border border-slate-300 px-3 py-2" />
            <ImageUploader label="Section Cover Photograph" folder="sections" value={edit.cover_image} onChange={(url) => setEdit({ ...edit, cover_image: url })} />
            <div className="flex flex-wrap gap-5 text-xs font-semibold text-slate-700">
              <label className="flex items-center gap-2">
                <input type="checkbox" checked={edit.is_published} onChange={(e) => setEdit({ ...edit, is_published: e.target.checked })} />
                Published
              </label>
              <label className="flex items-center gap-2">
                <input type="checkbox" checked={edit.is_draft} onChange={(e) => setEdit({ ...edit, is_draft: e.target.checked })} />
                Mark as Draft
              </label>
            </div>
            {msg && <p className="rounded-lg bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-700">{msg}</p>}
            <button type="submit" className="inline-flex items-center gap-1.5 rounded-xl bg-navy-900 px-5 py-2 text-xs font-bold text-white">
              <Save className="h-4 w-4" /> Save Section
            </button>
          </form>

          {/* Assign / Move Projects */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
            <h4 className="font-display text-base font-bold text-navy-900">
              Assigned Projects &amp; Table Positions
            </h4>
            <div className="flex flex-col gap-2 sm:flex-row">
              <select
                value={moveProjectId}
                onChange={(e) => setMoveProjectId(Number(e.target.value))}
                className="flex-1 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs"
              >
                {projects.map((p) => (
                  <option key={p.id} value={p.id}>
                    [{p.group_code}] {p.title} ({p.class_name})
                  </option>
                ))}
              </select>
              <input
                value={movePosition}
                onChange={(e) => setMovePosition(e.target.value)}
                placeholder="Display Position (e.g. Table 2)"
                className="sm:w-40 rounded-lg border border-slate-300 px-3 py-2 text-xs"
              />
              <button
                type="button"
                onClick={assignProject}
                className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-accent-blue px-4 py-2 text-xs font-bold text-white"
              >
                <ArrowRightLeft className="h-3.5 w-3.5" /> Assign Here
              </button>
            </div>
            <div className="space-y-2">
              {edit.assignments.length === 0 ? (
                <p className="text-xs text-slate-500">No projects assigned yet.</p>
              ) : (
                edit.assignments.map((a) => (
                  <div key={a.id} className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs">
                    <div>
                      <span className="font-mono font-bold text-accent-blue mr-2">{a.group_code}</span>
                      <span className="font-semibold text-navy-900">{a.project_title}</span>
                    </div>
                    <span className="rounded bg-white px-2 py-0.5 font-medium text-slate-600 ring-1 ring-slate-200">
                      {a.position_label || "Unassigned table"}
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
