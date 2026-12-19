import React, { useEffect, useState } from "react";
import { Edit2, ExternalLink, Eye, EyeOff, Plus, Trash2, X } from "lucide-react";
import { api } from "../../api/client";
import type { GroupDetail, ProjectDetail, ProjectSummary } from "../../types";
import { AVAILABLE_SIMULATION_KEYS } from "../simulations/SimulationRegistry";
import { ConfirmationModal } from "../shared/ConfirmationModal";
import { ImageUploader } from "../shared/ImageUploader";

interface Props {
  onMutated: () => void;
}

const emptyForm = {
  group_id: 0,
  slug: "",
  title: "",
  subtitle: "",
  category: "Computer Science",
  project_type: "Working Model & Charts",
  cover_image: "",
  summary: "",
  problem_statement: "",
  importance: "",
  real_world_applications: "",
  working_principle: "",
  components_text: "",
  technologies_text: "",
  advantages_text: "",
  limitations_text: "",
  team_text: "",
  allocation_note: "",
  educational_objectives: "",
  video_url: "",
  is_published: true,
  is_featured: false,
  display_order: 0,
  charts: [] as Array<{ chart_number?: number | null; title: string; description: string; subtopics: string[]; is_pending: boolean }>,
  simulations: [] as Array<{ component_key: string; title: string; description: string; config: Record<string, any>; is_enabled: boolean }>,
  images: [] as Array<{ image_url: string; caption: string; image_type: string }>,
};

