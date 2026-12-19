import React, { useEffect, useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { api } from "../../api/client";
import type { ClassSummary, GroupDetail } from "../../types";
import { ConfirmationModal } from "../shared/ConfirmationModal";
import { ImageUploader } from "../shared/ImageUploader";

export const ClassesTab: React.FC<{ onMutated: () => void }> = ({ onMutated }) => {
  const [classes, setClasses] = useState<ClassSummary[]>([]);
  const [groups, setGroups] = useState<GroupDetail[]>([]);
  const [newClass, setNewClass] = useState({ name: "", short_label: "", description: "", representative_image: "" });
  const [newGroup, setNewGroup] = useState({ class_id: 0, code: "", name: "", description: "" });
  const [deleteClass, setDeleteClass] = useState<ClassSummary | null>(null);
  const [deleteGroup, setDeleteGroup] = useState<GroupDetail | null>(null);

  const load = async () => {
    const [c, g] = await Promise.all([
      api.get<ClassSummary[]>("/api/admin/classes"),
      api.get<GroupDetail[]>("/api/admin/groups"),
    ]);
    setClasses(c);
    setGroups(g);
    if (c.length && !newGroup.class_id) setNewGroup((prev) => ({ ...prev, class_id: c[0].id }));
  };

  useEffect(() => {
    load();
  }, []);

  const addClass = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newClass.name.trim()) return;
    await api.post("/api/admin/classes", { ...newClass, is_published: true });
    setNewClass({ name: "", short_label: "", description: "", representative_image: "" });
    await load();
    onMutated();
  };

  const addGroup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newGroup.code.trim() || !newGroup.name.trim() || !newGroup.class_id) return;
    await api.post("/api/admin/groups", { ...newGroup, is_published: true });
    setNewGroup((prev) => ({ ...prev, code: "", name: "", description: "" }));
    await load();
    onMutated();
  };

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      {/* Classes */}
      <div className="space-y-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <h3 className="font-display text-base font-bold text-navy-900 mb-3">Add Participating Class</h3>
          <form onSubmit={addClass} className="space-y-3 text-sm">
            <input required placeholder="Class Name (e.g. Class 10A)" value={newClass.name} onChange={(e) => setNewClass({ ...newClass, name: e.target.value })} className="w-full rounded-lg border border-slate-300 px-3 py-2" />
            <input placeholder="Short Label (e.g. 10A)" value={newClass.short_label} onChange={(e) => setNewClass({ ...newClass, short_label: e.target.value })} className="w-full rounded-lg border border-slate-300 px-3 py-2" />
            <textarea rows={2} placeholder="Description" value={newClass.description} onChange={(e) => setNewClass({ ...newClass, description: e.target.value })} className="w-full rounded-lg border border-slate-300 px-3 py-2" />
            <ImageUploader label="Representative Class Photo (optional)" folder="classes" value={newClass.representative_image} onChange={(url) => setNewClass({ ...newClass, representative_image: url })} />
            <button type="submit" className="inline-flex items-center gap-1.5 rounded-lg bg-navy-900 px-4 py-2 text-xs font-bold text-white">
              <Plus className="h-3.5 w-3.5" /> Add Class
            </button>
          </form>
        </div>

        <div className="space-y-2">
          {classes.map((c) => (
            <div key={c.id} className="flex items-center justify-between rounded-xl border border-slate-200 bg-white p-4">
              <div>
                <p className="font-display text-sm font-bold text-navy-900">{c.name}</p>
                <p className="text-xs text-slate-500">/{c.slug} • {c.group_count} groups • {c.project_count} projects</p>
              </div>
              <button type="button" onClick={() => setDeleteClass(c)} className="rounded-lg p-2 text-rose-600 hover:bg-rose-50">
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Groups */}
      <div className="space-y-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <h3 className="font-display text-base font-bold text-navy-900 mb-3">Add Student Group</h3>
          <form onSubmit={addGroup} className="space-y-3 text-sm">
            <select value={newGroup.class_id} onChange={(e) => setNewGroup({ ...newGroup, class_id: Number(e.target.value) })} className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2">
              {classes.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
            <input required placeholder="Group Code (e.g. 10A-1)" value={newGroup.code} onChange={(e) => setNewGroup({ ...newGroup, code: e.target.value })} className="w-full rounded-lg border border-slate-300 px-3 py-2" />
            <input required placeholder="Group Name (e.g. Group 10A-1)" value={newGroup.name} onChange={(e) => setNewGroup({ ...newGroup, name: e.target.value })} className="w-full rounded-lg border border-slate-300 px-3 py-2" />
            <input placeholder="Short Description" value={newGroup.description} onChange={(e) => setNewGroup({ ...newGroup, description: e.target.value })} className="w-full rounded-lg border border-slate-300 px-3 py-2" />
            <button type="submit" className="inline-flex items-center gap-1.5 rounded-lg bg-navy-900 px-4 py-2 text-xs font-bold text-white">
              <Plus className="h-3.5 w-3.5" /> Add Group
            </button>
          </form>
        </div>

        <div className="max-h-[420px] space-y-2 overflow-y-auto pr-1">
          {groups.map((g) => (
            <div key={g.id} className="flex items-center justify-between rounded-xl border border-slate-200 bg-white p-3.5">
              <div>
                <p className="text-sm font-bold text-navy-900">
                  <span className="font-mono text-accent-blue mr-1.5">{g.code}</span> {g.name}
                </p>
                <p className="text-xs text-slate-500">{g.description || "No description"}</p>
              </div>
              <button type="button" onClick={() => setDeleteGroup(g)} className="rounded-lg p-2 text-rose-600 hover:bg-rose-50">
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
      </div>

      <ConfirmationModal
        open={!!deleteClass}
        title="Delete Class"
        message={`Delete "${deleteClass?.name}" and all its groups/projects?`}
        onConfirm={async () => {
          if (!deleteClass) return;
          await api.delete(`/api/admin/classes/${deleteClass.id}`);
          setDeleteClass(null);
          await load();
          onMutated();
        }}
        onCancel={() => setDeleteClass(null)}
      />
      <ConfirmationModal
        open={!!deleteGroup}
        title="Delete Group"
        message={`Delete "${deleteGroup?.code} — ${deleteGroup?.name}"?`}
        onConfirm={async () => {
          if (!deleteGroup) return;
          await api.delete(`/api/admin/groups/${deleteGroup.id}`);
          setDeleteGroup(null);
          await load();
          onMutated();
        }}
        onCancel={() => setDeleteGroup(null)}
      />
    </div>
  );
};
