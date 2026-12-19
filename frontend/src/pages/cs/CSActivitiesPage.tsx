import React from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { useDocumentTitle } from "../../hooks/useDocumentTitle";
import { Breadcrumbs } from "../../components/shared/Breadcrumbs";

const ACTIVITIES = [
  {
    code: "01",
    title: "Working Model Development",
    desc: "Students build physical networking boards, logic gate kits, paper-flap sorting gates and algorithm demonstrations alongside digital companions.",
  },
  {
    code: "02",
    title: "Interactive Computing Simulations",
    desc: "Browser-based educational models translating Java control flow, OOP pillars, DNS resolution and pathfinding into hands-on exploration.",
  },
  {
    code: "03",
    title: "Annual Exhibition & Peer Demonstrations",
    desc: "Student groups present concepts directly to parents, teachers and visiting learners using charts, physical setups and live walkthroughs.",
  },
  {
    code: "04",
    title: "Cyber Safety & Digital Citizenship",
    desc: "Practical awareness activities covering phishing signals, password hygiene and responsible use of online platforms.",
  },
];

export const CSActivitiesPage: React.FC = () => {
  useDocumentTitle("Activities | Computer Science Department");
  return (
    <div className="min-h-screen bg-slatebrand-950 text-ivory-100">
      <section className="border-b border-ivory-50/15 bg-slatebrand py-12 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-10">
          <Breadcrumbs items={[{ label: "Home", to: "/" }, { label: "Computer Science Department", to: "/cs-department" }, { label: "Activities" }]} dark />
          <p className="kicker mt-5 text-gold">Department Life</p>
          <h1 className="mt-2 font-serif text-3xl font-normal text-ivory-50 sm:text-5xl">Department Activities</h1>
        </div>
      </section>
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-10">
        <div className="divide-y divide-ivory-50/15 border-t border-b border-ivory-50/15">
          {ACTIVITIES.map((a) => (
            <div key={a.code} className="grid gap-4 py-8 sm:grid-cols-12">
              <div className="sm:col-span-2 font-mono text-sm text-gold">{a.code}</div>
              <div className="sm:col-span-4 font-serif text-2xl text-ivory-50">{a.title}</div>
              <div className="sm:col-span-6 text-sm leading-relaxed text-ivory-200/75">{a.desc}</div>
            </div>
          ))}
        </div>
        <div className="mt-10">
          <Link to="/cs-department/virtual-tour" className="inline-flex items-center gap-2 bg-gold px-6 py-3 font-ui text-sm font-medium text-slatebrand-950 hover:bg-ivory-50">
            Enter Virtual Room Tour <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>
    </div>
  );
};
