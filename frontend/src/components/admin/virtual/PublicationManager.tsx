import React, { useEffect, useState } from "react";
import { ExternalLink, Eye, EyeOff } from "lucide-react";
import { api } from "../../../api/client";
import type { PanoramaItem, RoomInfo } from "../../../types/virtual";

export const PublicationManager: React.FC = () => {
  const [room, setRoom] = useState<RoomInfo | null>(null);
  const [sections, setSections] = useState<any[]>([]);
  const [panos, setPanos] = useState<PanoramaItem[]>([]);

  const load = async () => {
    const [r, s, p] = await Promise.all([
      api.get<any>("/api/admin/virtual/room"),
      api.get<any[]>("/api/admin/virtual/sections"),
      api.get<PanoramaItem[]>("/api/admin/virtual/panoramas"),
    ]);
    setRoom(r.room);
    setSections(s);
    setPanos(p);
  };

  useEffect(() => {
    load();
  }, []);

  const toggleRoom = async () => {
    if (!room) return;
    await api.put("/api/admin/virtual/room", {
      ...room,
      is_published: !room.is_published,
      is_draft: room.is_published,
    });
    await load();
  };

  const toggleSection = async (s: any) => {
    await api.put(`/api/admin/virtual/sections/${s.id}`, {
      title: s.title,
      subtitle: s.subtitle,
      description: s.description,
      cover_image: s.cover_image || null,
      display_order: s.display_order,
      is_published: !s.is_published,
      is_draft: s.is_published,
    });
    await load();
  };

  return (
    <div className="space-y-6">
      {room && (
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-accent-blue">Primary Virtual Room</p>
            <h3 className="font-display text-lg font-bold text-navy-900">{room.name}</h3>
          </div>
          <div className="flex items-center gap-2">
            <a href="/cs-department/virtual-tour" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-semibold">
              Preview <ExternalLink className="h-3.5 w-3.5" />
            </a>
            <button
              type="button"
              onClick={toggleRoom}
              className={`inline-flex items-center gap-1.5 rounded-lg px-4 py-1.5 text-xs font-bold ${
                room.is_published ? "bg-emerald-100 text-emerald-800" : "bg-amber-100 text-amber-800"
              }`}
            >
              {room.is_published ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
              {room.is_published ? "Published" : "Draft / Hidden"}
            </button>
          </div>
        </div>
      )}

      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <h3 className="mb-3 font-display text-base font-bold text-navy-900">Class Sections Visibility</h3>
        <div className="grid gap-2.5 sm:grid-cols-2">
          {sections.map((s) => (
            <div key={s.id} className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs">
              <div>
                <p className="font-bold text-navy-900">{s.class_name} — Section {s.section_number}</p>
                <a href={`/cs-department/${s.class_slug}/${s.slug}`} target="_blank" rel="noopener noreferrer" className="text-[11px] text-accent-blue hover:underline">
                  /cs-department/{s.class_slug}/{s.slug}
                </a>
              </div>
              <button
                type="button"
                onClick={() => toggleSection(s)}
                className={`rounded-full px-3 py-1 text-[11px] font-bold ${
                  s.is_published && !s.is_draft ? "bg-emerald-100 text-emerald-800" : "bg-amber-100 text-amber-800"
                }`}
              >
                {s.is_published && !s.is_draft ? "Published" : "Draft"}
              </button>
            </div>
          ))}
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <h3 className="mb-3 font-display text-base font-bold text-navy-900">Panorama Readiness</h3>
        <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
          {panos.map((p) => (
            <div key={p.id} className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs flex items-center justify-between">
              <span className="font-semibold text-navy-900">{p.title}</span>
              <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${p.image_url ? "bg-emerald-100 text-emerald-800" : "bg-amber-100 text-amber-800"}`}>
                {p.image_url ? "360° Live" : "Awaiting 360°"}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
