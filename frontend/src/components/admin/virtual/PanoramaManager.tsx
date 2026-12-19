import React, { useEffect, useRef, useState } from "react";
import { Loader2, Plus, Save, Trash2, UploadCloud } from "lucide-react";
import { api } from "../../../api/client";
import type { PanoramaHotspot, PanoramaItem, RoomZone } from "../../../types/virtual";
import { PanoramaViewer } from "../../virtual/PanoramaViewer";

export const PanoramaManager: React.FC = () => {
  const [panos, setPanos] = useState<PanoramaItem[]>([]);
  const [zones, setZones] = useState<RoomZone[]>([]);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [edit, setEdit] = useState<PanoramaItem | null>(null);
  const [uploading, setUploading] = useState(false);
  const [msg, setMsg] = useState("");
  const fileRef = useRef<HTMLInputElement | null>(null);

  const load = async () => {
    const [p, r] = await Promise.all([
      api.get<PanoramaItem[]>("/api/admin/virtual/panoramas"),
      api.get<any>("/api/admin/virtual/room"),
    ]);
    setPanos(p);
    setZones(r.zones || []);
    const chosen = selectedId ? p.find((x) => x.id === selectedId) : p[0];
    if (chosen) {
      setSelectedId(chosen.id);
      setEdit(chosen);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const upload360 = async (file?: File) => {
    if (!file || !edit) return;
    setUploading(true);
    setMsg("");
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await api.post<{ image_url: string }>("/api/admin/virtual/upload-panorama", fd);
      setEdit({ ...edit, image_url: res.image_url });
      setMsg("360° equirectangular file uploaded — click Save Viewpoint to publish.");
    } finally {
      setUploading(false);
    }
  };

  const addViewpoint = async () => {
    const created = await api.post<PanoramaItem>("/api/admin/virtual/panoramas", {
      title: "New Viewpoint",
      description: "Describe what visitors see from this spot.",
      image_url: "",
      initial_pitch: 0,
      initial_yaw: 0,
      initial_hfov: 100,
      pos_x: 50,
      pos_y: 50,
      is_published: true,
    });
    setSelectedId(created.id);
    setEdit(created);
    await load();
  };

  const saveViewpoint = async () => {
    if (!edit) return;
    await api.put(`/api/admin/virtual/panoramas/${edit.id}`, {
      zone_id: edit.zone_id || null,
      section_id: edit.section_id || null,
      title: edit.title,
      description: edit.description,
      image_url: edit.image_url,
      initial_pitch: Number(edit.initial_pitch) || 0,
      initial_yaw: Number(edit.initial_yaw) || 0,
      initial_hfov: Number(edit.initial_hfov) || 100,
      pos_x: Number(edit.pos_x) || 50,
      pos_y: Number(edit.pos_y) || 50,
      display_order: edit.display_order,
      is_published: edit.is_published,
      hotspots: edit.hotspots.map((h, i) => ({
        hotspot_type: h.hotspot_type,
        pitch: Number(h.pitch) || 0,
        yaw: Number(h.yaw) || 0,
        label: h.label,
        description: h.description || "",
        target_panorama_id: h.target_panorama_id || null,
        target_url: h.target_url || null,
        display_order: i + 1,
      })),
    });
    setMsg("Panorama viewpoint saved.");
    await load();
  };

  const addHotspot = () => {
    if (!edit) return;
    const other = panos.find((p) => p.id !== edit.id);
    const nextHs: PanoramaHotspot = {
      hotspot_type: "scene",
      pitch: 0,
      yaw: 0,
      label: other ? `Go to ${other.title}` : "Info Hotspot",
      description: "",
      target_panorama_id: other?.id || null,
      target_url: "",
      display_order: edit.hotspots.length + 1,
    };
    setEdit({ ...edit, hotspots: [...edit.hotspots, nextHs] });
  };

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      <div className="lg:col-span-4 space-y-2">
        <button
          type="button"
          onClick={addViewpoint}
          className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-navy-900 px-4 py-2.5 text-xs font-bold text-white"
        >
          <Plus className="h-4 w-4" /> Add Viewpoint
        </button>
        {panos.map((p) => (
          <button
            key={p.id}
            type="button"
            onClick={() => {
              setSelectedId(p.id);
              setEdit(p);
              setMsg("");
            }}
            className={`w-full rounded-xl border px-4 py-3 text-left ${
              selectedId === p.id ? "border-indigo-500 bg-indigo-50" : "border-slate-200 bg-white hover:bg-slate-50"
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-sm font-bold text-navy-900">{p.title}</span>
              <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${p.image_url ? "bg-emerald-100 text-emerald-700" : "bg-amber-100 text-amber-700"}`}>
                {p.image_url ? "Uploaded" : "Pending"}
              </span>
            </div>
            <p className="text-xs text-slate-500">{p.hotspots.length} hotspot(s) • Map ({p.pos_x}%, {p.pos_y}%)</p>
          </button>
        ))}
      </div>

      {edit && (
        <div className="lg:col-span-8 space-y-5">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-4 text-xs">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-base font-bold text-navy-900">Edit 360° Viewpoint</h3>
              <button
                type="button"
                onClick={async () => {
                  await api.delete(`/api/admin/virtual/panoramas/${edit.id}`);
                  setSelectedId(null);
                  setEdit(null);
                  await load();
                }}
                className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-rose-600 hover:bg-rose-50 font-semibold"
              >
                <Trash2 className="h-3.5 w-3.5" /> Delete
              </button>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <input value={edit.title} onChange={(e) => setEdit({ ...edit, title: e.target.value })} placeholder="Viewpoint Title" className="rounded-lg border border-slate-300 px-3 py-2 text-sm" />
              <select
                value={edit.zone_id || ""}
                onChange={(e) => setEdit({ ...edit, zone_id: e.target.value ? Number(e.target.value) : null })}
                className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
              >
                <option value="">Link to Room Zone (optional)</option>
                {zones.map((z) => <option key={z.id} value={z.id}>{z.label}</option>)}
              </select>
            </div>

            <textarea rows={2} value={edit.description} onChange={(e) => setEdit({ ...edit, description: e.target.value })} placeholder="Description" className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />

            <div className="grid gap-3 sm:grid-cols-5">
              <label className="font-semibold text-slate-600">Pitch<input type="number" value={edit.initial_pitch} onChange={(e) => setEdit({ ...edit, initial_pitch: Number(e.target.value) })} className="mt-1 w-full rounded border border-slate-300 px-2 py-1" /></label>
              <label className="font-semibold text-slate-600">Yaw<input type="number" value={edit.initial_yaw} onChange={(e) => setEdit({ ...edit, initial_yaw: Number(e.target.value) })} className="mt-1 w-full rounded border border-slate-300 px-2 py-1" /></label>
              <label className="font-semibold text-slate-600">HFOV<input type="number" value={edit.initial_hfov} onChange={(e) => setEdit({ ...edit, initial_hfov: Number(e.target.value) })} className="mt-1 w-full rounded border border-slate-300 px-2 py-1" /></label>
              <label className="font-semibold text-slate-600">Map X%<input type="number" value={edit.pos_x} onChange={(e) => setEdit({ ...edit, pos_x: Number(e.target.value) })} className="mt-1 w-full rounded border border-slate-300 px-2 py-1" /></label>
              <label className="font-semibold text-slate-600">Map Y%<input type="number" value={edit.pos_y} onChange={(e) => setEdit({ ...edit, pos_y: Number(e.target.value) })} className="mt-1 w-full rounded border border-slate-300 px-2 py-1" /></label>
            </div>

            <div>
              <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={(e) => upload360(e.target.files?.[0])} />
              <button
                type="button"
                disabled={uploading}
                onClick={() => fileRef.current?.click()}
                className="inline-flex items-center gap-2 rounded-lg border border-dashed border-indigo-400 bg-indigo-50 px-4 py-2 text-xs font-bold text-indigo-800 hover:bg-indigo-100"
              >
                {uploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <UploadCloud className="h-4 w-4" />}
                {uploading ? "Uploading 360° file..." : edit.image_url ? "Replace Equirectangular 360° Photo" : "Upload Equirectangular 360° Photo (max 25 MB)"}
              </button>
              <p className="mt-1 text-[11px] text-slate-500">Use a genuine 2:1 equirectangular JPEG/PNG/WebP panorama captured by a 360° camera or stitching app.</p>
            </div>

            {/* Hotspots Editor */}
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-bold text-navy-900">Navigation / Info Hotspots</span>
                <button type="button" onClick={addHotspot} className="rounded bg-navy-900 px-2.5 py-1 text-[11px] font-bold text-white">+ Add Hotspot</button>
              </div>
              {edit.hotspots.map((h, i) => (
                <div key={i} className="grid gap-2 rounded-lg border border-slate-200 bg-white p-2 sm:grid-cols-12">
                  <select
                    value={h.hotspot_type}
                    onChange={(e) => {
                      const next = [...edit.hotspots];
                      next[i] = { ...h, hotspot_type: e.target.value };
                      setEdit({ ...edit, hotspots: next });
                    }}
                    className="sm:col-span-2 rounded border border-slate-300 bg-white px-1.5 py-1"
                  >
                    <option value="scene">Scene</option>
                    <option value="info">Info</option>
                  </select>
                  <input
                    value={h.label}
                    onChange={(e) => {
                      const next = [...edit.hotspots];
                      next[i] = { ...h, label: e.target.value };
                      setEdit({ ...edit, hotspots: next });
                    }}
                    placeholder="Label"
                    className="sm:col-span-3 rounded border border-slate-300 px-2 py-1"
                  />
                  <input
                    type="number"
                    value={h.pitch}
                    onChange={(e) => {
                      const next = [...edit.hotspots];
                      next[i] = { ...h, pitch: Number(e.target.value) };
                      setEdit({ ...edit, hotspots: next });
                    }}
                    placeholder="Pitch"
                    className="sm:col-span-1 rounded border border-slate-300 px-1 py-1"
                  />
                  <input
                    type="number"
                    value={h.yaw}
                    onChange={(e) => {
                      const next = [...edit.hotspots];
                      next[i] = { ...h, yaw: Number(e.target.value) };
                      setEdit({ ...edit, hotspots: next });
                    }}
                    placeholder="Yaw"
                    className="sm:col-span-1 rounded border border-slate-300 px-1 py-1"
                  />
                  {h.hotspot_type === "scene" ? (
                    <select
                      value={h.target_panorama_id || ""}
                      onChange={(e) => {
                        const next = [...edit.hotspots];
                        next[i] = { ...h, target_panorama_id: e.target.value ? Number(e.target.value) : null };
                        setEdit({ ...edit, hotspots: next });
                      }}
                      className="sm:col-span-4 rounded border border-slate-300 bg-white px-1.5 py-1"
                    >
                      <option value="">Target viewpoint...</option>
                      {panos.filter((p) => p.id !== edit.id).map((p) => <option key={p.id} value={p.id}>{p.title}</option>)}
                    </select>
                  ) : (
                    <input
                      value={h.target_url || ""}
                      onChange={(e) => {
                        const next = [...edit.hotspots];
                        next[i] = { ...h, target_url: e.target.value };
                        setEdit({ ...edit, hotspots: next });
                      }}
                      placeholder="/project/8a-1"
                      className="sm:col-span-4 rounded border border-slate-300 px-2 py-1 font-mono"
                    />
                  )}
                  <button type="button" onClick={() => setEdit({ ...edit, hotspots: edit.hotspots.filter((_, idx) => idx !== i) })} className="sm:col-span-1 text-rose-600 flex justify-center items-center">
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>

            {msg && <p className="rounded-lg bg-emerald-50 px-3 py-2 font-semibold text-emerald-700">{msg}</p>}

            <button type="button" onClick={saveViewpoint} className="inline-flex items-center gap-1.5 rounded-xl bg-navy-900 px-5 py-2 font-bold text-white">
              <Save className="h-4 w-4" /> Save Viewpoint
            </button>
          </div>

          <PanoramaViewer panorama={edit} allPanoramas={panos} onSelectPanorama={(id) => {
            const match = panos.find((p) => p.id === id);
            if (match) { setSelectedId(match.id); setEdit(match); }
          }} />
        </div>
      )}
    </div>
  );
};
