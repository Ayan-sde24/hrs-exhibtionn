import React, { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  Compass,
  Cpu,
  FileBarChart2,
  Globe2,
  Images,
  Layers,
  MapPin,
  QrCode,
  Users,
} from "lucide-react";
import { api, resolveMediaUrl } from "../api/client";
import { useDocumentTitle } from "../hooks/useDocumentTitle";
import type { ClassSectionDetailPayload } from "../types/virtual";
import { Breadcrumbs } from "../components/shared/Breadcrumbs";
import { EmptyState } from "../components/shared/EmptyState";
import { ErrorState } from "../components/shared/ErrorState";
import { ImageLightbox, type LightboxItem } from "../components/shared/ImageLightbox";
import { PageLoader } from "../components/shared/LoadingSkeleton";
import { MediaPlaceholder } from "../components/shared/MediaPlaceholder";
import { ProjectCard } from "../components/shared/ProjectCard";
import { QRCodeModal } from "../components/shared/QRCodeModal";
import { SimulationRenderer } from "../components/simulations/SimulationRegistry";

export const ClassSectionPage: React.FC = () => {
  const { classSlug, sectionSlug } = useParams<{ classSlug: string; sectionSlug: string }>();
  const [data, setData] = useState<ClassSectionDetailPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);
  const [qrOpen, setQrOpen] = useState(false);

  useDocumentTitle(
    data
      ? `${data.section.title} – Holy Rock School CS Department`
      : "Exhibition Section – Holy Rock School",
    data?.section.description
  );

  const load = () => {
    if (!classSlug || !sectionSlug) return;
    setLoading(true);
    setError("");
    api
      .get<ClassSectionDetailPayload>(
        `/api/public/virtual/classes/${classSlug}/sections/${sectionSlug}`
      )
      .then((res) => {
        setData(res);
        window.scrollTo({ top: 0, behavior: "smooth" });
      })
      .catch((err) => setError(err.message || "Section not found."))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, [classSlug, sectionSlug]);

  if (loading) return <PageLoader />;
  if (error || !data) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-20">
        <ErrorState title="Section Unavailable" message={error} onRetry={load} />
      </div>
    );
  }

  const photoItems: LightboxItem[] = data.media
    .filter((m) => m.media_type === "image")
    .map((m) => ({ url: m.file_url, title: m.title, caption: m.caption }));

  const currentUrl = typeof window !== "undefined" ? window.location.href : "";

  return (
    <div className="bg-ivory">
      {/* Hero */}
      <section className="relative overflow-hidden bg-navy-950 py-14 text-white">
        {data.section.cover_image && (
          <img
            src={resolveMediaUrl(data.section.cover_image)}
            alt={data.section.title}
            className="absolute inset-0 h-full w-full object-cover opacity-20"
          />
        )}
        <div className="bg-tech-grid absolute inset-0 opacity-50" />
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Breadcrumbs
            items={[
              { label: "Home", to: "/" },
              { label: "CS Department", to: "/cs-department" },
              { label: data.class_info.name, to: `/exhibition/${data.class_info.slug}` },
              { label: `Section ${data.section.section_number}` },
            ]}
            dark
          />

          <div className="mt-7 grid items-center gap-8 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <div className="flex flex-wrap gap-2">
                <span className="rounded-full bg-sky-400/20 px-3 py-1 text-xs font-bold text-sky-300 ring-1 ring-sky-400/35">
                  {data.class_info.name}
                </span>
                <span className="rounded-full bg-white/10 px-3 py-1 text-xs font-bold text-white">
                  Section {data.section.section_number}
                </span>
              </div>
              <h1 className="mt-4 font-display text-3xl font-extrabold sm:text-5xl">
                {data.section.title}
              </h1>
              {data.section.subtitle && (
                <p className="mt-2 text-base font-medium text-sky-300">{data.section.subtitle}</p>
              )}
              <p className="mt-4 max-w-2xl text-base leading-relaxed text-slate-300">
                {data.section.description}
              </p>

              <div className="mt-7 flex flex-wrap gap-3">
                <Link
                  to="/cs-department/virtual-tour"
                  className="inline-flex items-center gap-1.5 bg-gold px-4 py-2.5 font-ui text-sm font-medium text-slatebrand-950 hover:bg-ivory-50 transition-colors"
                >
                  <Compass className="h-4 w-4" />
                  Back to Room Map
                </Link>
                {data.panorama && (
                  <Link
                    to={`/cs-department/virtual-tour?mode=360&pano=${data.panorama.slug}`}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-white/20 bg-white/5 px-4 py-2.5 text-sm font-semibold text-white hover:bg-white/10"
                  >
                    <Globe2 className="h-4 w-4 text-sky-300" />
                    360° Viewpoint
                  </Link>
                )}
                <button
                  type="button"
                  onClick={() => setQrOpen(true)}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-white/20 bg-white/5 px-4 py-2.5 text-sm font-semibold text-white hover:bg-white/10"
                >
                  <QrCode className="h-4 w-4" />
                  Section QR
                </button>
              </div>
            </div>

            <div className="lg:col-span-5">
              {data.section.cover_image ? (
                <img
                  src={resolveMediaUrl(data.section.cover_image)}
                  alt={data.section.title}
                  className="aspect-[4/3] w-full rounded-2xl object-cover shadow-2xl ring-1 ring-white/15"
                />
              ) : (
                <MediaPlaceholder
                  label={`${data.class_info.name} – Section ${data.section.section_number}`}
                  sublabel="Upload section cover photo in Admin → Class Section Manager"
                  variant="network"
                  className="aspect-[4/3] w-full ring-1 ring-white/15 shadow-2xl"
                />
              )}
            </div>
          </div>

          {/* Switch between Section 1 and Section 2 */}
          {data.sibling_sections.length > 1 && (
            <div className="mt-8 flex flex-wrap gap-2 border-t border-white/10 pt-5">
              {data.sibling_sections.map((s) => (
                <Link
                  key={s.id}
                  to={`/cs-department/${data.class_info.slug}/${s.slug}`}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-xs font-bold transition-colors ${
                    s.id === data.section.id
                      ? "bg-accent-cyan text-navy-950"
                      : "bg-white/10 text-slate-200 hover:bg-white/20"
                  }`}
                >
                  <Layers className="h-3.5 w-3.5" />
                  Section {s.section_number} ({s.project_count})
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 space-y-16">
        {/* Independent Section Gallery (Room Display Photos & Videos) */}
        <section>
          <h2 className="flex items-center gap-2 font-display text-2xl font-bold text-navy-900 sm:text-3xl">
            <Images className="h-6 w-6 text-accent-cyan" />
            Section Photographs &amp; Media
          </h2>
          {data.media.length === 0 ? (
            <div className="mt-5">
              <MediaPlaceholder
                label="Actual Section Display Photographs"
                sublabel="Upload room display, project, and chart photos for this section via Admin → Virtual Exhibition Manager → Photo Manager."
                className="aspect-[21/6]"
              />
            </div>
          ) : (
            <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {data.media.map((m) => {
                if (m.media_type === "video") {
                  return (
                    <div key={m.id} className="overflow-hidden rounded-2xl border border-slate-200 bg-navy-950">
                      <video
                        controls
                        preload="metadata"
                        src={resolveMediaUrl(m.file_url)}
                        className="aspect-video w-full"
                      />
                      {(m.title || m.caption) && (
                        <div className="p-3 text-white">
                          <p className="text-xs font-bold">{m.title}</p>
                          {m.caption && <p className="text-[11px] text-slate-300">{m.caption}</p>}
                        </div>
                      )}
                    </div>
                  );
                }
                const imgIdx = photoItems.findIndex((p) => p.url === m.file_url);
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => imgIdx >= 0 && setLightboxIdx(imgIdx)}
                    className="group overflow-hidden rounded-2xl border border-slate-200 bg-slate-100 text-left shadow-sm"
                  >
                    <img
                      src={resolveMediaUrl(m.thumbnail_url || m.file_url)}
                      alt={m.title || m.caption || "Section photo"}
                      loading="lazy"
                      className="aspect-[4/3] w-full object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                    <div className="p-3 bg-white">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-accent-blue">
                        {m.category}
                      </span>
                      {m.title && <p className="text-sm font-bold text-navy-900">{m.title}</p>}
                      {m.caption && <p className="mt-0.5 text-xs text-slate-600 line-clamp-2">{m.caption}</p>}
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </section>

        {/* Participating Groups, Working Models, Charts, Simulations & Teams */}
        <section className="space-y-10">
          <h2 className="flex items-center gap-2 font-display text-2xl font-bold text-navy-900 sm:text-3xl">
            <Cpu className="h-6 w-6 text-accent-blue" />
            Assigned Projects &amp; Student Teams ({data.projects.length})
          </h2>

          {data.projects.length === 0 ? (
            <EmptyState
              title="No projects currently assigned to this section"
              description="Administrators can assign or move projects into this section from Admin → Virtual Exhibition Manager → Class Section Manager."
            />
          ) : (
            data.projects.map((item) => (
              <div
                key={item.summary.id}
                className="border border-ivory-300 bg-white p-6 sm:p-8 space-y-6"
              >
                <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-full bg-navy-900 px-3 py-1 text-xs font-bold text-sky-300">
                        {item.summary.group_code}
                      </span>
                      {item.position_label && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-1 text-xs font-semibold text-emerald-800">
                          <MapPin className="h-3 w-3" />
                          {item.position_label}
                        </span>
                      )}
                      <span className="rounded-full bg-sky-100 px-2.5 py-1 text-xs font-semibold text-accent-blue">
                        {item.summary.category}
                      </span>
                    </div>
                    <h3 className="mt-3 font-display text-2xl font-bold text-navy-900">
                      {item.summary.title}
                    </h3>
                    {item.summary.subtitle && (
                      <p className="mt-1 text-sm font-medium text-accent-blue">
                        {item.summary.subtitle}
                      </p>
                    )}
                    <p className="mt-2 max-w-3xl text-sm text-slate-600">{item.summary.summary}</p>
                  </div>

                  <Link
                    to={`/project/${item.summary.slug}`}
                    className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-navy-900 px-4 py-2.5 text-xs font-bold text-white hover:bg-navy-800"
                  >
                    Open Full Project Page
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>

                {/* Working model & technical highlights */}
                {item.working_principle && (
                  <div className="rounded-2xl border border-slate-200 bg-white p-5">
                    <h4 className="font-display text-sm font-bold text-navy-900">
                      Working Model &amp; Technical Principle
                    </h4>
                    <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                      {item.working_principle}
                    </p>
                    {item.technologies_involved.length > 0 && (
                      <div className="mt-3 flex flex-wrap gap-1.5">
                        {item.technologies_involved.map((t) => (
                          <span key={t} className="rounded-full bg-sky-50 px-2.5 py-0.5 text-[11px] font-semibold text-accent-blue">
                            {t}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {/* Team members */}
                {item.team_members.length > 0 && (
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-slate-700 mr-1">
                      <Users className="h-3.5 w-3.5 text-accent-cyan" /> Team:
                    </span>
                    {item.team_members.map((tm) => (
                      <span
                        key={tm.id}
                        className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-navy-900"
                      >
                        {tm.name}
                      </span>
                    ))}
                  </div>
                )}

                {/* Explanatory charts */}
                {item.charts.length > 0 && (
                  <div>
                    <h4 className="mb-3 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-600">
                      <FileBarChart2 className="h-3.5 w-3.5 text-indigo-600" />
                      Explanatory Charts ({item.charts.length})
                    </h4>
                    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                      {item.charts.map((c) => (
                        <div
                          key={c.id}
                          className={`rounded-xl border p-4 ${
                            c.is_pending ? "border-dashed border-amber-300 bg-amber-50/70" : "border-slate-200 bg-white"
                          }`}
                        >
                          {c.image_url && (
                            <img
                              src={resolveMediaUrl(c.image_url)}
                              alt={c.title}
                              loading="lazy"
                              className="mb-2 aspect-video w-full rounded-lg object-cover"
                            />
                          )}
                          <p className="text-xs font-bold text-navy-900">{c.title}</p>
                          {c.description && <p className="mt-1 text-[11px] text-slate-600">{c.description}</p>}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Inline Interactive Simulation */}
                {item.simulations.length > 0 && (
                  <div>
                    <SimulationRenderer simulation={item.simulations[0]} />
                  </div>
                )}
              </div>
            ))
          )}
        </section>

        {/* Related Projects in Other Sections */}
        {data.related_projects.length > 0 && (
          <section className="border-t border-slate-200 pt-12">
            <h2 className="font-display text-2xl font-bold text-navy-900">
              More Projects from {data.class_info.name}
            </h2>
            <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {data.related_projects.map((p) => (
                <ProjectCard key={p.id} project={p} />
              ))}
            </div>
          </section>
        )}

        <div className="flex flex-wrap justify-between gap-3 border-t border-slate-200 pt-8">
          <Link
            to="/cs-department/virtual-tour"
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 px-4 py-2.5 text-sm font-semibold text-navy-900 hover:bg-slate-50"
          >
            <ArrowLeft className="h-4 w-4" />
            Return to Room Map
          </Link>
          <Link
            to="/cs-department"
            className="inline-flex items-center gap-1.5 rounded-xl bg-navy-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-navy-800"
          >
            Computer Science Department
          </Link>
        </div>
      </div>

      <QRCodeModal open={qrOpen} onClose={() => setQrOpen(false)} title={data.section.title} url={currentUrl} />
      <ImageLightbox items={photoItems} index={lightboxIdx} onClose={() => setLightboxIdx(null)} onNavigate={setLightboxIdx} />
    </div>
  );
};
