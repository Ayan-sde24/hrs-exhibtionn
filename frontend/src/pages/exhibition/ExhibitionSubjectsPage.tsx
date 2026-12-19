import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { api } from "../../api/client";
import { useDocumentTitle } from "../../hooks/useDocumentTitle";
import { Breadcrumbs } from "../../components/shared/Breadcrumbs";
import { PageLoader } from "../../components/shared/LoadingSkeleton";

interface SubjectItem {
  id: number;
  name: string;
  slug: string;
  description: string;
  project_count: number;
}

export const ExhibitionSubjectsPage: React.FC = () => {
  const [subjects, setSubjects] = useState<SubjectItem[]>([]);
  const [loading, setLoading] = useState(true);

  useDocumentTitle("Subjects | Holy Rock School Exhibition");

  useEffect(() => {
    api.get<SubjectItem[]>("/api/public/subjects").then(setSubjects).finally(() => setLoading(false));
  }, []);

  if (loading) return <PageLoader />;

  return (
    <div className="min-h-screen bg-ivory">
      <section className="border-b border-ivory-300 bg-white py-12 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-10">
          <Breadcrumbs items={[{ label: "Home", to: "/" }, { label: "Exhibition", to: "/exhibition" }, { label: "Subjects" }]} />
          <p className="kicker mt-5 text-terracotta">Subject Index</p>
          <h1 className="mt-2 font-serif text-3xl font-normal text-slatebrand sm:text-5xl">Exhibition Subjects</h1>
        </div>
      </section>
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-10">
        <div className="divide-y divide-ivory-300 border-t border-b border-ivory-300">
          {subjects.map((s, idx) => (
            <div key={s.id} className="grid gap-4 py-7 sm:grid-cols-12 sm:items-center">
              <div className="sm:col-span-1 font-mono text-xs text-terracotta">{String(idx + 1).padStart(2, "0")}</div>
              <div className="sm:col-span-4 font-serif text-2xl text-slatebrand">{s.name}</div>
              <div className="sm:col-span-5 text-sm text-charcoal/75">{s.description}</div>
              <div className="sm:col-span-2 sm:text-right">
                <Link to="/exhibition" className="inline-flex items-center gap-1 font-mono text-[11px] uppercase tracking-[0.08em] text-slatebrand hover:text-terracotta">
                  {s.project_count} entries <ArrowRight className="h-3 w-3" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
