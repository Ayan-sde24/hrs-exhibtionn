import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../../api/client";
import { useDocumentTitle } from "../../hooks/useDocumentTitle";
import { Breadcrumbs } from "../../components/shared/Breadcrumbs";
import { EmptyState } from "../../components/shared/EmptyState";
import { PageLoader } from "../../components/shared/LoadingSkeleton";

interface InnovatorRow {
  id: number;
  student_name: string;
  role: string;
  class_name: string;
  group_code: string;
  project_title: string;
  project_slug: string;
}

export const CSInnovatorsPage: React.FC = () => {
  const [rows, setRows] = useState<InnovatorRow[]>([]);
  const [loading, setLoading] = useState(true);

  useDocumentTitle("Student Innovators | Computer Science Department");

  useEffect(() => {
    api.get<InnovatorRow[]>("/api/public/cs-department/innovators").then(setRows).finally(() => setLoading(false));
  }, []);

  if (loading) return <PageLoader />;

  return (
    <div className="min-h-screen bg-slatebrand-950 text-ivory-100">
      <section className="border-b border-ivory-50/15 bg-slatebrand py-12 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-10">
          <Breadcrumbs items={[{ label: "Home", to: "/" }, { label: "Computer Science Department", to: "/cs-department" }, { label: "Student Innovators" }]} dark />
          <p className="kicker mt-5 text-gold">Contributors</p>
          <h1 className="mt-2 font-serif text-3xl font-normal text-ivory-50 sm:text-5xl">Student Innovators</h1>
          <p className="mt-3 max-w-2xl text-sm text-ivory-200/75">
            Named student contributors currently recorded in the Computer Science Department directory.
          </p>
        </div>
      </section>
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-10">
        {rows.length === 0 ? (
          <EmptyState title="No individual student names published yet" description="Add student names per project via Administration > Projects." />
        ) : (
          <div className="grid gap-x-8 gap-y-2 sm:grid-cols-2 lg:grid-cols-3 border-t border-ivory-50/15">
            {rows.map((r) => (
              <Link
                key={r.id}
                to={`/project/${r.project_slug}`}
                className="group border-b border-ivory-50/15 py-4 hover:pl-2 transition-all"
              >
                <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-gold">
                  {r.class_name} · {r.group_code}
                </p>
                <p className="mt-1 font-serif text-xl text-ivory-50 group-hover:text-gold">{r.student_name}</p>
                <p className="mt-0.5 text-xs text-ivory-200/65">{r.project_title}</p>
              </Link>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
