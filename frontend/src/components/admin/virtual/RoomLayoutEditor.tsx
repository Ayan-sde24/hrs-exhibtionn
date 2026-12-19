import React, { useEffect, useRef, useState } from "react";
import { ExternalLink, Plus, Save, Trash2 } from "lucide-react";
import { api, resolveMediaUrl } from "../../../api/client";
import type { RoomInfo, RoomLayoutElement, RoomZone } from "../../../types/virtual";
import { ImageUploader } from "../../shared/ImageUploader";

type DragState =
  | { kind: "zone" | "element"; id: number; mode: "move" | "resize"; startX: number; startY: number; origX: number; origY: number; origW: number; origH: number }
  | null;

export const RoomLayoutEditor: React.FC = () => {
  const [room, setRoom] = useState<RoomInfo | null>(null);
  const [zones, setZones] = useState<RoomZone[]>([]);
  const [elements, setElements] = useState<RoomLayoutElement[]>([]);
  const [selected, setSelected] = useState<{ kind: "zone" | "element"; id: number } | null>(null);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState("");
  const canvasRef = useRef<HTMLDivElement | null>(null);
  const dragRef = useRef<DragState>(null);

  const load = async () => {
    const res = await api.get<any>("/api/admin/virtual/room");
    setRoom(res.room);
    setZones(res.zones);
    setElements(res.elements);
  };

  useEffect(() => {
    load();
  }, []);

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      const drag = dragRef.current;
      const box = canvasRef.current?.getBoundingClientRect();
      if (!drag || !box) return;
      const dxPct = ((e.clientX - drag.startX) / box.width) * 100;
      const dyPct = ((e.clientY - drag.startY) / box.height) * 100;

      if (drag.kind === "zone") {
        setZones((prev) =>
          prev.map((z) => {
            if (z.id !== drag.id) return z;
            if (drag.mode === "move") {
              return {
                ...z,
                pos_x: Math.max(0, Math.min(96 - z.width, Number((drag.origX + dxPct).toFixed(1)))),
                pos_y: Math.max(0, Math.min(96 - z.height, Number((drag.origY + dyPct).toFixed(1)))),
              };
            }
            return {
              ...z,
              width: Math.max(8, Math.min(96 - z.pos_x, Number((drag.origW + dxPct).toFixed(1)))),
              height: Math.max(8, Math.min(96 - z.pos_y, Number((drag.origH + dyPct).toFixed(1)))),
            };
          })
        );
      } else {
        setElements((prev) =>
          prev.map((el) => {
            if (el.id !== drag.id) return el;
            if (drag.mode === "move") {
              return {
                ...el,
                pos_x: Math.max(0, Math.min(98 - el.width, Number((drag.origX + dxPct).toFixed(1)))),
                pos_y: Math.max(0, Math.min(98 - el.height, Number((drag.origY + dyPct).toFixed(1)))),
              };
            }
            return {
              ...el,
              width: Math.max(4, Math.min(98 - el.pos_x, Number((drag.origW + dxPct).toFixed(1)))),
              height: Math.max(3, Math.min(98 - el.pos_y, Number((drag.origH + dyPct).toFixed(1)))),
            };
          })
        );
      }
    };
    const onUp = () => {
      dragRef.current = null;
    };
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
    };
  }, []);

  const addElement = (element_type: string, label: string, color: string, w = 14, h = 5.5) => {
    const tempId = -Date.now();
    setElements((prev) => [
      ...prev,
      {
        id: tempId,
        room_id: room?.id || 1,
        element_type,
        label,
        pos_x: 40,
        pos_y: 45,
        width: w,
        height: h,
        rotation: 0,
        color,
        meta: {},
        display_order: prev.length + 1,
      },
    ]);
    setSelected({ kind: "element", id: tempId });
  };

  const addZone = () => {
    const tempId = -Date.now();
    setZones((prev) => [
      ...prev,
      {
        id: tempId,
        room_id: room?.id || 1,
        class_id: null,
        class_name: "Custom Zone",
        label: "New Class Zone",
        description: "",
        color: "#0EA5E9",
        pos_x: 35,
        pos_y: 35,
        width: 24,
        height: 20,
        display_order: prev.length + 1,
        is_published: true,
        sections: [],
      },
    ]);
    setSelected({ kind: "zone", id: tempId });
  };

  const saveAll = async () => {
    if (!room) return;
    setSaving(true);
    setMsg("");
    try {
      await api.put("/api/admin/virtual/room", {
        name: room.name,
        description: room.description,
        cover_image: room.cover_image || null,
        floor_plan_image: room.floor_plan_image || null,
        width_ratio: room.width_ratio,
        height_ratio: room.height_ratio,
        is_published: room.is_published,
        is_draft: room.is_draft,
      });
      const updated = await api.put<any>("/api/admin/virtual/layout", {
        zones: zones.map((z) => ({
          id: z.id > 0 ? z.id : null,
          class_id: z.class_id,
          label: z.label,
          description: z.description,
          color: z.color,
          pos_x: z.pos_x,
          pos_y: z.pos_y,
          width: z.width,
          height: z.height,
          display_order: z.display_order,
          is_published: z.is_published,
        })),
        elements: elements.map((e) => ({
          id: e.id > 0 ? e.id : null,
          zone_id: e.zone_id && e.zone_id > 0 ? e.zone_id : null,
          section_id: e.section_id || null,
          element_type: e.element_type,
          label: e.label,
          pos_x: e.pos_x,
          pos_y: e.pos_y,
          width: e.width,
          height: e.height,
          rotation: e.rotation,
          color: e.color,
          meta: e.meta || {},
          display_order: e.display_order,
        })),
      });
      setRoom(updated.room);
      setZones(updated.zones);
      setElements(updated.elements);
      setMsg("Room layout saved successfully.");
    } finally {
      setSaving(false);
    }
  };

  if (!room) return <p className="text-sm text-slate-500">Loading room layout...</p>;

  const selZone = selected?.kind === "zone" ? zones.find((z) => z.id === selected.id) : null;
  const selEl = selected?.kind === "element" ? elements.find((e) => e.id === selected.id) : null;

  return (
    <div className="space-y-5">
      <div className="grid gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:grid-cols-2">
        <ImageUploader
          label="Room Cover Photograph (Department Landing)"
          folder="room"
          value={room.cover_image}
          onChange={(url) => setRoom({ ...room, cover_image: url })}
        />
        <ImageUploader
          label="Floor-Plan Background Image (Optional)"
          folder="room"
          value={room.floor_plan_image}
          onChange={(url) => setRoom({ ...room, floor_plan_image: url })}
        />
      </div>

      {/* Toolbar */}
      <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-slate-200 bg-white p-3 shadow-sm text-xs">
        <button type="button" onClick={addZone} className="inline-flex items-center gap-1 rounded-lg bg-sky-100 px-3 py-1.5 font-bold text-accent-blue hover:bg-sky-200">
          <Plus className="h-3.5 w-3.5" /> Class Zone
        </button>
        <button type="button" onClick={() => addElement("table", "Table Row", "#0E7490", 14, 5.5)} className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-3 py-1.5 font-bold text-slate-800 hover:bg-slate-200">
          <Plus className="h-3.5 w-3.5" /> Display Table
        </button>
        <button type="button" onClick={() => addElement("board", "Display Board", "#38BDF8", 22, 3.2)} className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-3 py-1.5 font-bold text-slate-800 hover:bg-slate-200">
          <Plus className="h-3.5 w-3.5" /> Display Board
        </button>
        <button type="button" onClick={() => addElement("marker", "Section Marker", "#F59E0B", 10, 4.5)} className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-3 py-1.5 font-bold text-slate-800 hover:bg-slate-200">
          <Plus className="h-3.5 w-3.5" /> Marker
        </button>

        <div className="ml-auto flex items-center gap-2">
          <a
            href="/cs-department/virtual-tour"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 rounded-lg border border-slate-300 px-3 py-1.5 font-semibold text-slate-700 hover:bg-slate-50"
          >
            Preview Map <ExternalLink className="h-3.5 w-3.5" />
          </a>
          <button
            type="button"
            disabled={saving}
            onClick={saveAll}
            className="inline-flex items-center gap-1.5 rounded-lg bg-navy-900 px-4 py-1.5 font-bold text-white hover:bg-navy-800 disabled:opacity-50"
          >
            <Save className="h-3.5 w-3.5" />
            {saving ? "Saving..." : "Save Layout"}
          </button>
        </div>
      </div>

      {msg && <p className="rounded-lg bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-700">{msg}</p>}

      <div className="grid gap-5 lg:grid-cols-12">
        {/* Drag-and-Drop Canvas */}
        <div className="lg:col-span-9 overflow-hidden rounded-2xl border border-slate-700 bg-navy-950 p-3">
          <div
            ref={canvasRef}
            className="relative w-full select-none rounded-xl border-2 border-slate-600 bg-slate-900"
            style={{ aspectRatio: `${room.width_ratio || 16} / ${room.height_ratio || 10}` }}
          >
            {room.floor_plan_image ? (
              <img src={resolveMediaUrl(room.floor_plan_image)} alt="Floor plan" className="absolute inset-0 h-full w-full object-cover opacity-35 rounded-xl pointer-events-none" />
            ) : (
              <div className="bg-tech-grid absolute inset-0 opacity-40 rounded-xl pointer-events-none" />
            )}

            {zones.map((z) => {
              const isSel = selected?.kind === "zone" && selected.id === z.id;
              return (
                <div
                  key={z.id}
                  onPointerDown={(e) => {
                    e.stopPropagation();
                    setSelected({ kind: "zone", id: z.id });
                    dragRef.current = { kind: "zone", id: z.id, mode: "move", startX: e.clientX, startY: e.clientY, origX: z.pos_x, origY: z.pos_y, origW: z.width, origH: z.height };
                  }}
                  style={{ left: `${z.pos_x}%`, top: `${z.pos_y}%`, width: `${z.width}%`, height: `${z.height}%`, borderColor: z.color, backgroundColor: `${z.color}28` }}
                  className={`absolute cursor-move rounded-lg border-2 p-1.5 ${isSel ? "ring-2 ring-white z-20" : "z-10"}`}
                >
                  <span style={{ backgroundColor: z.color }} className="inline-block rounded px-1.5 py-0.5 text-[10px] font-bold text-navy-950 truncate max-w-full">
                    {z.label}
                  </span>
                  <div
                    onPointerDown={(e) => {
                      e.stopPropagation();
                      setSelected({ kind: "zone", id: z.id });
                      dragRef.current = { kind: "zone", id: z.id, mode: "resize", startX: e.clientX, startY: e.clientY, origX: z.pos_x, origY: z.pos_y, origW: z.width, origH: z.height };
                    }}
                    title="Drag to resize"
                    className="absolute bottom-0 right-0 h-3.5 w-3.5 cursor-nwse-resize rounded-tl bg-white/80"
                  />
                </div>
              );
            })}

            {elements.map((el) => {
              const isSel = selected?.kind === "element" && selected.id === el.id;
              return (
                <div
                  key={el.id}
                  onPointerDown={(e) => {
                    e.stopPropagation();
                    setSelected({ kind: "element", id: el.id });
                    dragRef.current = { kind: "element", id: el.id, mode: "move", startX: e.clientX, startY: e.clientY, origX: el.pos_x, origY: el.pos_y, origW: el.width, origH: el.height };
                  }}
                  style={{ left: `${el.pos_x}%`, top: `${el.pos_y}%`, width: `${el.width}%`, height: `${el.height}%`, backgroundColor: el.element_type === "aisle" ? "rgba(15,23,42,0.8)" : el.color }}
                  className={`absolute cursor-move flex items-center justify-center rounded border px-1 text-[9px] font-bold text-white z-30 ${isSel ? "border-white ring-2 ring-sky-300" : "border-white/30"}`}
                >
                  <span className="truncate">{el.label}</span>
                  <div
                    onPointerDown={(e) => {
                      e.stopPropagation();
                      setSelected({ kind: "element", id: el.id });
                      dragRef.current = { kind: "element", id: el.id, mode: "resize", startX: e.clientX, startY: e.clientY, origX: el.pos_x, origY: el.pos_y, origW: el.width, origH: el.height };
                    }}
                    className="absolute bottom-0 right-0 h-2.5 w-2.5 cursor-nwse-resize bg-white/80"
                  />
                </div>
              );
            })}
          </div>
          <p className="mt-2 text-[11px] text-slate-400">
            Drag zones or elements to reposition. Drag the bottom-right white handle to resize. Remember to click Save Layout.
          </p>
        </div>

        {/* Selected Element Inspector */}
        <div className="lg:col-span-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm text-xs space-y-3 h-fit">
          <h4 className="font-display text-sm font-bold text-navy-900">Inspector</h4>
          {selZone ? (
            <>
              <label className="block font-semibold text-slate-700">
                Zone Label
                <input
                  value={selZone.label}
                  onChange={(e) => setZones((prev) => prev.map((z) => (z.id === selZone.id ? { ...z, label: e.target.value } : z)))}
                  className="mt-1 w-full rounded border border-slate-300 px-2 py-1.5"
                />
              </label>
              <label className="block font-semibold text-slate-700">
                Color
                <input
                  type="color"
                  value={selZone.color}
                  onChange={(e) => setZones((prev) => prev.map((z) => (z.id === selZone.id ? { ...z, color: e.target.value } : z)))}
                  className="mt-1 h-8 w-full rounded border border-slate-300"
                />
              </label>
              <label className="block font-semibold text-slate-700">
                Description
                <textarea
                  rows={2}
                  value={selZone.description}
                  onChange={(e) => setZones((prev) => prev.map((z) => (z.id === selZone.id ? { ...z, description: e.target.value } : z)))}
                  className="mt-1 w-full rounded border border-slate-300 px-2 py-1.5"
                />
              </label>
              <button
                type="button"
                onClick={() => { setZones((prev) => prev.filter((z) => z.id !== selZone.id)); setSelected(null); }}
                className="inline-flex items-center gap-1 rounded bg-rose-50 px-2.5 py-1.5 font-semibold text-rose-600"
              >
                <Trash2 className="h-3.5 w-3.5" /> Remove Zone
              </button>
            </>
          ) : selEl ? (
            <>
              <label className="block font-semibold text-slate-700">
                Label
                <input
                  value={selEl.label}
                  onChange={(e) => setElements((prev) => prev.map((el) => (el.id === selEl.id ? { ...el, label: e.target.value } : el)))}
                  className="mt-1 w-full rounded border border-slate-300 px-2 py-1.5"
                />
              </label>
              <label className="block font-semibold text-slate-700">
                Color
                <input
                  type="color"
                  value={selEl.color}
                  onChange={(e) => setElements((prev) => prev.map((el) => (el.id === selEl.id ? { ...el, color: e.target.value } : el)))}
                  className="mt-1 h-8 w-full rounded border border-slate-300"
                />
              </label>
              <p className="font-mono text-[10px] text-slate-500">
                x:{selEl.pos_x}% y:{selEl.pos_y}% w:{selEl.width}% h:{selEl.height}%
              </p>
              <button
                type="button"
                onClick={() => { setElements((prev) => prev.filter((el) => el.id !== selEl.id)); setSelected(null); }}
                className="inline-flex items-center gap-1 rounded bg-rose-50 px-2.5 py-1.5 font-semibold text-rose-600"
              >
                <Trash2 className="h-3.5 w-3.5" /> Remove Element
              </button>
            </>
          ) : (
            <p className="text-slate-500">Select any zone, table, or display board on the canvas to edit its properties.</p>
          )}
        </div>
      </div>
    </div>
  );
};
