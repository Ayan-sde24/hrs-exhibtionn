import React, { useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import "pannellum/build/pannellum.css";
import "pannellum";
import { Globe2, Images } from "lucide-react";
import { resolveMediaUrl } from "../../api/client";
import type { ExhibitionMediaItem, PanoramaItem } from "../../types/virtual";

declare global {
  interface Window {
    pannellum?: {
      viewer: (container: HTMLElement | string, config: any) => any;
    };
  }
}

interface PanoramaViewerProps {
  panorama: PanoramaItem | null;
  allPanoramas: PanoramaItem[];
  onSelectPanorama: (id: number) => void;
  fallbackMedia?: ExhibitionMediaItem[];
  onSwitchToPhotoTour?: () => void;
}

export const PanoramaViewer: React.FC<PanoramaViewerProps> = ({
  panorama,
  allPanoramas,
  onSelectPanorama,
  fallbackMedia = [],
  onSwitchToPhotoTour,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const viewerRef = useRef<any>(null);
  const navigate = useNavigate();

  useEffect(() => {
    if (!panorama || !panorama.image_url || !containerRef.current || !window.pannellum) {
      return;
    }

    if (viewerRef.current) {
      try {
        viewerRef.current.destroy();
      } catch {
        // ignore cleanup
      }
      viewerRef.current = null;
    }

    // Build genuine Pannellum multi-scene config for viewpoints with real uploaded 360° images
    const validPanos = allPanoramas.filter((p) => Boolean(p.image_url));
    const scenes: Record<string, any> = {};

    validPanos.forEach((p) => {
      const hsList = (p.hotspots || []).map((hs) => {
        if (hs.hotspot_type === "scene" && hs.target_panorama_id) {
          const target = validPanos.find((tp) => tp.id === hs.target_panorama_id);
          if (target) {
            return {
              pitch: hs.pitch,
              yaw: hs.yaw,
              type: "scene",
              text: hs.label,
              sceneId: String(target.id),
            };
          }
        }
        return {
          pitch: hs.pitch,
          yaw: hs.yaw,
          type: "info",
          text: hs.label + (hs.description ? ` — ${hs.description}` : ""),
          clickHandlerFunc: () => {
            if (hs.target_url) {
              if (hs.target_url.startsWith("/")) navigate(hs.target_url);
              else window.open(hs.target_url, "_blank", "noopener,noreferrer");
            }
          },
        };
      });

      scenes[String(p.id)] = {
        title: p.title,
        type: "equirectangular",
        panorama: resolveMediaUrl(p.image_url),
        pitch: p.initial_pitch || 0,
        yaw: p.initial_yaw || 0,
        hfov: p.initial_hfov || 100,
        autoLoad: true,
        hotSpots: hsList,
      };
    });

    if (!scenes[String(panorama.id)]) {
      return;
    }

    const viewer = window.pannellum.viewer(containerRef.current, {
      default: {
        firstScene: String(panorama.id),
        sceneFadeDuration: 600,
        showFullscreenCtrl: true,
        showZoomCtrl: true,
        showControls: true,
        mouseZoom: true,
        draggable: true,
      },
      scenes,
    });

    viewer.on("scenechange", (sceneId: string) => {
      const num = Number(sceneId);
      if (!Number.isNaN(num)) {
        onSelectPanorama(num);
      }
    });

    viewerRef.current = viewer;

    return () => {
      if (viewerRef.current) {
        try {
          viewerRef.current.destroy();
        } catch {
          // ignore
        }
        viewerRef.current = null;
      }
    };
  }, [panorama?.id, panorama?.image_url, allPanoramas.length]);

  if (!panorama) {
    return (
      <div className="rounded-2xl border border-white/10 bg-navy-900 p-10 text-center text-slate-300">
        <Globe2 className="mx-auto h-10 w-10 text-sky-400" />
        <p className="mt-3 font-display text-lg font-bold text-white">No Viewpoint Selected</p>
        <p className="mt-1 text-sm text-slate-400">
          Select a viewpoint from the list to inspect its 360° panorama.
        </p>
      </div>
    );
  }

  // Honest fallback when NO genuine equirectangular 360° photo has been uploaded yet
  if (!panorama.image_url) {
    const photos = fallbackMedia.filter((m) => m.media_type === "image");
    return (
      <div className="overflow-hidden rounded-2xl border border-amber-400/30 bg-navy-900 p-6 sm:p-8 text-white">
        <div className="flex flex-col items-center text-center max-w-xl mx-auto">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-500/20 text-amber-300 ring-1 ring-amber-400/40">
            <Globe2 className="h-6 w-6" />
          </div>
          <span className="mt-3 rounded-full bg-amber-500/20 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-amber-200">
            360° Panoramic View Not Yet Available
          </span>
          <h3 className="mt-2 font-display text-xl font-bold">{panorama.title}</h3>
          <p className="mt-2 text-sm text-slate-300">
            {panorama.description || "This viewpoint is linked to the room map."} To preserve
            authenticity, we never simulate a 360° panorama using ordinary photographs. Upload a
            genuine equirectangular 360° image in{" "}
            <strong className="text-sky-300">Admin → Virtual Exhibition Manager → Panorama Manager</strong>.
          </p>
          {onSwitchToPhotoTour && (
            <button
              type="button"
              onClick={onSwitchToPhotoTour}
              className="mt-5 inline-flex items-center gap-2 rounded-xl bg-white/10 px-4 py-2 text-xs font-semibold text-white hover:bg-white/20"
            >
              <Images className="h-4 w-4 text-emerald-300" />
              Switch to Guided Photo Tour
            </button>
          )}
        </div>

        {photos.length > 0 && (
          <div className="mt-6 border-t border-white/10 pt-5">
            <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-slate-400">
              Available Standard Photographs
            </p>
            <div className="grid gap-3 sm:grid-cols-3">
              {photos.slice(0, 3).map((m) => (
                <div key={m.id} className="overflow-hidden rounded-xl border border-white/10 bg-navy-950">
                  <img
                    src={resolveMediaUrl(m.thumbnail_url || m.file_url)}
                    alt={m.title || m.caption}
                    className="aspect-video w-full object-cover"
                  />
                  {m.title && <p className="p-2 text-xs font-medium text-slate-200 truncate">{m.title}</p>}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-white/15 bg-navy-950 shadow-2xl">
      <div
        ref={containerRef}
        className="h-[420px] sm:h-[520px] w-full bg-navy-950"
        aria-label={`360-degree panorama viewer for ${panorama.title}`}
      />
      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/10 bg-navy-900 px-4 py-3 text-xs text-slate-300">
        <div>
          <span className="font-bold text-white">{panorama.title}</span>
          {panorama.description && <span className="ml-2 text-slate-400">— {panorama.description}</span>}
        </div>
        <span className="rounded-full bg-sky-400/15 px-2.5 py-0.5 text-[11px] font-semibold text-sky-300">
          Drag / Touch to rotate • Scroll to zoom
        </span>
      </div>
    </div>
  );
};
