import React, { useEffect, useState } from "react";
import { Save } from "lucide-react";
import { api } from "../../api/client";
import type { ImageSlotData } from "../shared/ImageSlotFrame";
import { ImageUploader } from "../shared/ImageUploader";

export const ImageSlotsTab: React.FC = () => {
  const [slots, setSlots] = useState<ImageSlotData[]>([]);
  const [scope, setScope] = useState<"homepage" | "about">("homepage");
  const [selectedKey, setSelectedKey] = useState<string>("");
  const [form, setForm] = useState<ImageSlotData | null>(null);
  const [msg, setMsg] = useState("");

  const load = async (targetScope = scope) => {
    const rows = await api.get<ImageSlotData[]>(`/api/admin/image-slots?page_scope=${targetScope}`);
    setSlots(rows);
    const next = rows.find((r) => r.slot_key === selectedKey) || rows[0] || null;
    if (next) {
      setSelectedKey(next.slot_key);
      setForm(next);
    }
  };

  useEffect(() => {
    load(scope);
  }, [scope]);

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form) return;
    await api.put(`/api/admin/image-slots/${form.slot_key}`, {
      desktop_url: form.desktop_url || null,
      mobile_url: form.mobile_url || null,
      caption: form.caption,
      alt_text: form.alt_text,
      focal_position: form.focal_position || "center",
      is_visible: form.is_visible,
    });
    setMsg(`Saved "${form.label}".`);
    await load(scope);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => { setScope("homepage"); setSelectedKey(""); }}
          className={`px-4 py-2 font-ui text-xs font-medium border ${scope === "homepage" ? "bg-slatebrand text-ivory-50 border-slatebrand" : "bg-white text-slatebrand border-ivory-300"}`}
        >
          Homepage Slots (11)
        </button>
        <button
          type="button"
          onClick={() => { setScope("about"); setSelectedKey(""); }}
          className={`px-4 py-2 font-ui text-xs font-medium border ${scope === "about" ? "bg-slatebrand text-ivory-50 border-slatebrand" : "bg-white text-slatebrand border-ivory-300"}`}
        >
          About Us Slots (6)
        </button>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="lg:col-span-5 space-y-1.5 max-h-[600px] overflow-y-auto pr-1">
          {slots.map((s) => (
            <button
              key={s.slot_key}
              type="button"
              onClick={() => { setSelectedKey(s.slot_key); setForm(s); setMsg(""); }}
              className={`w-full border px-4 py-3 text-left transition-colors ${selectedKey === s.slot_key ? "border-terracotta bg-white" : "border-ivory-300 bg-ivory-50 hover:bg-white"}`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-ui text-xs font-semibold text-slatebrand">{s.label}</span>
                <span className={`font-mono text-[9px] uppercase px-1.5 py-0.5 ${s.desktop_url ? "bg-sage-light text-sage-dark" : "bg-ivory-200 text-charcoal/60"}`}>
                  {s.desktop_url ? "Set" : "Empty"}
                </span>
              </div>
              <p className="mt-0.5 font-mono text-[10px] text-charcoal/55">{s.aspect_ratio} · {s.slot_key}</p>
            </button>
          ))}
        </div>

        {form && (
          <form onSubmit={save} className="lg:col-span-7 border border-ivory-300 bg-white p-6 space-y-4 text-sm h-fit">
            <div>
              <p className="kicker text-terracotta">{form.page_scope} · Aspect {form.aspect_ratio}</p>
              <h3 className="mt-1 font-serif text-2xl text-slatebrand">{form.label}</h3>
              <p className="text-xs text-charcoal/65">{form.description}</p>
            </div>

            <ImageUploader label="Desktop Photograph" folder="slots" value={form.desktop_url} onChange={(url) => setForm({ ...form, desktop_url: url })} />
            <ImageUploader label="Mobile Photograph (Optional Override)" folder="slots" value={form.mobile_url} onChange={(url) => setForm({ ...form, mobile_url: url })} />

            <div className="grid gap-3 sm:grid-cols-2 text-xs">
              <label className="block font-semibold text-charcoal/80">
                Focal Position
                <select value={form.focal_position} onChange={(e) => setForm({ ...form, focal_position: e.target.value })} className="mt-1 w-full border border-ivory-300 bg-white px-2.5 py-2">
                  <option value="center">Center</option>
                  <option value="top">Top</option>
                  <option value="bottom">Bottom</option>
                  <option value="left">Left</option>
                  <option value="right">Right</option>
                </select>
              </label>
              <label className="flex items-end gap-2 pb-2 font-semibold text-charcoal/80">
                <input type="checkbox" checked={form.is_visible} onChange={(e) => setForm({ ...form, is_visible: e.target.checked })} />
                Visible on public page
              </label>
            </div>

            <input value={form.alt_text} onChange={(e) => setForm({ ...form, alt_text: e.target.value })} placeholder="Accessible alt text" className="w-full border border-ivory-300 px-3 py-2 text-xs" />
            <input value={form.caption} onChange={(e) => setForm({ ...form, caption: e.target.value })} placeholder="Optional caption" className="w-full border border-ivory-300 px-3 py-2 text-xs" />

            {msg && <p className="bg-sage-light px-3 py-2 text-xs text-sage-dark">{msg}</p>}

            <button type="submit" className="inline-flex items-center gap-2 bg-slatebrand px-5 py-2.5 font-ui text-xs font-medium text-ivory-50 hover:bg-terracotta">
              <Save className="h-4 w-4" /> Save Image Slot
            </button>
          </form>
        )}
      </div>
    </div>
  );
};
