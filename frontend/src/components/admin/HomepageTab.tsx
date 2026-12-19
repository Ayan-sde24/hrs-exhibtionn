import React, { useEffect, useState } from "react";
import { Save } from "lucide-react";
import { api } from "../../api/client";
import type { HomepageSection } from "../../types";
import { ImageUploader } from "../shared/ImageUploader";

export const HomepageTab: React.FC = () => {
  const [sections, setSections] = useState<HomepageSection[]>([]);
  const [selectedKey, setSelectedKey] = useState("hero");
  const [form, setForm] = useState<HomepageSection | null>(null);
  const [itemsJson, setItemsJson] = useState("[]");
  const [savedMsg, setSavedMsg] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    api.get<HomepageSection[]>("/api/admin/homepage").then((rows) => {
      setSections(rows);
      const first = rows.find((r) => r.section_key === "hero") || rows[0];
      if (first) {
        setSelectedKey(first.section_key);
        setForm(first);
        setItemsJson(JSON.stringify(first.items || [], null, 2));
      }
    });
  }, []);

  const choose = (s: HomepageSection) => {
    setSelectedKey(s.section_key);
    setForm(s);
    setItemsJson(JSON.stringify(s.items || [], null, 2));
    setSavedMsg("");
    setError("");
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form) return;
    setError("");
    setSavedMsg("");
    let parsedItems: any[] = [];
    try {
      parsedItems = JSON.parse(itemsJson);
      if (!Array.isArray(parsedItems)) throw new Error("Items must be a JSON array.");
    } catch (err: any) {
      setError(`Invalid JSON in section items: ${err.message}`);
      return;
    }

    const updated = await api.put<HomepageSection>(`/api/admin/homepage/${form.section_key}`, {
      title: form.title,
      subtitle: form.subtitle,
      body: form.body,
      image_url: form.image_url || null,
      cta_primary_text: form.cta_primary_text,
      cta_primary_link: form.cta_primary_link,
      cta_secondary_text: form.cta_secondary_text,
      cta_secondary_link: form.cta_secondary_link,
      items: parsedItems,
      extra: form.extra || {},
      is_published: form.is_published,
      display_order: form.display_order,
    });
    setSections((prev) => prev.map((s) => (s.section_key === updated.section_key ? updated : s)));
    setForm(updated);
    setSavedMsg("Section saved successfully.");
  };

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      <div className="lg:col-span-4 space-y-1.5">
        {sections.map((s) => (
          <button
            key={s.section_key}
            type="button"
            onClick={() => choose(s)}
            className={`w-full rounded-xl border px-4 py-3 text-left transition-colors ${
              selectedKey === s.section_key
                ? "border-accent-blue bg-sky-50 text-navy-900"
                : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
            }`}
          >
            <p className="text-xs font-bold uppercase tracking-wider text-accent-blue">
              {s.section_key.replace(/_/g, " ")}
            </p>
            <p className="truncate text-sm font-semibold">{s.title}</p>
          </button>
        ))}
      </div>

      {form && (
        <form onSubmit={handleSave} className="lg:col-span-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4 text-sm">
          <h3 className="font-display text-lg font-bold text-navy-900 capitalize">
            Edit Section: {form.section_key.replace(/_/g, " ")}
          </h3>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">Heading / Title</label>
            <input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className="w-full rounded-lg border border-slate-300 px-3 py-2" />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">Subtitle</label>
            <textarea rows={2} value={form.subtitle} onChange={(e) => setForm({ ...form, subtitle: e.target.value })} className="w-full rounded-lg border border-slate-300 px-3 py-2" />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">Body Text</label>
            <textarea rows={4} value={form.body} onChange={(e) => setForm({ ...form, body: e.target.value })} className="w-full rounded-lg border border-slate-300 px-3 py-2" />
          </div>

          <ImageUploader label="Section Image (optional)" folder="homepage" value={form.image_url} onChange={(url) => setForm({ ...form, image_url: url })} />

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Primary CTA Label</label>
              <input value={form.cta_primary_text} onChange={(e) => setForm({ ...form, cta_primary_text: e.target.value })} className="w-full rounded-lg border border-slate-300 px-3 py-2" />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Primary CTA Link</label>
              <input value={form.cta_primary_link} onChange={(e) => setForm({ ...form, cta_primary_link: e.target.value })} className="w-full rounded-lg border border-slate-300 px-3 py-2 font-mono text-xs" />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Section Cards / Items (JSON Array)
            </label>
            <textarea rows={7} value={itemsJson} onChange={(e) => setItemsJson(e.target.value)} className="w-full rounded-lg border border-slate-300 px-3 py-2 font-mono text-xs" />
          </div>

          {error && <p className="rounded-lg bg-rose-50 px-3 py-2 text-xs text-rose-700">{error}</p>}
          {savedMsg && <p className="rounded-lg bg-emerald-50 px-3 py-2 text-xs text-emerald-700">{savedMsg}</p>}

          <button type="submit" className="inline-flex items-center gap-1.5 rounded-xl bg-navy-900 px-5 py-2.5 text-sm font-bold text-white hover:bg-navy-800">
            <Save className="h-4 w-4" />
            Save Section
          </button>
        </form>
      )}
    </div>
  );
};
