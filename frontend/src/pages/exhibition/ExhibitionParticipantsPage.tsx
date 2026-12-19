import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../../api/client";
import { useDocumentTitle } from "../../hooks/useDocumentTitle";
import { Breadcrumbs } from "../../components/shared/Breadcrumbs";
import { PageLoader } from "../../components/shared/LoadingSkeleton";

interface ClassParticipants {
  name: string;
  slug: string;
  groups: Array<{
    code: string;
    name: string;
    projects: Array<{ slug: string; title: string; category: string; team: string[] }>;
  }>;
}

export const ExhibitionParticipantsPage: React.FC = () => {
  const [classes, setClasses] = useState<ClassParticipants[]>([]);
  const [loading, setLoading] = useState(true);

  useDocumentTitle("Participants | Holy Rock School Exhibition");

  useEffect(() => {
    api.get<ClassParticipants[]>("/api/public/exhibition/participants").then(setClasses).finally(() => setLoading(false));
  }, []);

  if (loading) return <PageLoader />;

  return (
    <div className="min-h-screen bg-ivory">
      <section className="border-b border-ivory-300 bg-white py-12 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-10">
          <Breadcrumbs items={[{ label: "Home", to: "/" }, { label: "Exhibition", to: "/exhibition" }, { label: "Participants" }]} />
          <p className="kicker mt-5 text-terracotta">Directory</p>
          <h1 className="mt-2 font-serif text-3xl font-normal text-slatebrand sm:text-5xl">Participating Groups &amp; Teams</h1>
        </div>
      </section>
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-10 space-y-12">
        {classes.map((sc) => (
          <div key={sc.slug}>
            <h2 className="border-b border-slatebrand/25 pb-2 font-serif text-2xl text-slatebrand">{sc.name}</h2>
            <div className="mt-4 divide-y divide-ivory-300">
              {sc.groups.flatMap((g) =>
                g.projects.map((p) => (
                  <div key={p.slug} className="grid gap-3 py-4 sm:grid-cols-12 sm:items-baseline">
                    <div className="sm:col-span-2 font-mono text-xs text-terracotta">{g.code}</div>
                    <div className="sm:col-span-5">
                      <Link to={`/project/${p.slug}`} className="font-serif text-lg text-slatebrand hover:text-terracotta">
                        {p.title}
                      </Link>
                    </div>
                    <div className="sm:col-span-5 text-xs text-charcoal/70">
                      {p.team.length > 0 ? p.team.join(", ") : "Student roster editable in Administration"}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        ))}
      </section>
    </div>
  );
};
