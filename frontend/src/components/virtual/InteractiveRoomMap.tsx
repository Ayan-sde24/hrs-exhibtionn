import React, { useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  Globe2,
  Layers,
  Maximize2,
  Minimize2,
  RotateCcw,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import { resolveMediaUrl } from "../../api/client";
import type { PanoramaItem, RoomInfo, RoomLayoutElement, RoomZone } from "../../types/virtual";

interface InteractiveRoomMapProps {
  room: RoomInfo;
  zones: RoomZone[];
  elements: RoomLayoutElement[];
  panoramas: PanoramaItem[];
  onOpenPanorama?: (pano: PanoramaItem) => void;
}

export const InteractiveRoomMap: React.FC<InteractiveRoomMapProps> = ({
  room,
  zones,
  elements,
  panoramas,
  onOpenPanorama,
}) => {
  const [selectedZoneId, setSelectedZoneId] = useState<number | null>(null);
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [isFullscreen, setIsFullscreen] = useState(false);
  const wrapperRef = useRef<HTMLDivElement | null>(null);

  const selectedZone = zones.find((z) => z.id === selectedZoneId) || null;

  const focusZone = (zone: RoomZone) => {
    setSelectedZoneId(zone.id);
    // Smooth zoom toward zone center
    const centerX = zone.pos_x + zone.width / 2;
    const centerY = zone.pos_y + zone.height / 2;
    const nextZoom = 1.45;
    setZoom(nextZoom);
    setPan({
      x: (50 - centerX) * 0.7,
      y: (50 - centerY) * 0.7,
    });
  };

  const resetView = () => {
    setSelectedZoneId(null);
    setZoom(1);
    setPan({ x: 0, y: 0 });
  };

  const toggleFullscreen = async () => {
    if (!wrapperRef.current) return;
    if (!document.fullscreenElement) {
      await wrapperRef.current.requestFullscreen?.();
      setIsFullscreen(true);
    } else {
      await document.exitFullscreen?.();
      setIsFullscreen(false);
    }
  };

  const linkedPano = selectedZone
    ? panoramas.find((p) => p.zone_id === selectedZone.id)
    : null;

  return (
    <div
      ref={wrapperRef}
      className={`grid gap-6 ${isFullscreen ? "bg-navy-950 p-4 h-screen overflow-auto" : "lg:grid-cols-12"}`}
    >
      {/* Map Viewport */}
      <div className={isFullscreen ? "col-span-12" : "lg:col-span-8"}>
        <div className="overflow-hidden border border-slatebrand-700 bg-slatebrand-950">
          {/* Toolbar */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 bg-navy-900 px-4 py-3 text-xs text-slate-200">
            <div className="flex items-center gap-2">
              <span className="font-display font-bold text-white">{room.name}</span>
              <span className="hidden sm:inline rounded-full bg-sky-400/15 px-2 py-0.5 text-[10px] font-semibold text-sky-300">
                Tap a Class Zone
              </span>
            </div>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setZoom((z) => Math.max(0.8, Number((z - 0.2).toFixed(2))))}
                aria-label="Zoom out"
                className="rounded-lg border border-white/15 bg-white/5 p-1.5 hover:bg-white/10"
              >
                <ZoomOut className="h-4 w-4" />
              </button>
              <span className="w-11 text-center font-mono text-[11px]">{Math.round(zoom * 100)}%</span>
              <button
                type="button"
                onClick={() => setZoom((z) => Math.min(2.4, Number((z + 0.2).toFixed(2))))}
                aria-label="Zoom in"
                className="rounded-lg border border-white/15 bg-white/5 p-1.5 hover:bg-white/10"
              >
                <ZoomIn className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={resetView}
                title="Reset view"
                className="inline-flex items-center gap-1 rounded-lg border border-white/15 bg-white/5 px-2.5 py-1.5 hover:bg-white/10"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Reset</span>
              </button>
              <button
                type="button"
                onClick={toggleFullscreen}
                aria-label="Toggle fullscreen"
                className="rounded-lg border border-white/15 bg-white/5 p-1.5 hover:bg-white/10"
              >
                {isFullscreen ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
              </button>
            </div>
          </div>

          {/* Interactive 2D Canvas */}
          <div className="relative overflow-hidden touch-pan-x touch-pan-y bg-navy-950 p-3 sm:p-5">
            <div
              className="relative mx-auto w-full rounded-xl border-2 border-slate-600/80 bg-slate-900/90 shadow-inner transition-transform duration-500 ease-out"
              style={{
                aspectRatio: `${room.width_ratio || 16} / ${room.height_ratio || 10}`,
                transform: `scale(${zoom}) translate(${pan.x}%, ${pan.y}%)`,
                transformOrigin: "center center",
              }}
            >
              {/* Optional uploaded floor plan background */}
              {room.floor_plan_image ? (
                <img
                  src={resolveMediaUrl(room.floor_plan_image)}
                  alt="Room floor plan"
                  className="absolute inset-0 h-full w-full rounded-xl object-cover opacity-35"
                />
              ) : (
                <div className="bg-tech-grid absolute inset-0 rounded-xl opacity-45" />
              )}

              {/* Zones (Class Exhibition Areas) */}
              {zones.map((zone) => {
                const isSelected = selectedZoneId === zone.id;
                return (
                  <button
                    key={zone.id}
                    type="button"
                    onClick={() => focusZone(zone)}
                    style={{
                      left: `${zone.pos_x}%`,
                      top: `${zone.pos_y}%`,
                      width: `${zone.width}%`,
                      height: `${zone.height}%`,
                      borderColor: zone.color,
                      backgroundColor: isSelected ? `${zone.color}38` : `${zone.color}1C`,
                    }}
                    className={`absolute rounded-xl border-2 p-2 text-left transition-all ${
                      isSelected ? "ring-4 ring-white/40 z-20 shadow-xl" : "hover:brightness-125 z-10"
                    }`}
                  >
                    <span
                      style={{ backgroundColor: zone.color }}
                      className="absolute left-1.5 top-1.5 z-20 inline-block rounded-md px-1.5 py-0.5 text-[9px] sm:text-[11px] font-bold text-navy-950 shadow-sm truncate max-w-[92%]"
                    >
                      {zone.label}
                    </span>
                  </button>
                );
              })}

              {/* Layout Elements (Entrance, Aisle, Tables, Display Boards) */}
              {elements.map((el) => {
                const isEntrance = el.element_type === "entrance";
                const isAisle = el.element_type === "aisle";
                const isBoard = el.element_type === "board";
                return (
                  <div
                    key={el.id}
                    style={{
                      left: `${el.pos_x}%`,
                      top: `${el.pos_y}%`,
                      width: `${el.width}%`,
                      height: `${el.height}%`,
                      transform: el.rotation ? `rotate(${el.rotation}deg)` : undefined,
                      backgroundColor: isAisle ? "rgba(15, 23, 42, 0.72)" : el.color,
                    }}
                    className={`pointer-events-none absolute z-10 flex justify-center rounded-md px-1 text-center font-semibold ${
                      isEntrance
                        ? "items-center border-2 border-emerald-300 text-[9px] sm:text-[11px] text-navy-950 font-extrabold shadow"
                        : isAisle
                          ? "items-end pb-3 border border-dashed border-slate-500 text-[8px] sm:text-[10px] text-slate-400"
                          : isBoard
                            ? "items-center border border-sky-200/60 text-[8px] sm:text-[9px] text-navy-950"
                            : "items-center border border-white/25 text-[8px] sm:text-[9px] text-white shadow-sm"
                    }`}
                  >
                    <span className="truncate">{el.label}</span>
                  </div>
                );
              })}

              {/* Panorama Viewpoint Pins */}
              {panoramas.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => onOpenPanorama?.(p)}
                  title={`Open 360° viewpoint: ${p.title}`}
                  style={{ left: `${p.pos_x}%`, top: `${p.pos_y}%` }}
                  className="absolute z-30 -translate-x-1/2 -translate-y-1/2 flex h-7 w-7 items-center justify-center rounded-full border-2 border-white bg-indigo-600 text-white shadow-lg hover:scale-110 transition-transform"
                >
                  <Globe2 className="h-3.5 w-3.5" />
                </button>
              ))}
            </div>
          </div>

          {/* Legend */}
          <div className="flex flex-wrap gap-x-5 gap-y-2 border-t border-white/10 bg-navy-900/90 px-4 py-2.5 text-[11px] text-slate-300">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-4 rounded bg-emerald-500" /> Entrance
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-4 rounded border border-dashed border-slate-400 bg-slate-800" /> Walking Aisle
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-4 rounded bg-cyan-700" /> Table Row
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2 w-4 rounded bg-sky-400" /> Display Board
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Globe2 className="h-3.5 w-3.5 text-indigo-400" /> 360° Viewpoint
            </span>
          </div>
        </div>
      </div>

      {/* Side Inspector Panel */}
      <div className={isFullscreen ? "col-span-12" : "lg:col-span-4"}>
        <div className="border border-ivory-300 bg-white p-6 h-full flex flex-col">
          {selectedZone ? (
            <>
              <div className="flex items-center justify-between gap-2">
                <span
                  style={{ backgroundColor: selectedZone.color }}
                  className="rounded-full px-3 py-1 text-xs font-bold text-navy-950"
                >
                  Selected Zone
                </span>
                <button
                  type="button"
                  onClick={resetView}
                  className="text-xs font-semibold text-accent-blue hover:underline"
                >
                  Return to Overview
                </button>
              </div>
              <h3 className="mt-3 font-display text-2xl font-bold text-navy-900">
                {selectedZone.label}
              </h3>
              <p className="mt-1.5 text-sm text-slate-600">{selectedZone.description}</p>

              <div className="mt-5 space-y-3">
                <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  Exhibition Sections
                </p>
                {selectedZone.sections.map((sec) => (
                  <Link
                    key={sec.id}
                    to={`/cs-department/${sec.class_slug}/${sec.slug}`}
                    className="group block overflow-hidden rounded-xl border border-slate-200 bg-slate-50 hover:border-accent-blue hover:bg-sky-50 transition-colors"
                  >
                    {sec.cover_image && (
                      <img
                        src={resolveMediaUrl(sec.cover_image)}
                        alt={sec.title}
                        className="h-24 w-full object-cover"
                      />
                    )}
                    <div className="p-3.5 flex items-center justify-between gap-2">
                      <div>
                        <p className="flex items-center gap-1.5 font-display text-sm font-bold text-navy-900 group-hover:text-accent-blue">
                          <Layers className="h-4 w-4 text-accent-cyan" />
                          Section {sec.section_number}
                        </p>
                        <p className="text-xs text-slate-500">
                          {sec.project_count} assigned {sec.project_count === 1 ? "project" : "projects"}
                        </p>
                      </div>
                      <span className="inline-flex items-center gap-1 text-xs font-bold text-accent-blue">
                        Explore
                        <ArrowRight className="h-3.5 w-3.5" />
                      </span>
                    </div>
                  </Link>
                ))}
              </div>

              {linkedPano && onOpenPanorama && (
                <button
                  type="button"
                  onClick={() => onOpenPanorama(linkedPano)}
                  className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-xs font-bold text-white hover:bg-indigo-700"
                >
                  <Globe2 className="h-4 w-4" />
                  Open 360° Viewpoint ({linkedPano.title})
                </button>
              )}
            </>
          ) : (
            <>
              <h3 className="font-display text-xl font-bold text-navy-900">
                Room Overview Guide
              </h3>
              <p className="mt-1.5 text-sm text-slate-600">
                Click any colored class zone on the map—or choose a class below—to zoom in, view
                Section 1 &amp; Section 2, and open its displays.
              </p>
              <div className="mt-4 space-y-2">
                {zones.map((z) => (
                  <button
                    key={z.id}
                    type="button"
                    onClick={() => focusZone(z)}
                    className="flex w-full items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-left hover:border-accent-blue hover:bg-sky-50 transition-colors"
                  >
                    <span className="flex items-center gap-2.5 text-sm font-bold text-navy-900">
                      <span className="h-3 w-3 rounded-full" style={{ backgroundColor: z.color }} />
                      {z.label}
                    </span>
                    <span className="text-[11px] font-semibold text-slate-500">
                      {z.sections.length} sections
                    </span>
                  </button>
                ))}
              </div>
              <p className="mt-auto pt-5 text-[11px] text-slate-500">
                Layout positions are illustrative defaults and can be rearranged anytime in{" "}
                <strong>Admin → Virtual Exhibition Manager → Room Layout Editor</strong>.
              </p>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
