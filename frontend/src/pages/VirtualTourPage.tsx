import React, { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Globe2, Images, Map } from "lucide-react";
import { api } from "../api/client";
import { useDocumentTitle } from "../hooks/useDocumentTitle";
import type { PanoramaItem, VirtualRoomPayload } from "../types/virtual";
import { Breadcrumbs } from "../components/shared/Breadcrumbs";
import { ErrorState } from "../components/shared/ErrorState";
import { PageLoader } from "../components/shared/LoadingSkeleton";
import { GuidedPhotoTour } from "../components/virtual/GuidedPhotoTour";
import { InteractiveRoomMap } from "../components/virtual/InteractiveRoomMap";
import { PanoramaViewer } from "../components/virtual/PanoramaViewer";

type TourMode = "map" | "photo" | "360";

export const VirtualTourPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialMode = (searchParams.get("mode") as TourMode) || "map";
  const initialPanoSlug = searchParams.get("pano") || "";

  const [mode, setMode] = useState<TourMode>(
    ["map", "photo", "360"].includes(initialMode) ? initialMode : "map"
  );
  const [data, setData] = useState<VirtualRoomPayload | null>(null);
  const [activePanoId, setActivePanoId] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useDocumentTitle(
    "Virtual Exhibition Tour – Holy Rock School Computer Science Department",
    "Explore Holy Rock School's Computer Science Exhibition via interactive 2D room map, guided photo tour, and 360° panoramic viewpoints."
  );

  const load = () => {
    setLoading(true);
    setError("");
    api
      .get<VirtualRoomPayload>("/api/public/virtual/room")
      .then((res) => {
        setData(res);
        if (res.panoramas.length > 0) {
          const match = initialPanoSlug
            ? res.panoramas.find((p) => p.slug === initialPanoSlug)
            : res.panoramas[0];
          setActivePanoId(match ? match.id : res.panoramas[0].id);
        }
      })
      .catch((err) => setError(err.message || "Unable to load virtual room."))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, []);

  const switchMode = (next: TourMode, panoSlug?: string) => {
    setMode(next);
    const params: Record<string, string> = { mode: next };
    if (panoSlug) params.pano = panoSlug;
    setSearchParams(params, { replace: true });
  };

  const openPanorama = (pano: PanoramaItem) => {
    setActivePanoId(pano.id);
    switchMode("360", pano.slug);
  };

  if (loading) return <PageLoader />;
  if (error || !data) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-20">
        <ErrorState message={error} onRetry={load} />
      </div>
    );
  }

  const activePano =
    data.panoramas.find((p) => p.id === activePanoId) || data.panoramas[0] || null;

  return (
    <div className="bg-ivory min-h-screen">
      <section className="border-b border-slatebrand-700 bg-slatebrand py-10 text-ivory-50">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-10">
          <Breadcrumbs
            items={[
              { label: "Home", to: "/" },
              { label: "Computer Science Department", to: "/cs-department" },
              { label: "Virtual Tour" },
            ]}
            dark
          />
          <div className="mt-5 flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
            <div>
              <p className="kicker text-gold">Digital Exhibition Room</p>
              <h1 className="mt-2 font-serif text-3xl font-normal sm:text-4xl">
                {data.room.name}
              </h1>
              <p className="mt-2 max-w-2xl text-sm text-ivory-200/75">{data.room.description}</p>
            </div>

            {/* Minimal Editorial Mode Switcher */}
            <div className="inline-flex border border-ivory-50/20 bg-slatebrand-900 p-1">
              <button
                type="button"
                onClick={() => switchMode("map")}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 font-ui text-xs font-medium transition-colors ${
                  mode === "map" ? "bg-gold text-slatebrand-950" : "text-ivory-200/80 hover:text-ivory-50"
                }`}
              >
                <Map className="h-3.5 w-3.5" />
                Room Map
              </button>
              <button
                type="button"
                onClick={() => switchMode("photo")}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 font-ui text-xs font-medium transition-colors ${
                  mode === "photo" ? "bg-gold text-slatebrand-950" : "text-ivory-200/80 hover:text-ivory-50"
                }`}
              >
                <Images className="h-3.5 w-3.5" />
                Photo Tour
              </button>
              <button
                type="button"
                onClick={() => switchMode("360")}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 font-ui text-xs font-medium transition-colors ${
                  mode === "360" ? "bg-gold text-slatebrand-950" : "text-ivory-200/80 hover:text-ivory-50"
                }`}
              >
                <Globe2 className="h-3.5 w-3.5" />
                360° Tour
              </button>
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {mode === "map" && (
          <InteractiveRoomMap
            room={data.room}
            zones={data.zones}
            elements={data.elements}
            panoramas={data.panoramas}
            onOpenPanorama={openPanorama}
          />
        )}

        {mode === "photo" && <GuidedPhotoTour media={data.media} />}

        {mode === "360" && (
          <div className="grid gap-6 lg:grid-cols-12">
            <div className="lg:col-span-9">
              <PanoramaViewer
                panorama={activePano}
                allPanoramas={data.panoramas}
                onSelectPanorama={(id) => setActivePanoId(id)}
                fallbackMedia={data.media}
                onSwitchToPhotoTour={() => switchMode("photo")}
              />
            </div>
            <aside className="lg:col-span-3 space-y-3">
              <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
                <h2 className="font-display text-sm font-bold uppercase tracking-wider text-navy-900 mb-3">
                  Viewpoint Navigation
                </h2>
                <div className="space-y-2">
                  {data.panoramas.map((p) => {
                    const active = activePano?.id === p.id;
                    return (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => {
                          setActivePanoId(p.id);
                          setSearchParams({ mode: "360", pano: p.slug }, { replace: true });
                        }}
                        className={`w-full rounded-xl border px-3 py-2.5 text-left transition-colors ${
                          active
                            ? "border-indigo-500 bg-indigo-50 text-indigo-900"
                            : "border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100"
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-bold">{p.title}</span>
                          <span
                            className={`rounded-full px-1.5 py-0.5 text-[9px] font-bold uppercase ${
                              p.image_url
                                ? "bg-emerald-100 text-emerald-700"
                                : "bg-amber-100 text-amber-700"
                            }`}
                          >
                            {p.image_url ? "360°" : "Pending"}
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>
                <button
                  type="button"
                  onClick={() => switchMode("map")}
                  className="mt-4 w-full rounded-xl border border-slate-300 px-3 py-2 text-xs font-semibold text-navy-900 hover:bg-slate-50"
                >
                  Return to Room Map
                </button>
              </div>
            </aside>
          </div>
        )}
      </div>
    </div>
  );
};