export const ProjectsTab: React.FC<Props> = ({ onMutated }) => {
  const [projects, setProjects] = useState<ProjectSummary[]>([]);
  const [groups, setGroups] = useState<GroupDetail[]>([]);
  const [search, setSearch] = useState("");
  const [editingId, setEditingId] = useState<number | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [deleteTarget, setDeleteTarget] = useState<ProjectSummary | null>(null);

  const load = async () => {
    const [p, g] = await Promise.all([
      api.get<ProjectSummary[]>("/api/admin/projects"),
      api.get<GroupDetail[]>("/api/admin/groups"),
    ]);
    setProjects(p);
    setGroups(g);
  };

  useEffect(() => {
    load();
  }, []);

  const openCreate = () => {
    setEditingId(null);
    setForm({ ...emptyForm, group_id: groups[0]?.id || 0 });
    setError("");
    setModalOpen(true);
  };

  const openEdit = async (summary: ProjectSummary) => {
    setError("");
    const detail = await api.get<ProjectDetail>(`/api/admin/projects/${summary.id}`);
    setEditingId(detail.id);
    setForm({
      group_id: detail.group_id,
      slug: detail.slug,
      title: detail.title,
      subtitle: detail.subtitle,
      category: detail.category,
      project_type: detail.project_type,
      cover_image: detail.cover_image || "",
      summary: detail.summary,
      problem_statement: detail.problem_statement,
      importance: detail.importance,
      real_world_applications: detail.real_world_applications,
      working_principle: detail.working_principle,
      components_text: detail.components_used.join("\n"),
      technologies_text: detail.technologies_involved.join(", "),
      advantages_text: detail.advantages.join("\n"),
      limitations_text: detail.limitations.join("\n"),
      team_text: detail.team_members.map((m) => m.name).join("\n"),
      allocation_note: detail.allocation_note || "",
      educational_objectives: detail.educational_objectives || "",
      video_url: detail.video_url || "",
      is_published: detail.is_published,
      is_featured: detail.is_featured,
      display_order: detail.display_order,
      charts: detail.charts.map((c) => ({
        chart_number: c.chart_number,
        title: c.title,
        description: c.description,
        subtopics: c.subtopics || [],
        is_pending: c.is_pending,
      })),
      simulations: detail.simulations.map((s) => ({
        component_key: s.component_key,
        title: s.title,
        description: s.description,
        config: s.config || {},
        is_enabled: s.is_enabled,
      })),
      images: detail.images.map((i) => ({
        image_url: i.image_url,
        caption: i.caption,
        image_type: i.image_type,
      })),
    });
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError("");
    const splitLines = (t: string) => t.split("\n").map((s) => s.trim()).filter(Boolean);
    const payload = {
      group_id: Number(form.group_id),
      slug: form.slug.trim() || undefined,
      title: form.title,
      subtitle: form.subtitle,
      category: form.category,
      project_type: form.project_type,
      cover_image: form.cover_image || null,
      summary: form.summary,
      problem_statement: form.problem_statement,
      importance: form.importance,
      real_world_applications: form.real_world_applications,
      working_principle: form.working_principle,
      components_used: splitLines(form.components_text),
      technologies_involved: form.technologies_text.split(",").map((s) => s.trim()).filter(Boolean),
      advantages: splitLines(form.advantages_text),
      limitations: splitLines(form.limitations_text),
      allocation_note: form.allocation_note.trim() || null,
      educational_objectives: form.educational_objectives.trim() || null,
      video_url: form.video_url.trim() || null,
      is_published: form.is_published,
      is_featured: form.is_featured,
      display_order: Number(form.display_order) || 0,
      team_members: splitLines(form.team_text).map((name, i) => ({
        name,
        role: "Team Member",
        display_order: i + 1,
      })),
      charts: form.charts.map((c, i) => ({ ...c, display_order: i + 1 })),
      simulations: form.simulations.map((s, i) => ({ ...s, display_order: i + 1 })),
      images: form.images.map((img, i) => ({ ...img, display_order: i + 1 })),
    };

    try {
      if (editingId) {
        await api.put(`/api/admin/projects/${editingId}`, payload);
      } else {
        await api.post("/api/admin/projects", payload);
      }
      setModalOpen(false);
      await load();
      onMutated();
    } catch (err: any) {
      setError(err.message || "Failed to save project.");
    } finally {
      setSaving(false);
    }
  };

  const togglePublish = async (p: ProjectSummary) => {
    await api.patch(`/api/admin/projects/${p.id}/publish?is_published=${!p.is_published}`);
    await load();
    onMutated();
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    await api.delete(`/api/admin/projects/${deleteTarget.id}`);
    setDeleteTarget(null);
    await load();
    onMutated();
  };

  const filtered = projects.filter((p) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      p.title.toLowerCase().includes(q) ||
      p.group_code.toLowerCase().includes(q) ||
      p.class_name.toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search projects, group code, or class..."
          className="w-full sm:w-80 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm outline-none focus:border-accent-blue"
        />
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-navy-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-navy-800"
        >
          <Plus className="h-4 w-4" />
          New Project
        </button>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500">
            <tr>
              <th className="px-4 py-3">Group</th>
              <th className="px-4 py-3">Title</th>
              <th className="px-4 py-3">Class</th>
              <th className="px-4 py-3">Team</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filtered.map((p) => (
              <tr key={p.id} className="hover:bg-slate-50/60">
                <td className="px-4 py-3 font-mono text-xs font-bold text-accent-blue">{p.group_code}</td>
                <td className="px-4 py-3">
                  <p className="font-semibold text-navy-900">{p.title}</p>
                  <p className="text-xs text-slate-500">{p.category} • {p.chart_count} charts • {p.simulation_keys.length} sims</p>
                </td>
                <td className="px-4 py-3 text-slate-600">{p.class_name}</td>
                <td className="px-4 py-3 text-xs text-slate-600">{p.team_count}</td>
                <td className="px-4 py-3">
                  <button
                    type="button"
                    onClick={() => togglePublish(p)}
                    className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold ${
                      p.is_published ? "bg-emerald-100 text-emerald-800" : "bg-slate-200 text-slate-700"
                    }`}
                  >
                    {p.is_published ? <Eye className="h-3 w-3" /> : <EyeOff className="h-3 w-3" />}
                    {p.is_published ? "Published" : "Draft"}
                  </button>
                </td>
                <td className="px-4 py-3">
                  <div className="flex justify-end gap-1.5">
                    <a
                      href={`/project/${p.slug}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 hover:text-navy-900"
                      title="Open public page"
                    >
                      <ExternalLink className="h-4 w-4" />
                    </a>
                    <button
                      type="button"
                      onClick={() => openEdit(p)}
                      className="rounded-lg p-2 text-accent-blue hover:bg-sky-50"
                      title="Edit project"
                    >
                      <Edit2 className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(p)}
                      className="rounded-lg p-2 text-rose-600 hover:bg-rose-50"
                      title="Delete project"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Create / Edit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-navy-950/70 p-4 backdrop-blur-sm">
          <div className="max-h-[92vh] w-full max-w-4xl overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-200 pb-4">
              <h3 className="font-display text-xl font-bold text-navy-900">
                {editingId ? "Edit Project" : "Create New Project"}
              </h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="mt-5 space-y-5 text-sm">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">Assigned Group *</label>
                  <select
                    required
                    value={form.group_id}
                    onChange={(e) => setForm({ ...form, group_id: Number(e.target.value) })}
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2"
                  >
                    {groups.map((g) => (
                      <option key={g.id} value={g.id}>
                        {g.code} — {g.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">URL Slug (auto if blank)</label>
                  <input
                    type="text"
                    value={form.slug}
                    onChange={(e) => setForm({ ...form, slug: e.target.value })}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 font-mono text-xs"
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">Project Title *</label>
                  <input
                    required
                    type="text"
                    value={form.title}
                    onChange={(e) => setForm({ ...form, title: e.target.value })}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">Subtitle / Working Model</label>
                  <input
                    type="text"
                    value={form.subtitle}
                    onChange={(e) => setForm({ ...form, subtitle: e.target.value })}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2"
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">Category</label>
                  <input
                    type="text"
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">Project Type</label>
                  <input
                    type="text"
                    value={form.project_type}
                    onChange={(e) => setForm({ ...form, project_type: e.target.value })}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2"
                  />
                </div>
                <div className="flex items-end gap-4 pb-2">
                  <label className="flex items-center gap-2 text-xs font-semibold text-slate-700">
                    <input
                      type="checkbox"
                      checked={form.is_published}
                      onChange={(e) => setForm({ ...form, is_published: e.target.checked })}
                    />
                    Published
                  </label>
                  <label className="flex items-center gap-2 text-xs font-semibold text-slate-700">
                    <input
                      type="checkbox"
                      checked={form.is_featured}
                      onChange={(e) => setForm({ ...form, is_featured: e.target.checked })}
                    />
                    Featured
                  </label>
                </div>
              </div>

              <ImageUploader
                label="Project Cover Photograph"
                folder="projects"
                value={form.cover_image}
                onChange={(url) => setForm({ ...form, cover_image: url })}
              />

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">Short Summary</label>
                <textarea rows={2} value={form.summary} onChange={(e) => setForm({ ...form, summary: e.target.value })} className="w-full rounded-lg border border-slate-300 px-3 py-2" />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">Working Principle</label>
                <textarea rows={3} value={form.working_principle} onChange={(e) => setForm({ ...form, working_principle: e.target.value })} className="w-full rounded-lg border border-slate-300 px-3 py-2" />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">Team Members (one student name per line)</label>
                  <textarea rows={4} value={form.team_text} onChange={(e) => setForm({ ...form, team_text: e.target.value })} className="w-full rounded-lg border border-slate-300 px-3 py-2 font-mono text-xs" />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">Components Used (one per line)</label>
                  <textarea rows={4} value={form.components_text} onChange={(e) => setForm({ ...form, components_text: e.target.value })} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs" />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">Advantages (one per line)</label>
                  <textarea rows={3} value={form.advantages_text} onChange={(e) => setForm({ ...form, advantages_text: e.target.value })} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs" />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">Limitations (one per line)</label>
                  <textarea rows={3} value={form.limitations_text} onChange={(e) => setForm({ ...form, limitations_text: e.target.value })} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs" />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">Educational Objectives</label>
                <textarea rows={2} value={form.educational_objectives} onChange={(e) => setForm({ ...form, educational_objectives: e.target.value })} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs" />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">Video Demonstration URL (MP4/WebM from Global Media Library or hosted URL)</label>
                <input type="text" value={form.video_url} onChange={(e) => setForm({ ...form, video_url: e.target.value })} placeholder="/uploads/videos/demo.mp4" className="w-full rounded-lg border border-slate-300 px-3 py-2 font-mono text-xs" />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">Allocation Notice (optional, e.g. pending chart)</label>
                <input type="text" value={form.allocation_note} onChange={(e) => setForm({ ...form, allocation_note: e.target.value })} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs" />
              </div>

              {/* Explanatory Charts Editor */}
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-bold uppercase tracking-wider text-navy-900">Explanatory Charts</p>
                  <button
                    type="button"
                    onClick={() =>
                      setForm({
                        ...form,
                        charts: [
                          ...form.charts,
                          { chart_number: form.charts.length + 1, title: "", description: "", subtopics: [], is_pending: false },
                        ],
                      })
                    }
                    className="rounded-lg bg-navy-900 px-2.5 py-1 text-[11px] font-semibold text-white"
                  >
                    + Add Chart
                  </button>
                </div>
                {form.charts.map((c, idx) => (
                  <div key={idx} className="grid gap-2 rounded-lg border border-slate-200 bg-white p-3 sm:grid-cols-12">
                    <input
                      type="text"
                      placeholder="Chart Title"
                      value={c.title}
                      onChange={(e) => {
                        const next = [...form.charts];
                        next[idx] = { ...c, title: e.target.value };
                        setForm({ ...form, charts: next });
                      }}
                      className="sm:col-span-5 rounded border border-slate-300 px-2.5 py-1.5 text-xs"
                    />
                    <input
                      type="text"
                      placeholder="Description"
                      value={c.description}
                      onChange={(e) => {
                        const next = [...form.charts];
                        next[idx] = { ...c, description: e.target.value };
                        setForm({ ...form, charts: next });
                      }}
                      className="sm:col-span-4 rounded border border-slate-300 px-2.5 py-1.5 text-xs"
                    />
                    <label className="sm:col-span-2 flex items-center gap-1 text-[11px]">
                      <input
                        type="checkbox"
                        checked={c.is_pending}
                        onChange={(e) => {
                          const next = [...form.charts];
                          next[idx] = { ...c, is_pending: e.target.checked };
                          setForm({ ...form, charts: next });
                        }}
                      />
                      Pending
                    </label>
                    <button
                      type="button"
                      onClick={() => setForm({ ...form, charts: form.charts.filter((_, i) => i !== idx) })}
                      className="sm:col-span-1 text-rose-600 hover:bg-rose-50 rounded p-1 flex justify-center items-center"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>

              {/* Simulations Editor */}
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-bold uppercase tracking-wider text-navy-900">Interactive Simulations</p>
                  <button
                    type="button"
                    onClick={() =>
                      setForm({
                        ...form,
                        simulations: [
                          ...form.simulations,
                          { component_key: AVAILABLE_SIMULATION_KEYS[0], title: "Interactive Simulation", description: "", config: {}, is_enabled: true },
                        ],
                      })
                    }
                    className="rounded-lg bg-navy-900 px-2.5 py-1 text-[11px] font-semibold text-white"
                  >
                    + Add Simulation
                  </button>
                </div>
                {form.simulations.map((s, idx) => (
                  <div key={idx} className="grid gap-2 rounded-lg border border-slate-200 bg-white p-3 sm:grid-cols-12">
                    <select
                      value={s.component_key}
                      onChange={(e) => {
                        const next = [...form.simulations];
                        next[idx] = { ...s, component_key: e.target.value };
                        setForm({ ...form, simulations: next });
                      }}
                      className="sm:col-span-4 rounded border border-slate-300 bg-white px-2 py-1.5 text-xs"
                    >
                      {AVAILABLE_SIMULATION_KEYS.map((k) => (
                        <option key={k} value={k}>{k}</option>
                      ))}
                    </select>
                    <input
                      type="text"
                      placeholder="Simulation Title"
                      value={s.title}
                      onChange={(e) => {
                        const next = [...form.simulations];
                        next[idx] = { ...s, title: e.target.value };
                        setForm({ ...form, simulations: next });
                      }}
                      className="sm:col-span-5 rounded border border-slate-300 px-2.5 py-1.5 text-xs"
                    />
                    <label className="sm:col-span-2 flex items-center gap-1 text-[11px]">
                      <input
                        type="checkbox"
                        checked={s.is_enabled}
                        onChange={(e) => {
                          const next = [...form.simulations];
                          next[idx] = { ...s, is_enabled: e.target.checked };
                          setForm({ ...form, simulations: next });
                        }}
                      />
                      Enabled
                    </label>
                    <button
                      type="button"
                      onClick={() => setForm({ ...form, simulations: form.simulations.filter((_, i) => i !== idx) })}
                      className="sm:col-span-1 text-rose-600 hover:bg-rose-50 rounded p-1 flex justify-center items-center"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>

              {error && <p className="rounded-lg bg-rose-50 px-3 py-2 text-xs text-rose-700">{error}</p>}

              <div className="flex justify-end gap-2.5 border-t border-slate-200 pt-4">
                <button type="button" onClick={() => setModalOpen(false)} className="rounded-lg border border-slate-300 px-4 py-2 text-xs font-semibold text-slate-700">
                  Cancel
                </button>
                <button type="submit" disabled={saving} className="rounded-lg bg-navy-900 px-5 py-2 text-xs font-bold text-white hover:bg-navy-800 disabled:opacity-50">
                  {saving ? "Saving..." : editingId ? "Save Changes" : "Create Project"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmationModal
        open={!!deleteTarget}
        title="Delete Project"
        message={`Delete "${deleteTarget?.title}" (${deleteTarget?.group_code}) permanently?`}
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
};
