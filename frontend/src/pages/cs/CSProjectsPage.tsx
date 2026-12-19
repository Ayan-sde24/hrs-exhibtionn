import React, { useEffect, useState } from "react";
import { api } from "../../api/client";
import { useDocumentTitle } from "../../hooks/useDocumentTitle";
import type { ProjectSummary } from "../../types";
import { Breadcrumbs } from "../../components/shared/Breadcrumbs";
import { PageLoader } from "../../components/shared/LoadingSkeleton";
import { ProjectCard } from "../../components/shared/ProjectCard";

export const CSProjectsPage: React.FC = () => {
  const [projects, setProjects] = useState<ProjectSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("All");

  useDocumentTitle("Projects | Computer Science Department");

  useEffect(() => {
    api.get<ProjectSummary[]>("/api/public/projects").then(setProjects).finally(() => setLoading(false));
  }, []);

  if (loading) return <PageLoader />;
  const classes = ["All", ...Array.from(new Set(projects.map((p) => p.class_name)))];
  const visible = filter === "All" ? projects : projects.filter((p) => p.class_name === filter);

  return (
    <div className="min-h-screen bg-slatebrand-950 text-ivory-100">
      <section className="border-b border-ivory-50/15 bg-slatebrand py-12 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-10">
          <Breadcrumbs items={[{ label: "Home", to: "/" }, { label: "Computer Science Department", to: "/cs-department" }, { label: "Projects" }]} dark />
          <p className="kicker mt-5 text-gold">Department Archive</p>
          <h1 className="mt-2 font-serif text-3xl font-normal text-ivory-50 sm:text-5xl">Student Projects</h1>
          <div className="mt-6 flex flex-wrap gap-4 border-t border-ivory-50/15 pt-4">
            {classes.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setFilter(c)}
                className={`font-ui text-xs pb-1 border-b transition-colors ${filter === c ? "border-gold text-gold" : "border-transparent text-ivory-200/70 hover:text-ivory-50"}`}
              >
                {c}
              </button>
            ))}
          </div>
        </div>
      </section>
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-10">
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {visible.map((p) => <ProjectCard key={p.id} project={p} showClass dark />)}
        </div>
      </section>
    </div>
  );
};
