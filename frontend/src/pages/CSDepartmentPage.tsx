import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { api, resolveMediaUrl } from "../api/client";
import { useDocumentTitle } from "../hooks/useDocumentTitle";
import type { ClassSummary, ProjectSummary } from "../types";
import type { ClassSectionBrief } from "../types/virtual";
import { Breadcrumbs } from "../components/shared/Breadcrumbs";
import { ErrorState } from "../components/shared/ErrorState";
import { PageLoader } from "../components/shared/LoadingSkeleton";
import { MediaPlaceholder } from "../components/shared/MediaPlaceholder";
import { ProjectCard } from "../components/shared/ProjectCard";
import { SectionHeading } from "../components/shared/SectionHeading";

interface OverviewData {
  room: {
    id: number;
    name: string;
    description: string;
    cover_image?: string | null;
    floor_plan_image?: string | null;
  };
  stats: {
    total_classes: number;
    total_sections: number;
    total_projects: number;
    total_simulations: number;
    uploaded_panoramas: number;
    total_media: number;
  };
  classes: Array<ClassSummary & { sections: ClassSectionBrief[] }>;
  featured_projects: ProjectSummary[];
}

export const CSDepartmentPage: React.FC = () => {
  const [data, setData] = useState<OverviewData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useDocumentTitle(
    "Computer Science Department | Holy Rock School",
    "Explore the World of Computing and Innovation at Holy Rock School, Burdwan."
  );

  const load = () => {
    setLoading(true);
    setError("");
    api
      .get<OverviewData>("/api/public/virtual/overview")
      .then(setData)
      .catch((err) => setError(err.message || "Unable to load Computer Science Department."))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, []);

  if (loading) return <PageLoader />;
  if (error || !data) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-20">
        <ErrorState message={error} onRetry={load} />
      </div>
    );
  }

  const leadProject = data.featured_projects[0];
  const secondaryProjects = data.featured_projects.slice(1, 5);

  return (
    <div className="bg-slatebrand-950 text-ivory-100">
      {/* Technical Editorial Hero */}
      <section className="relative border-b border-ivory-50/15 bg-slatebrand py-16 sm:py-24">
        <div className="bg-tech-grid absolute inset-0 opacity-60" />
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-10">
          <Breadcrumbs
            items={[{ label: "Home", to: "/" }, { label: "Computer Science Department" }]}
            dark
          />
          <div className="mt-10 grid items-end gap-12 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <p className="kicker text-gold">Technical Editorial · Exhibition 2026</p>
              <h1 className="mt-5 font-serif text-4xl font-normal leading-[1.08] tracking-tight text-ivory-50 sm:text-5xl lg:text-6xl">
                Explore the World of <em className="italic text-gold">Computing</em> and Innovation
              </h1>
              <p className="mt-6 max-w-xl text-base leading-[1.7] text-ivory-200/80">
                A digital companion to the physical {data.room.name}. Navigate table rows, inspect
                documentation charts, view real display photographs, and test interactive student
                simulations.
              </p>
              <div className="mt-9 flex flex-wrap items-center gap-6">
                <Link
                  to="/cs-department/virtual-tour"
                  className="inline-flex items-center gap-2.5 bg-gold px-6 py-3.5 font-ui text-sm font-medium text-slatebrand-950 hover:bg-ivory-50 transition-colors"
                >
                  START YOUR VIRTUAL TOUR
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  to="/exhibition"
                  className="border-b border-ivory-200/50 pb-1 font-ui text-sm font-medium text-ivory-100 hover:border-gold hover:text-gold transition-colors"
                >
                  EXPLORE ALL PROJECTS
                </Link>
              </div>
            </div>

            <div className="lg:col-span-5">
              {data.room.cover_image ? (
                <img
                  src={resolveMediaUrl(data.room.cover_image)}
                  alt={data.room.name}
                  className="aspect-[4/3] w-full object-cover border border-ivory-50/20"
                />
              ) : (
                <MediaPlaceholder
                  label={data.room.name}
                  sublabel="Upload department cover photograph in Administration"
                  variant="code"
                  className="aspect-[4/3] w-full"
                />
              )}
            </div>
          </div>

          {/* 3 Editorial Mode Links (no pill cards) */}
          <div className="mt-14 grid gap-8 border-t border-ivory-50/15 pt-8 sm:grid-cols-3">
            <Link to="/cs-department/virtual-tour?mode=map" className="group">
              <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-gold">01 · Floor Plan</p>
              <h3 className="mt-1.5 font-serif text-xl text-ivory-50 group-hover:text-gold transition-colors">
                Interactive Room Map
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-ivory-200/65">
                Inspect class zones, table rows, display boards and linked viewpoints.
              </p>
            </Link>
            <Link to="/cs-department/virtual-tour?mode=photo" className="group">
              <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-gold">02 · Archive</p>
              <h3 className="mt-1.5 font-serif text-xl text-ivory-50 group-hover:text-gold transition-colors">
                Guided Photo Tour
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-ivory-200/65">
                Walk through real room photographs with clickable navigation hotspots.
              </p>
            </Link>
            <Link to="/cs-department/virtual-tour?mode=360" className="group">
              <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-gold">03 · Panorama</p>
              <h3 className="mt-1.5 font-serif text-xl text-ivory-50 group-hover:text-gold transition-colors">
                360° Room Exploration
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-ivory-200/65">
                Pannellum panoramic viewer ({data.stats.uploaded_panoramas} uploaded scenes).
              </p>
            </Link>
          </div>
        </div>
      </section>

      {/* Asymmetrical Featured Project Showcase */}
      {leadProject && (
        <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-10">
          <SectionHeading
            eyebrow="Selected Demonstrations"
            title="Student Working Models"
            subtitle="Asymmetrical editorial showcase of featured interactive projects."
            dark
          />
          <div className="mt-12 grid gap-8 lg:grid-cols-12">
            {/* Large Feature */}
            <Link
              to={`/project/${leadProject.slug}`}
              className="group lg:col-span-7 flex flex-col border border-ivory-50/15 bg-slatebrand-900 hover:border-gold/60 transition-colors"
            >
              <div className="aspect-[16/10] overflow-hidden">
                {leadProject.cover_image ? (
                  <img
                    src={resolveMediaUrl(leadProject.cover_image)}
                    alt={leadProject.title}
                    className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                  />
                ) : (
                  <MediaPlaceholder
                    label={`${leadProject.group_code} · ${leadProject.title}`}
                    sublabel="Featured Interactive Model"
                    variant="code"
                    className="h-full w-full border-0"
                  />
                )}
              </div>
              <div className="p-8 flex flex-1 flex-col">
                <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-gold">
                  {leadProject.class_name} / {leadProject.group_code} / {leadProject.category}
                </p>
                <h3 className="mt-3 font-serif text-3xl text-ivory-50 group-hover:text-gold transition-colors">
                  {leadProject.title}
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-ivory-200/75">
                  {leadProject.summary}
                </p>
                <span className="mt-auto pt-6 inline-flex items-center gap-2 font-ui text-xs font-medium text-gold">
                  Examine project and simulation <ArrowRight className="h-3.5 w-3.5" />
                </span>
              </div>
            </Link>

            {/* Compact Editorial Stack */}
            <div className="lg:col-span-5 divide-y divide-ivory-50/15 border-t border-b border-ivory-50/15">
              {secondaryProjects.map((p) => (
                <Link
                  key={p.id}
                  to={`/project/${p.slug}`}
                  className="group block py-6 transition-colors hover:pl-2"
                >
                  <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-gold">
                    {p.group_code} · {p.class_name}
                  </p>
                  <h4 className="mt-1.5 font-serif text-xl text-ivory-50 group-hover:text-gold transition-colors">
                    {p.title}
                  </h4>
                  <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-ivory-200/70">
                    {p.summary}
                  </p>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Class-Wise Index with Section 1 & 2 */}
      <section className="border-t border-ivory-50/15 bg-slatebrand py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-10">
          <SectionHeading
            eyebrow="Room Directory"
            title="Classes &amp; Physical Sections"
            subtitle="Each class occupies two independently managed sections inside the exhibition room."
            dark
          />
          <div className="mt-12 divide-y divide-ivory-50/15 border-t border-b border-ivory-50/15">
            {data.classes.map((cls) => (
              <div
                key={cls.id}
                className="grid gap-6 py-8 md:grid-cols-12 md:items-center"
              >
                <div className="md:col-span-5">
                  <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-gold">
                    {cls.short_label || cls.name} · {cls.project_count} Projects
                  </p>
                  <h3 className="mt-1.5 font-serif text-2xl text-ivory-50">{cls.name}</h3>
                  <p className="mt-1.5 text-sm text-ivory-200/70">{cls.description}</p>
                </div>
                <div className="md:col-span-5 grid grid-cols-2 gap-3">
                  {(cls.sections || []).map((sec) => (
                    <Link
                      key={sec.id}
                      to={`/cs-department/${cls.slug}/${sec.slug}`}
                      className="border border-ivory-50/20 px-4 py-3 hover:border-gold hover:bg-slatebrand-900 transition-colors"
                    >
                      <p className="font-ui text-xs font-semibold text-ivory-50">
                        Section {sec.section_number}
                      </p>
                      <p className="font-mono text-[10px] text-ivory-200/60 mt-0.5">
                        {sec.project_count} assigned
                      </p>
                    </Link>
                  ))}
                </div>
                <div className="md:col-span-2 md:text-right">
                  <Link
                    to={`/exhibition/${cls.slug}`}
                    className="inline-flex items-center gap-1 border-b border-gold/60 pb-0.5 font-ui text-xs text-gold hover:text-ivory-50"
                  >
                    All {cls.short_label} <ArrowRight className="h-3 w-3" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};
