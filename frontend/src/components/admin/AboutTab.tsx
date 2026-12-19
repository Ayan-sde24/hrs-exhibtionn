import React, { useEffect, useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { api } from "../../api/client";
import type { TimelineItem } from "../../types";

export const AboutTab: React.FC = () => {
  const [items, setItems] = useState<TimelineItem[]>([]);
  const [form, setForm] = useState({
    period_label: "",
    title: "",
    description: "",
    is_confirmed_fact: true,
    display_order: 10,
  });

  const load = async () => setItems(await api.get<TimelineItem[]>("/api/admin/timeline"));

  useEffect(() => {
    load();
  }, []);

  const add = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.period_label.trim() || !form.title.trim()) return;
    await api.post("/api/admin/timeline", { ...form, is_published: true });
    setForm({ period_label: "", title: "", description: "", is_confirmed_fact: true, display_order: items.length + 1 });
    await load();
  };

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      <form onSubmit={add} className="lg:col-span-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-3 text-sm h-fit">
        <h3 className="font-display text-base font-bold text-navy-900">Add Legacy Timeline Milestone</h3>
        <input required placeholder="Year / Period Label (e.g. 1982)" value={form.period_label} onChange={(e) => setForm({ ...form, period_label: e.target.value })} className="w-full rounded-lg border border-slate-300 px-3 py-2" />
        <input required placeholder="Milestone Title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className="w-full rounded-lg border border-slate-300 px-3 py-2" />
        <textarea rows={3} placeholder="Verified description..." value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="w-full rounded-lg border border-slate-300 px-3 py-2" />
        <input type="number" placeholder="Order" value={form.display_order} onChange={(e) => setForm({ ...form, display_order: Number(e.target.value) })} className="w-full rounded-lg border border-slate-300 px-3 py-2" />
        <label className="flex items-center gap-2 text-xs font-semibold text-slate-700">
          <input type="checkbox" checked={form.is_confirmed_fact} onChange={(e) => setForm({ ...form, is_confirmed_fact: e.target.checked })} />
          Confirmed institutional fact
        </label>
        <button type="submit" className="inline-flex items-center gap-1.5 rounded-lg bg-navy-900 px-4 py-2 text-xs font-bold text-white">
          <Plus className="h-3.5 w-3.5" /> Add Milestone
        </button>
      </form>

      <div className="lg:col-span-7 space-y-3">
        {items.map((item) => (
          <div key={item.id} className="flex items-start justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div>
              <span className="rounded-full bg-navy-900 px-2.5 py-0.5 text-xs font-bold text-sky-300">{item.period_label}</span>
              <h4 className="mt-2 font-display text-base font-bold text-navy-900">{item.title}</h4>
              <p className="mt-1 text-sm text-slate-600">{item.description}</p>
            </div>
            <button
              type="button"
              onClick={async () => {
                await api.delete(`/api/admin/timeline/${item.id}`);
                await load();
              }}
              className="rounded-lg p-2 text-rose-600 hover:bg-rose-50"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};
