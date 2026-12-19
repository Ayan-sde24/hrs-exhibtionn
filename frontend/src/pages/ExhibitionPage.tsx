import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Search } from "lucide-react";
import { api, resolveMediaUrl } from "../api/client";
import { useSite } from "../context/SiteContext";
import { useDocumentTitle } from "../hooks/useDocumentTitle";
import type { ProjectSummary } from "../types";
import { Breadcrumbs } from "../components/shared/Breadcrumbs";
import { ClassCard } from "../components/shared/ClassCard";
import { EmptyState } from "../components/shared/EmptyState";
import { ErrorState } from "../components/shared/ErrorState";
import { PageLoader } from "../components/shared/LoadingSkeleton";
import { MediaPlaceholder } from "../components/shared/MediaPlaceholder";
import { ProjectCard } from "../components/shared/ProjectCard";
import { SectionHeading } from "../components/shared/SectionHeading";

export const ExhibitionPage: React.FC = () => {
  const { classes, loading: siteLoading } = useSite();
  const [projects, setProjects] = useState<ProjectSummary[]>([]);
  const [roomCover, setRoomCover] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState("All");

  useDocumentTitle(
    "Exhibition Catalogue | Holy Rock School",
    "Browse the contemporary digital museum catalogue of student projects, charts, and interactive demonstrations."
  );

  const load = () => {
    setLoading(true);
    setError("");
    Promise.all([
      api.get<ProjectSummary[]>("/api/public/projects"),
      api.get<any>("/api/public/virtual/overview").catch(() => null),
    ])
      .then(([projList, ov]) => {
        setProjects(projList);
        if (ov?.room?.cover_image) setRoomCover(ov.room.cover_image);
      })
      .catch((err) => setError(err.message || "Unable to load exhibition catalogue."))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, []);

  if (siteLoading && loading) return <PageLoader />;
  if (error) return <div className="py-20 px-4"><ErrorState message={error} onRetry={load} /></div>;

  const categories = ["All", ...Array.from(new Set(projects.map((p) => p.category)))];
  const q = search.trim().toLowerCase();
  const filtered = projects.filter((p) => {
    if (activeCategory !== "All" && p.category !== activeCategory) return false;
    if (!q) return true;
    return (
      p.title.toLowerCase().includes(q) ||
      p.subtitle.toLowerCase().includes(q) ||
      p.group_code.toLowerCase().includes(q) ||
      p.class_name.toLowerCase().includes(q) ||
      p.team_names.some((n) => n.toLowerCase().includes(q))
    );
  });

  return (
    <div className="bg-ivory text-charcoal">
      {/* Digital Museum Header */}
      <section className="border-b border-ivory-300 bg-white py-14 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-10">
          <Breadcrumbs items={[{ label: "Home", to: "/" }, { label: "Exhibition" }]} />
          <div className="mt-8 grid items-center gap-10 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <p className="kicker text-terracotta">Digital Museum · 2026</p>
              <h1 className="mt-4 font-serif text-4xl font-normal leading-[1.1] text-slatebrand sm:text-5xl">
                Annual Science &amp; Computer Exhibition
              </h1>
              <p className="mt-5 max-w-lg text-base leading-[1.7] text-charcoal/75">
                A curated archive of student working models, explanatory charts, interactive
                demonstrations, and team documentation prepared across Classes 8, 9 and XI.
              </p>
              <div className="mt-8 flex flex-wrap items-center gap-6">
                <Link
                  to="/cs-department/virtual-tour"
                  className="inline-flex items-center gap-2 bg-slatebrand px-6 py-3 font-ui text-sm font-medium text-ivory-50 hover:bg-terracotta transition-colors"
                >
                  Enter Virtual Room Tour
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
            <div className="lg:col-span-6">
              {roomCover ? (
                <img
                  src={resolveMediaUrl(roomCover)}
                  alt="Holy Rock School exhibition hall"
                  className="aspect-[16/10] w-full object-cover border border-ivory-300"
                />
              ) : (
                <MediaPlaceholder
                  label="Physical Exhibition Hall Photograph"
                  sublabel="Upload real exhibition hall image in Administration"
                  variant="school"
                  className="aspect-[16/10] w-full"
                />
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Class Directory */}
      <section id="classes" className="scroll-mt-32 mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-10">
        <SectionHeading
          eyebrow="Class Directory"
          title="Participating Classes"
          subtitle="Select a class to view its participating student groups and displays."
        />
        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {classes.map((cls) => (
            <ClassCard key={cls.id} cls={cls} />
          ))}
        </div>
      </section>

      {/* Subject & Project Catalogue */}
      <section className="border-t border-ivory-300 bg-white py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-10">
          <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
            <SectionHeading
              eyebrow="Subject Index"
              title="Complete Catalogue"
              subtitle="Filter by subject category or search by project title, group, or student name."
            />
            <div className="relative w-full md:w-80">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-charcoal/45" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search catalogue..."
                className="w-full border-b border-slatebrand/40 bg-transparent py-2.5 pl-9 pr-3 font-sans text-sm text-slatebrand outline-none focus:border-terracotta"
              />
            </div>
          </div>

          <div className="mt-8 flex flex-wrap gap-5 border-b border-ivory-300 pb-3">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setActiveCategory(cat)}
                className={`font-ui text-xs font-medium pb-1.5 -mb-3.5 border-b-2 transition-colors ${
                  activeCategory === cat
                    ? "border-terracotta text-slatebrand"
                    : "border-transparent text-charcoal/60 hover:text-slatebrand"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {filtered.length === 0 ? (
            <div className="mt-10">
              <EmptyState
                title="No matching entries"
                description="Try clearing the search query or selecting another subject category."
              />
            </div>
          ) : (
            <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {filtered.map((p) => (
                <ProjectCard key={p.id} project={p} showClass />
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
};
