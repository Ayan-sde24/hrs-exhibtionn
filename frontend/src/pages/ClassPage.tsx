import React, { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { api } from "../api/client";
import { useDocumentTitle } from "../hooks/useDocumentTitle";
import type { ClassDetail } from "../types";
import { Breadcrumbs } from "../components/shared/Breadcrumbs";
import { ErrorState } from "../components/shared/ErrorState";
import { PageLoader } from "../components/shared/LoadingSkeleton";
import { ProjectCard } from "../components/shared/ProjectCard";

export const ClassPage: React.FC = () => {
  const { classSlug } = useParams<{ classSlug: string }>();
  const [data, setData] = useState<ClassDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useDocumentTitle(
    data ? `${data.name} | Exhibition Catalogue` : "Class | Holy Rock School",
    data?.description
  );

  const load = () => {
    if (!classSlug) return;
    setLoading(true);
    setError("");
    api
      .get<ClassDetail>(`/api/public/classes/${classSlug}`)
      .then(setData)
      .catch((err) => setError(err.message || "Class not found."))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, [classSlug]);

  if (loading) return <PageLoader />;
  if (error || !data) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-20">
        <ErrorState title="Class Unavailable" message={error || "Class not found."} onRetry={load} />
      </div>
    );
  }

  return (
    <div className="bg-ivory min-h-screen">
      <section className="border-b border-ivory-300 bg-white py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-10">
          <Breadcrumbs
            items={[
              { label: "Home", to: "/" },
              { label: "Exhibition", to: "/exhibition" },
              { label: data.name },
            ]}
          />
          <div className="mt-6 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="kicker text-terracotta">
                {data.group_count} {data.group_count === 1 ? "Group" : "Groups"} · {data.project_count}{" "}
                {data.project_count === 1 ? "Project" : "Projects"}
              </p>
              <h1 className="mt-2 font-serif text-4xl font-normal text-slatebrand sm:text-5xl">
                {data.name}
              </h1>
              <p className="mt-3 max-w-2xl text-base text-charcoal/75">{data.description}</p>
            </div>
            <Link
              to="/exhibition"
              className="inline-flex shrink-0 items-center gap-2 border-b border-slatebrand pb-1 font-ui text-xs font-medium text-slatebrand hover:text-terracotta hover:border-terracotta"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              All Classes
            </Link>
          </div>
          {data.student_assignments_count > 0 && (
            <p className="mt-5 font-mono text-[11px] uppercase tracking-[0.1em] text-charcoal/55">
              {data.student_assignments_count} student team assignments
              {data.unique_students_count !== data.student_assignments_count
                ? ` (${data.unique_students_count} unique named students)`
                : ""}
            </p>
          )}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-10 space-y-14">
        {data.groups.map((group) => (
          <div key={group.id}>
            <div className="mb-6 flex flex-wrap items-baseline justify-between gap-2 border-b border-ivory-300 pb-3">
              <div>
                <h2 className="font-serif text-2xl font-normal text-slatebrand">
                  {group.name}
                </h2>
                {group.description && (
                  <p className="mt-1 text-sm text-charcoal/70">{group.description}</p>
                )}
              </div>
              <span className="font-mono text-[11px] uppercase tracking-[0.1em] text-terracotta">
                {group.code}
              </span>
            </div>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {group.projects.map((p) => (
                <ProjectCard key={p.id} project={p} />
              ))}
            </div>
          </div>
        ))}
      </section>
    </div>
  );
};
