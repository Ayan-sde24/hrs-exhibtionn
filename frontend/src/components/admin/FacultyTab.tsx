import React, { useEffect, useState } from "react";
import { Edit2, Plus, Trash2 } from "lucide-react";
import { api, resolveMediaUrl } from "../../api/client";
import type { FacultyMember } from "../../types";
import { ConfirmationModal } from "../shared/ConfirmationModal";
import { ImageUploader } from "../shared/ImageUploader";

const emptyFaculty = {
  name: "",
  photo_url: "",
  designation: "",
  department: "",
  subject: "",
  qualification: "",
  biography: "",
  experience: "",
  is_published: true,
  display_order: 0,
};

export const FacultyTab: React.FC<{ onMutated: () => void }> = ({ onMutated }) => {
  const [list, setList] = useState<FacultyMember[]>([]);
  const [form, setForm] = useState(emptyFaculty);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<FacultyMember | null>(null);

  const load = async () => {
    setList(await api.get<FacultyMember[]>("/api/admin/faculty"));
  };

  useEffect(() => {
    load();
  }, []);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) return;
    if (editingId) {
      await api.put(`/api/admin/faculty/${editingId}`, form);
    } else {
      await api.post("/api/admin/faculty", form);
    }
    setForm(emptyFaculty);
    setEditingId(null);
    await load();
    onMutated();
  };

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      <div className="lg:col-span-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <h3 className="font-display text-base font-bold text-navy-900 mb-4">
          {editingId ? "Edit Faculty Profile" : "Add Faculty Member"}
        </h3>
        <form onSubmit={submit} className="space-y-3 text-sm">
          <input required placeholder="Full Name *" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="w-full rounded-lg border border-slate-300 px-3 py-2" />
          <input placeholder="Designation" value={form.designation} onChange={(e) => setForm({ ...form, designation: e.target.value })} className="w-full rounded-lg border border-slate-300 px-3 py-2" />
          <input placeholder="Department (e.g. Computer Science)" value={form.department} onChange={(e) => setForm({ ...form, department: e.target.value })} className="w-full rounded-lg border border-slate-300 px-3 py-2" />
          <input placeholder="Subject" value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} className="w-full rounded-lg border border-slate-300 px-3 py-2" />
          <input placeholder="Qualification" value={form.qualification} onChange={(e) => setForm({ ...form, qualification: e.target.value })} className="w-full rounded-lg border border-slate-300 px-3 py-2" />
          <input placeholder="Experience (optional)" value={form.experience} onChange={(e) => setForm({ ...form, experience: e.target.value })} className="w-full rounded-lg border border-slate-300 px-3 py-2" />
          <textarea rows={3} placeholder="Short Biography" value={form.biography} onChange={(e) => setForm({ ...form, biography: e.target.value })} className="w-full rounded-lg border border-slate-300 px-3 py-2" />
          <ImageUploader label="Faculty Photograph" folder="faculty" value={form.photo_url} onChange={(url) => setForm({ ...form, photo_url: url })} />
          <label className="flex items-center gap-2 text-xs font-semibold text-slate-700">
            <input type="checkbox" checked={form.is_published} onChange={(e) => setForm({ ...form, is_published: e.target.checked })} />
            Visible on About Us page
          </label>
          <div className="flex gap-2 pt-2">
            <button type="submit" className="inline-flex items-center gap-1.5 rounded-lg bg-navy-900 px-4 py-2 text-xs font-bold text-white">
              <Plus className="h-3.5 w-3.5" />
              {editingId ? "Update Profile" : "Add Faculty"}
            </button>
            {editingId && (
              <button type="button" onClick={() => { setEditingId(null); setForm(emptyFaculty); }} className="rounded-lg border border-slate-300 px-4 py-2 text-xs font-semibold">
                Cancel
              </button>
            )}
          </div>
        </form>
      </div>

      <div className="lg:col-span-7 space-y-3">
        {list.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-10 text-center text-sm text-slate-500">
            No faculty members added yet. Add verified teachers using the form.
          </div>
        ) : (
          list.map((m) => (
            <div key={m.id} className="flex items-center gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
              {m.photo_url ? (
                <img src={resolveMediaUrl(m.photo_url)} alt={m.name} className="h-14 w-14 rounded-xl object-cover" />
              ) : (
                <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-slate-100 text-xs font-bold text-slate-500">
                  {m.name.slice(0, 2).toUpperCase()}
                </div>
              )}
              <div className="min-w-0 flex-1">
                <p className="font-display text-sm font-bold text-navy-900">{m.name}</p>
                <p className="text-xs text-accent-blue">{m.designation} {m.subject ? `• ${m.subject}` : ""}</p>
                {m.qualification && <p className="text-[11px] text-slate-500">{m.qualification}</p>}
              </div>
              <div className="flex gap-1">
                <button
                  type="button"
                  onClick={() => {
                    setEditingId(m.id);
                    setForm({
                      name: m.name,
                      photo_url: m.photo_url || "",
                      designation: m.designation,
                      department: m.department || "",
                      subject: m.subject,
                      qualification: m.qualification,
                      biography: m.biography,
                      experience: m.experience,
                      is_published: m.is_published,
                      display_order: m.display_order,
                    });
                  }}
                  className="rounded-lg p-2 text-accent-blue hover:bg-sky-50"
                >
                  <Edit2 className="h-4 w-4" />
                </button>
                <button type="button" onClick={() => setDeleteTarget(m)} className="rounded-lg p-2 text-rose-600 hover:bg-rose-50">
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      <ConfirmationModal
        open={!!deleteTarget}
        title="Delete Faculty Member"
        message={`Remove "${deleteTarget?.name}" from faculty profiles?`}
        onConfirm={async () => {
          if (!deleteTarget) return;
          await api.delete(`/api/admin/faculty/${deleteTarget.id}`);
          setDeleteTarget(null);
          await load();
          onMutated();
        }}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
};
