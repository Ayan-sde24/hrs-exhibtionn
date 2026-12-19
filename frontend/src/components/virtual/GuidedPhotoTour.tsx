import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ChevronLeft, ChevronRight, Images, MapPin, Maximize2, ZoomIn, ZoomOut } from "lucide-react";
import { resolveMediaUrl } from "../../api/client";
import type { ExhibitionMediaItem } from "../../types/virtual";

const CATEGORIES = [
  { id: "all", label: "All Stops" },
  { id: "entrance", label: "Entrance" },
  { id: "overview", label: "Room Overview" },
  { id: "row", label: "Exhibition Rows" },
  { id: "zone", label: "Class Zones" },
  { id: "section", label: "Sections" },
  { id: "project", label: "Project Displays" },
];

export const GuidedPhotoTour: React.FC<{ media: ExhibitionMediaItem[] }> = ({ media }) => {
  const [cat, setCat] = useState("all");
  const [idx, setIdx] = useState(0);
  const [zoom, setZoom] = useState(1);
  const navigate = useNavigate();

  const items = media.filter(
    (m) => m.media_type === "image" && (cat === "all" || m.category === cat)
  );
  const current = items[idx] || items[0] || null;

  const go = (delta: number) => {
    if (!items.length) return;
    setIdx((prev) => (prev + delta + items.length) % items.length);
    setZoom(1);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {CATEGORIES.map((c) => (
          <button
            key={c.id}
            type="button"
            onClick={() => {
              setCat(c.id);
              setIdx(0);
              setZoom(1);
            }}
            className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
              cat === c.id
                ? "bg-navy-900 text-white"
                : "bg-white text-slate-700 ring-1 ring-slate-200 hover:bg-slate-100"
            }`}
          >
            {c.label}
          </button>
        ))}
      </div>

      {!current ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-12 text-center">
          <Images className="mx-auto h-10 w-10 text-slate-400" />
          <h3 className="mt-3 font-display text-lg font-bold text-navy-900">
            No Room Photographs Uploaded Yet
          </h3>
          <p className="mx-auto mt-1 max-w-md text-sm text-slate-600">
            Upload real entrance, overview, row, class zone, and display photographs with clickable
            hotspots in <strong>Admin → Virtual Exhibition Manager → Photo Manager</strong>.
          </p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-slate-700 bg-navy-950 text-white shadow-2xl">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 bg-navy-900 px-4 py-3 text-xs">
            <div>
              <span className="rounded-full bg-sky-400/20 px-2 py-0.5 text-[10px] font-bold uppercase text-sky-300 mr-2">
                {current.category}
              </span>
              <span className="font-bold">{current.title || `Stop ${idx + 1}`}</span>
            </div>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setZoom((z) => Math.max(1, z - 0.25))}
                className="rounded-lg bg-white/10 p-1.5 hover:bg-white/20"
              >
                <ZoomOut className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setZoom((z) => Math.min(2.5, z + 0.25))}
                className="rounded-lg bg-white/10 p-1.5 hover:bg-white/20"
              >
                <ZoomIn className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => window.open(resolveMediaUrl(current.file_url), "_blank", "noopener,noreferrer")}
                title="Open full image"
                className="rounded-lg bg-white/10 p-1.5 hover:bg-white/20"
              >
                <Maximize2 className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          <div className="relative flex min-h-[340px] max-h-[540px] items-center justify-center overflow-auto bg-black/50">
            <div
              className="relative inline-block transition-transform duration-300"
              style={{ transform: `scale(${zoom})`, transformOrigin: "center center" }}
            >
              <img
                src={resolveMediaUrl(current.file_url)}
                alt={current.title || current.caption || "Exhibition tour stop"}
                className="max-h-[520px] w-auto object-contain"
              />
              {/* Clickable Photo Hotspots */}
              {(current.hotspots || []).map((hs) => (
                <button
                  key={hs.id}
                  type="button"
                  onClick={() => {
                    if (hs.target_url.startsWith("/")) navigate(hs.target_url);
                    else window.open(hs.target_url, "_blank", "noopener,noreferrer");
                  }}
                  style={{ left: `${hs.x}%`, top: `${hs.y}%` }}
                  className="absolute -translate-x-1/2 -translate-y-1/2 inline-flex items-center gap-1 rounded-full border-2 border-white bg-accent-blue/95 px-2.5 py-1 text-[11px] font-bold text-white shadow-lg hover:scale-105 transition-transform"
                >
                  <MapPin className="h-3 w-3" />
                  {hs.label}
                </button>
              ))}
            </div>

            {items.length > 1 && (
              <>
                <button
                  type="button"
                  aria-label="Previous stop"
                  onClick={() => go(-1)}
                  className="absolute left-3 top-1/2 -translate-y-1/2 rounded-full bg-navy-950/75 p-2.5 text-white hover:bg-navy-900"
                >
                  <ChevronLeft className="h-5 w-5" />
                </button>
                <button
                  type="button"
                  aria-label="Next stop"
                  onClick={() => go(1)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full bg-navy-950/75 p-2.5 text-white hover:bg-navy-900"
                >
                  <ChevronRight className="h-5 w-5" />
                </button>
              </>
            )}
          </div>

          <div className="flex flex-col gap-1 border-t border-white/10 bg-navy-900 px-4 py-3 text-xs sm:flex-row sm:items-center sm:justify-between">
            <p className="text-slate-300">{current.caption || "Use hotspots or arrows to explore."}</p>
            <span className="font-mono text-slate-400">
              {idx + 1} / {items.length}
            </span>
          </div>
        </div>
      )}
    </div>
  );
};
