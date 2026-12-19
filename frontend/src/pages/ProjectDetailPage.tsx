import React, { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Cpu,
  FileBarChart2,
  Info,
  Layers,
  QrCode,
  Users,
} from "lucide-react";
import { api, resolveMediaUrl } from "../api/client";
import { useDocumentTitle } from "../hooks/useDocumentTitle";
import type { ProjectDetail } from "../types";
import { Breadcrumbs } from "../components/shared/Breadcrumbs";
import { ErrorState } from "../components/shared/ErrorState";
import { ImageLightbox, type LightboxItem } from "../components/shared/ImageLightbox";
import { PageLoader } from "../components/shared/LoadingSkeleton";
import { MediaPlaceholder } from "../components/shared/MediaPlaceholder";
import { ProjectCard } from "../components/shared/ProjectCard";
import { QRCodeModal } from "../components/shared/QRCodeModal";
import { TeamMemberCard } from "../components/shared/TeamMemberCard";
import { SimulationRenderer } from "../components/simulations/SimulationRegistry";

export const ProjectDetailPage: React.FC = () => {
  const { projectSlug } = useParams<{ projectSlug: string }>();
  const [project, setProject] = useState<ProjectDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [qrOpen, setQrOpen] = useState(false);
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);
  const [locationInfo, setLocationInfo] = useState<{
    assigned: boolean;
    url?: string;
    class_name?: string;
    section_number?: number;
    position_label?: string;
  } | null>(null);

  useDocumentTitle(
    project ? `${project.title} (${project.group_code}) – Holy Rock School` : "Project – Holy Rock School",
    project?.summary
  );

  const load = () => {
    if (!projectSlug) return;
    setLoading(true);
    setError("");
    api
      .get<ProjectDetail>(`/api/public/projects/${projectSlug}`)
      .then((data) => {
        setProject(data);
        window.scrollTo({ top: 0, behavior: "smooth" });
      })
      .catch((err) => setError(err.message || "Project not found."))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
    if (projectSlug) {
      api
        .get<any>(`/api/public/virtual/project-location/${projectSlug}`)
        .then(setLocationInfo)
        .catch(() => setLocationInfo(null));
    }
  }, [projectSlug]);

  if (loading) return <PageLoader />;
  if (error || !project) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-20">
        <ErrorState
          title="Project Not Found"
          message={error || "This project URL does not exist or is unpublished."}
          onRetry={load}
        />
        <div className="mt-6 text-center">
          <Link to="/exhibition" className="text-sm font-semibold text-accent-blue hover:underline">
            Return to Exhibition Directory
          </Link>
        </div>
      </div>
    );
  }

  const galleryItems: LightboxItem[] = project.images.map((img) => ({
    url: img.image_url,
    title: project.title,
    caption: img.caption,
  }));

  const currentUrl = typeof window !== "undefined" ? window.location.href : "";

  return (
    <div className="bg-ivory">
      {/* A. Project Hero */}
      <section className="relative overflow-hidden bg-navy-950 py-14 text-white">
        <div className="bg-tech-grid absolute inset-0 opacity-40" />

        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Breadcrumbs
            items={[
              { label: "Home", to: "/" },
              { label: "Exhibition", to: "/exhibition" },
              { label: project.class_name, to: `/exhibition/${project.class_slug}` },
              { label: project.group_code },
            ]}
            dark
          />

          <div className="mt-7 grid items-center gap-10 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-sky-400/20 px-3 py-1 text-xs font-bold text-sky-300 ring-1 ring-sky-400/35">
                  {project.class_name}
                </span>
                <span className="rounded-full bg-white/10 px-3 py-1 text-xs font-bold text-white">
                  {project.group_name} ({project.group_code})
                </span>
                <span className="rounded-full bg-indigo-500/20 px-3 py-1 text-xs font-semibold text-indigo-200">
                  {project.category}
                </span>
              </div>

              <h1 className="mt-4 font-display text-3xl font-extrabold leading-tight sm:text-5xl">
                {project.title}
              </h1>
              {project.subtitle && (
                <p className="mt-2 text-lg font-medium text-sky-300">{project.subtitle}</p>
              )}
              <p className="mt-4 max-w-2xl text-base leading-relaxed text-slate-300">
                {project.summary}
              </p>

              {/* Metadata chips (topology, area network, media, etc.) */}
              {Object.keys(project.meta_details || {}).length > 0 && (
                <div className="mt-5 flex flex-wrap gap-2">
                  {Object.entries(project.meta_details).map(([k, v]) => (
                    <span
                      key={k}
                      className="rounded-lg border border-white/10 bg-white/5 px-3 py-1.5 text-xs text-slate-200"
                    >
                      <strong className="text-sky-300 capitalize">{k.replace(/_/g, " ")}:</strong>{" "}
                      {Array.isArray(v) ? v.join(", ") : String(v)}
                    </span>
                  ))}
                </div>
              )}

              <div className="mt-7 flex flex-wrap gap-3">
                <Link
                  to={`/exhibition/${project.class_slug}`}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-white/20 bg-white/5 px-4 py-2.5 text-sm font-semibold text-white hover:bg-white/10"
                >
                  <ArrowLeft className="h-4 w-4" />
                  Back to {project.class_name}
                </Link>
                {locationInfo?.assigned && locationInfo.url && (
                  <Link
                    to={locationInfo.url}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-400/40 bg-emerald-500/15 px-4 py-2.5 text-sm font-semibold text-emerald-200 hover:bg-emerald-500/25"
                  >
                    Section {locationInfo.section_number}
                    {locationInfo.position_label ? ` • ${locationInfo.position_label}` : ""}
                  </Link>
                )}
                <button
                  type="button"
                  onClick={() => setQrOpen(true)}
                  className="inline-flex items-center gap-1.5 bg-gold px-4 py-2.5 font-ui text-sm font-medium text-slatebrand-950 hover:bg-ivory-50 transition-colors"
                >
                  <QrCode className="h-4 w-4" />
                  QR Code / Share
                </button>
              </div>
            </div>

            <div className="lg:col-span-5">
              {project.cover_image ? (
                <img
                  src={resolveMediaUrl(project.cover_image)}
                  alt={project.title}
                  className="aspect-[4/3] w-full rounded-2xl object-cover shadow-2xl ring-1 ring-white/15"
                />
              ) : (
                <MediaPlaceholder
                  label={`${project.project_type}`}
                  sublabel="Upload physical model photos via Admin CMS"
                  variant={project.category.toLowerCase().includes("cyber") ? "security" : "network"}
                  className="aspect-[4/3] w-full ring-1 ring-white/15 shadow-2xl"
                />
              )}
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 space-y-16">
        {/* Allocation Notice (e.g., Class 9B pending Chart #1) */}
        {project.allocation_note && (
          <div className="flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-5 text-sm text-amber-900">
            <Info className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" />
            <div>
              <p className="font-bold">Allocation Notice</p>
              <p className="mt-1 text-amber-800">{project.allocation_note}</p>
            </div>
          </div>
        )}

        {/* Video Demonstration (when supplied by admin) */}
        {project.video_url && (
          <section>
            <h2 className="font-display text-2xl font-bold text-navy-900 sm:text-3xl">
              Video Demonstration
            </h2>
            <div className="mt-5 overflow-hidden border border-slatebrand-700 bg-black">
              <video controls playsInline preload="metadata" src={resolveMediaUrl(project.video_url)} className="aspect-video w-full" />
            </div>
          </section>
        )}

        {/* Educational Objectives */}
        {project.educational_objectives && (
          <section className="border-l-2 border-terracotta bg-white p-6">
            <p className="kicker text-terracotta">Educational Objectives</p>
            <p className="mt-2 text-sm leading-relaxed text-charcoal/80 whitespace-pre-wrap">
              {project.educational_objectives}
            </p>
          </section>
        )}

        {/* D. Interactive Working Simulations (promoted prominently!) */}
        {project.simulations.length > 0 && (
          <section id="simulation" className="space-y-8">
            <div>
              <span className="inline-flex rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-emerald-700 ring-1 ring-emerald-200">
                Hands-On Demonstration
              </span>
              <h2 className="mt-2 font-display text-2xl font-bold text-navy-900 sm:text-3xl">
                Interactive Working Simulation{project.simulations.length > 1 ? "s" : ""}
              </h2>
            </div>
            <div className="space-y-8">
              {project.simulations.map((sim) => (
                <SimulationRenderer key={sim.id} simulation={sim} />
              ))}
            </div>
          </section>
        )}

        {/* B. About the Project */}
        <section>
          <h2 className="font-display text-2xl font-bold text-navy-900 sm:text-3xl flex items-center gap-2">
            <BookOpen className="h-6 w-6 text-accent-blue" />
            About the Project
          </h2>
          <div className="mt-6 grid gap-5 md:grid-cols-3">
            {project.problem_statement && (
              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-6">
                <h3 className="font-display text-base font-bold text-navy-900">What It Demonstrates</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">{project.problem_statement}</p>
              </div>
            )}
            {project.importance && (
              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-6">
                <h3 className="font-display text-base font-bold text-navy-900">Why It Matters</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">{project.importance}</p>
              </div>
            )}
            {project.real_world_applications && (
              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-6">
                <h3 className="font-display text-base font-bold text-navy-900">Real-World Uses</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">{project.real_world_applications}</p>
              </div>
            )}
          </div>
        </section>

        {/* C. Working Principle */}
        <section className="border border-ivory-300 bg-white p-6 sm:p-10">
          <h2 className="font-display text-2xl font-bold text-navy-900 sm:text-3xl flex items-center gap-2">
            <Cpu className="h-6 w-6 text-accent-cyan" />
            Working Principle
          </h2>
          {project.working_principle && (
            <p className="mt-4 text-base leading-relaxed text-slate-700">
              {project.working_principle}
            </p>
          )}
          {project.working_steps.length > 0 && (
            <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {project.working_steps.map((ws, i) => {
                const isObj = typeof ws === "object" && ws !== null;
                return (
                  <div key={i} className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
                    <p className="font-display text-sm font-bold text-accent-blue">
                      {isObj ? ws.step : `Step ${i + 1}`}
                    </p>
                    <p className="mt-1.5 text-sm text-slate-600">
                      {isObj ? ws.detail : String(ws)}
                    </p>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* Explanatory Charts */}
        {project.charts.length > 0 && (
          <section>
            <h2 className="font-display text-2xl font-bold text-navy-900 sm:text-3xl flex items-center gap-2">
              <FileBarChart2 className="h-6 w-6 text-indigo-600" />
              Explanatory Charts &amp; Topics
            </h2>
            <div className="mt-6 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {project.charts.map((chart) => (
                <div
                  key={chart.id}
                  className={`flex flex-col rounded-2xl border p-6 ${
                    chart.is_pending
                      ? "border-dashed border-amber-300 bg-amber-50/70"
                      : "border-slate-200 bg-white shadow-sm"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="rounded-md bg-navy-900 px-2.5 py-0.5 text-[11px] font-bold text-sky-300">
                      {chart.chart_number ? `Chart ${chart.chart_number}` : "Chart"}
                    </span>
                    {chart.is_pending && (
                      <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-amber-700">
                        <AlertCircle className="h-3.5 w-3.5" />
                        Pending
                      </span>
                    )}
                  </div>
                  <h3 className="mt-3 font-display text-lg font-bold text-navy-900">{chart.title}</h3>
                  {chart.image_url && (
                    <img
                      src={resolveMediaUrl(chart.image_url)}
                      alt={chart.title}
                      className="mt-3 aspect-video w-full rounded-lg object-cover border border-slate-200"
                    />
                  )}
                  {chart.description && (
                    <p className="mt-2 text-sm text-slate-600">{chart.description}</p>
                  )}
                  {chart.subtopics.length > 0 && (
                    <ul className="mt-4 space-y-1.5 border-t border-slate-100 pt-3">
                      {chart.subtopics.map((st, idx) => (
                        <li key={idx} className="flex items-start gap-2 text-xs font-medium text-slate-700">
                          <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-accent-cyan" />
                          <span>{st}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              ))}
            </div>
          </section>
        )}

        {/* E. Technical Explanation */}
        <section>
          <h2 className="font-display text-2xl font-bold text-navy-900 sm:text-3xl flex items-center gap-2">
            <Layers className="h-6 w-6 text-accent-blue" />
            Technical Explanation
          </h2>
          <div className="mt-6 grid gap-6 md:grid-cols-2">
            {project.components_used.length > 0 && (
              <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <h3 className="font-display text-base font-bold text-navy-900">Components Used</h3>
                <ul className="mt-3 space-y-2 text-sm text-slate-600 list-disc pl-5">
                  {project.components_used.map((item) => <li key={item}>{item}</li>)}
                </ul>
              </div>
            )}
            {project.technologies_involved.length > 0 && (
              <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <h3 className="font-display text-base font-bold text-navy-900">Technologies &amp; Concepts</h3>
                <div className="mt-3 flex flex-wrap gap-2">
                  {project.technologies_involved.map((t) => (
                    <span key={t} className="rounded-full bg-sky-50 px-3 py-1 text-xs font-semibold text-accent-blue ring-1 ring-sky-200">
                      {t}
                    </span>
                  ))}
                </div>
              </div>
            )}
            {project.advantages.length > 0 && (
              <div className="rounded-2xl border border-emerald-200 bg-emerald-50/50 p-6">
                <h3 className="font-display text-base font-bold text-emerald-900">Advantages</h3>
                <ul className="mt-3 space-y-2 text-sm text-emerald-900/90 list-disc pl-5">
                  {project.advantages.map((item) => <li key={item}>{item}</li>)}
                </ul>
              </div>
            )}
            {project.limitations.length > 0 && (
              <div className="rounded-2xl border border-amber-200 bg-amber-50/50 p-6">
                <h3 className="font-display text-base font-bold text-amber-900">Limitations</h3>
                <ul className="mt-3 space-y-2 text-sm text-amber-900/90 list-disc pl-5">
                  {project.limitations.map((item) => <li key={item}>{item}</li>)}
                </ul>
              </div>
            )}
          </div>

          {project.key_terminology.length > 0 && (
            <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <h3 className="font-display text-base font-bold text-navy-900">Key Terminology</h3>
              <dl className="mt-4 grid gap-4 sm:grid-cols-2">
                {project.key_terminology.map((kt, idx) => {
                  const isObj = typeof kt === "object" && kt !== null;
                  return (
                    <div key={idx} className="rounded-xl bg-slate-50 p-4">
                      <dt className="font-display text-sm font-bold text-accent-blue">
                        {isObj ? kt.term : String(kt)}
                      </dt>
                      {isObj && <dd className="mt-1 text-sm text-slate-600">{kt.definition}</dd>}
                    </div>
                  );
                })}
              </dl>
            </div>
          )}
        </section>

        {/* F. Team Members */}
        <section>
          <h2 className="font-display text-2xl font-bold text-navy-900 sm:text-3xl flex items-center gap-2">
            <Users className="h-6 w-6 text-accent-cyan" />
            Team Members ({project.group_code})
          </h2>
          {project.team_members.length > 0 ? (
            <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {project.team_members.map((m) => (
                <TeamMemberCard key={m.id} member={m} />
              ))}
            </div>
          ) : (
            <p className="mt-4 rounded-xl border border-dashed border-slate-300 bg-slate-50 p-5 text-sm text-slate-600">
              Individual student names for {project.group_code} were not included in the initial
              dataset and can be added anytime from the Admin Dashboard → Projects.
            </p>
          )}
        </section>

        {/* G. Project Gallery */}
        <section>
          <h2 className="font-display text-2xl font-bold text-navy-900 sm:text-3xl">
            Project Gallery
          </h2>
          {project.images.length > 0 ? (
            <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {project.images.map((img, idx) => (
                <button
                  key={img.id}
                  type="button"
                  onClick={() => setLightboxIdx(idx)}
                  className="group overflow-hidden rounded-2xl border border-slate-200 bg-slate-100 text-left shadow-sm"
                >
                  <img
                    src={resolveMediaUrl(img.image_url)}
                    alt={img.caption || project.title}
                    className="aspect-video w-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                  {img.caption && (
                    <p className="p-3 text-xs font-medium text-slate-700">{img.caption}</p>
                  )}
                </button>
              ))}
            </div>
          ) : (
            <div className="mt-6">
              <MediaPlaceholder
                label="Physical Model & Chart Photos"
                sublabel="Exhibition photographs for this group can be uploaded through Admin CMS."
                className="aspect-[21/7]"
              />
            </div>
          )}
        </section>

        {/* H. Related Projects */}
        {project.related_projects.length > 0 && (
          <section className="border-t border-slate-200 pt-12">
            <h2 className="font-display text-2xl font-bold text-navy-900">
              Related Projects in {project.class_name}
            </h2>
            <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {project.related_projects.map((rp) => (
                <ProjectCard key={rp.id} project={rp} />
              ))}
            </div>
          </section>
        )}

        {/* I. Prev / Next / Class / Exhibition Navigation */}
        <section className="flex flex-col gap-4 border-t border-slate-200 pt-10 sm:flex-row sm:items-center sm:justify-between">
          <div>
            {project.previous_project ? (
              <Link
                to={`/project/${project.previous_project.slug}`}
                className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-semibold text-navy-900 hover:border-sky-300"
              >
                <ArrowLeft className="h-4 w-4 text-accent-blue" />
                <span>
                  <span className="block text-[10px] uppercase tracking-wider text-slate-500">Previous</span>
                  {project.previous_project.group_code}: {project.previous_project.title}
                </span>
              </Link>
            ) : (
              <span />
            )}
          </div>

          <div className="flex flex-wrap justify-center gap-2">
            <Link
              to={`/exhibition/${project.class_slug}`}
              className="rounded-lg border border-slate-200 px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              Back to {project.class_name}
            </Link>
            <Link
              to="/exhibition"
              className="rounded-lg bg-navy-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-navy-800"
            >
              Exhibition Directory
            </Link>
          </div>

          <div>
            {project.next_project ? (
              <Link
                to={`/project/${project.next_project.slug}`}
                className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-right text-sm font-semibold text-navy-900 hover:border-sky-300"
              >
                <span>
                  <span className="block text-[10px] uppercase tracking-wider text-slate-500">Next</span>
                  {project.next_project.group_code}: {project.next_project.title}
                </span>
                <ArrowRight className="h-4 w-4 text-accent-blue" />
              </Link>
            ) : (
              <span />
            )}
          </div>
        </section>
      </div>

      <QRCodeModal open={qrOpen} onClose={() => setQrOpen(false)} title={`${project.group_code} — ${project.title}`} url={currentUrl} />
      <ImageLightbox items={galleryItems} index={lightboxIdx} onClose={() => setLightboxIdx(null)} onNavigate={setLightboxIdx} />
    </div>
  );
};
