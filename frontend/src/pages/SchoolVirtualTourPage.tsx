import React, { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Globe2, Images, Map, Play } from "lucide-react";
import { api, resolveMediaUrl } from "../api/client";
import { useDocumentTitle } from "../hooks/useDocumentTitle";
import { Breadcrumbs } from "../components/shared/Breadcrumbs";
import { ErrorState } from "../components/shared/ErrorState";
import { PageLoader } from "../components/shared/LoadingSkeleton";
import { MediaPlaceholder } from "../components/shared/MediaPlaceholder";

interface TourChapter {
  id: number;
  chapter_number: number;
  slug: string;
  title: string;
  description: string;
  timestamp_seconds: number;
  thumbnail_url?: string | null;
  supporting_images: Array<{ url: string; caption?: string }>;
  linked_route: string;
}

interface TourHotspot {
  id: number;
  chapter_id?: number | null;
  label: string;
  description: string;
  target_url: string;
  timestamp_seconds: number;
}

interface TourData {
  id: number;
  title: string;
  subtitle: string;
  description: string;
  video_url?: string | null;
  external_video_url?: string | null;
  poster_url?: string | null;
  subtitle_url?: string | null;
  chapters: TourChapter[];
  hotspots: TourHotspot[];
}

function fmtTime(sec: number): string {
  const s = Math.max(0, Math.floor(sec || 0));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${String(m).padStart(2, "0")}:${String(r).padStart(2, "0")}`;
}

export const SchoolVirtualTourPage: React.FC = () => {
  const [data, setData] = useState<TourData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [activeChapterId, setActiveChapterId] = useState<number | null>(null);
  const [speed, setSpeed] = useState(1);
  const videoRef = useRef<HTMLVideoElement | null>(null);

  useDocumentTitle(
    "Virtual Tour | Holy Rock School, Burdwan",
    "Take a Walk Through Holy Rock School. Guided campus walkthrough video, chapters, room map, and 360-degree viewpoints."
  );

  const load = () => {
    setLoading(true);
    setError("");
    api
      .get<TourData>("/api/public/virtual-tour")
      .then((res) => {
        setData(res);
        if (res.chapters.length > 0) setActiveChapterId(res.chapters[0].id);
      })
      .catch((err) => setError(err.message || "Unable to load virtual tour."))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, []);

  const seekTo = (chapter: TourChapter) => {
    setActiveChapterId(chapter.id);
    if (videoRef.current) {
      videoRef.current.currentTime = chapter.timestamp_seconds;
      videoRef.current.play().catch(() => {});
      videoRef.current.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  };

  const changeSpeed = (rate: number) => {
    setSpeed(rate);
    if (videoRef.current) videoRef.current.playbackRate = rate;
  };

  if (loading) return <PageLoader />;
  if (error || !data) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-20">
        <ErrorState message={error} onRetry={load} />
      </div>
    );
  }

  const videoSrc = data.video_url
    ? resolveMediaUrl(data.video_url)
    : data.external_video_url || "";

  return (
    <div id="top" className="bg-ivory min-h-screen">
      {/* Header */}
      <section className="border-b border-ivory-300 bg-white py-12 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-10">
          <Breadcrumbs items={[{ label: "Home", to: "/" }, { label: "Virtual Tour" }]} />
          <p className="kicker mt-5 text-sage-dark">Campus Walkthrough</p>
          <h1 className="mt-2 font-serif text-3xl font-normal leading-[1.12] text-slatebrand sm:text-5xl">
            {data.title || "Take a Walk Through Holy Rock School"}
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-charcoal/75">
            {data.subtitle ||
              "Explore our campus, learning spaces, activities and student experiences through a guided virtual journey."}
          </p>
        </div>
      </section>

      {/* Main Responsive Video Player */}
      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-10">
        <div className="border border-slatebrand-700 bg-slatebrand-950 text-ivory-100">
          {videoSrc ? (
            <div className="relative bg-black">
              <video
                ref={videoRef}
                controls
                playsInline
                preload="metadata"
                poster={data.poster_url ? resolveMediaUrl(data.poster_url) : undefined}
                src={videoSrc}
                className="aspect-video w-full"
              >
                {data.subtitle_url && (
                  <track
                    kind="subtitles"
                    src={resolveMediaUrl(data.subtitle_url)}
                    label="English"
                    default
                  />
                )}
              </video>
            </div>
          ) : (
            <div className="flex aspect-video w-full flex-col items-center justify-center px-6 py-12 text-center bg-slatebrand">
              <div className="flex h-14 w-14 items-center justify-center border border-gold/40 text-gold">
                <Play className="h-6 w-6" />
              </div>
              <p className="kicker mt-5 text-gold">Walkthrough Video Slot</p>
              <h2 className="mt-2 font-serif text-2xl font-normal text-ivory-50 sm:text-3xl">
                Official campus walkthrough video awaiting upload
              </h2>
              <p className="mt-3 max-w-lg text-sm leading-relaxed text-ivory-200/75">
                No placeholder or fabricated video is shown. Administrators can upload an MP4
                walkthrough video or connect a hosted video link inside{" "}
                <strong className="text-ivory-50">Administration &gt; Virtual Tour Manager</strong>.
              </p>
            </div>
          )}

          {/* Player Control Footer */}
          <div className="flex flex-col gap-3 border-t border-ivory-50/15 bg-slatebrand px-4 py-3.5 text-xs sm:flex-row sm:items-center sm:justify-between">
            <p className="text-ivory-200/80">{data.description}</p>
            {videoSrc && (
              <div className="flex items-center gap-2 shrink-0">
                <span className="font-mono text-[10px] uppercase tracking-[0.1em] text-gold">Speed</span>
                {[0.75, 1, 1.25, 1.5, 2].map((rate) => (
                  <button
                    key={rate}
                    type="button"
                    onClick={() => changeSpeed(rate)}
                    className={`px-2 py-1 font-mono text-[11px] border transition-colors ${
                      speed === rate
                        ? "border-gold bg-gold text-slatebrand-950 font-semibold"
                        : "border-ivory-50/20 text-ivory-200 hover:border-gold"
                    }`}
                  >
                    {rate}x
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Interactive Hotspots Bar */}
        {data.hotspots.length > 0 && (
          <div className="mt-6 grid gap-3 sm:grid-cols-3">
            {data.hotspots.map((hs) => (
              <Link
                key={hs.id}
                to={hs.target_url}
                className="group flex items-center justify-between gap-3 border border-ivory-300 bg-white px-4 py-3.5 hover:border-slatebrand transition-colors"
              >
                <div className="min-w-0">
                  <p className="font-mono text-[10px] uppercase tracking-[0.1em] text-terracotta">
                    Hotspot · {fmtTime(hs.timestamp_seconds)}
                  </p>
                  <p className="mt-0.5 truncate font-ui text-sm font-medium text-slatebrand group-hover:text-terracotta">
                    {hs.label}
                  </p>
                </div>
                <ArrowRight className="h-4 w-4 shrink-0 text-slatebrand/60 group-hover:translate-x-1 transition-transform" />
              </Link>
            ))}
          </div>
        )}
      </section>

      {/* Tour Chapters */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-10">
        <div className="border-b border-ivory-300 pb-4">
          <p className="kicker text-terracotta">Walkthrough Index</p>
          <h2 className="mt-1 font-serif text-3xl font-normal text-slatebrand">
            Tour Chapters
          </h2>
          <p className="mt-2 text-sm text-charcoal/70">
            Select a chapter to jump directly to its timestamp inside the walkthrough video or inspect supporting photography.
          </p>
        </div>

        <div className="mt-8 space-y-6">
          {data.chapters.map((ch) => {
            const active = activeChapterId === ch.id;
            return (
              <article
                key={ch.id}
                id={ch.slug}
                className={`scroll-mt-32 grid gap-6 border bg-white p-5 sm:p-6 md:grid-cols-12 transition-colors ${
                  active ? "border-terracotta" : "border-ivory-300"
                }`}
              >
                <div className="md:col-span-4">
                  {ch.thumbnail_url ? (
                    <img
                      src={resolveMediaUrl(ch.thumbnail_url)}
                      alt={ch.title}
                      loading="lazy"
                      className="aspect-[16/10] w-full object-cover border border-ivory-300"
                    />
                  ) : (
                    <MediaPlaceholder
                      label={`Chapter ${String(ch.chapter_number).padStart(2, "0")}`}
                      sublabel="Upload thumbnail in Virtual Tour Manager"
                      variant="school"
                      className="aspect-[16/10] w-full"
                    />
                  )}
                </div>

                <div className="flex flex-col md:col-span-8">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-terracotta">
                      Chapter {String(ch.chapter_number).padStart(2, "0")}
                    </span>
                    <button
                      type="button"
                      onClick={() => seekTo(ch)}
                      className="inline-flex items-center gap-1.5 border border-slatebrand/30 px-3 py-1 font-mono text-[11px] text-slatebrand hover:bg-slatebrand hover:text-ivory-50 transition-colors"
                    >
                      <Play className="h-3 w-3" />
                      {fmtTime(ch.timestamp_seconds)}
                    </button>
                  </div>
                  <h3 className="mt-2 font-serif text-2xl font-normal text-slatebrand">
                    {ch.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-charcoal/75">{ch.description}</p>

                  {ch.supporting_images && ch.supporting_images.length > 0 && (
                    <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
                      {ch.supporting_images.map((img, i) => (
                        <img
                          key={i}
                          src={resolveMediaUrl(img.url)}
                          alt={img.caption || ch.title}
                          loading="lazy"
                          className="aspect-[4/3] w-full object-cover border border-ivory-300"
                        />
                      ))}
                    </div>
                  )}

                  {ch.linked_route && !ch.linked_route.startsWith("/virtual-tour#") && (
                    <div className="mt-auto pt-4">
                      <Link
                        to={ch.linked_route}
                        className="inline-flex items-center gap-1.5 border-b border-slatebrand pb-0.5 font-ui text-xs font-medium text-slatebrand hover:border-terracotta hover:text-terracotta"
                      >
                        Explore this area <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                    </div>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Other Tour Modes (strictly separated presentation modes) */}
      <section className="border-t border-ivory-300 bg-white py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-10">
          <p className="kicker text-sage-dark">Additional Tour Modes</p>
          <h2 className="mt-2 font-serif text-3xl font-normal text-slatebrand">
            Exhibition Room Exploration
          </h2>
          <div className="mt-8 grid gap-6 md:grid-cols-3">
            <Link to="/cs-department/virtual-tour?mode=map" className="border border-ivory-300 bg-ivory-50 p-6 hover:border-slatebrand transition-colors">
              <Map className="h-5 w-5 text-terracotta" />
              <h3 className="mt-3 font-serif text-xl text-slatebrand">Interactive Room Map</h3>
              <p className="mt-1.5 text-sm text-charcoal/70">Zoomable top-down floor plan of the physical exhibition tables and zones.</p>
            </Link>
            <Link to="/cs-department/virtual-tour?mode=photo" className="border border-ivory-300 bg-ivory-50 p-6 hover:border-slatebrand transition-colors">
              <Images className="h-5 w-5 text-sage-dark" />
              <h3 className="mt-3 font-serif text-xl text-slatebrand">Guided Photo Tour</h3>
              <p className="mt-1.5 text-sm text-charcoal/70">Actual exhibition photographs with clickable hotspot links.</p>
            </Link>
            <Link to="/cs-department/virtual-tour?mode=360" className="border border-ivory-300 bg-ivory-50 p-6 hover:border-slatebrand transition-colors">
              <Globe2 className="h-5 w-5 text-slatebrand" />
              <h3 className="mt-3 font-serif text-xl text-slatebrand">360° Panoramic Tour</h3>
              <p className="mt-1.5 text-sm text-charcoal/70">Genuine equirectangular viewpoints powered by Pannellum when uploaded.</p>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};
