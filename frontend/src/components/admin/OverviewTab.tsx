import React from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  FolderKanban,
  GraduationCap,
  Image as ImageIcon,
  Layers,
  Mail,
  Users,
} from "lucide-react";
import type { AdminOverview } from "../../types";

export const OverviewTab: React.FC<{ overview: AdminOverview | null; onNavigate: (tab: string) => void }> = ({
  overview,
  onNavigate,
}) => {
  if (!overview) {
    return <div className="p-8 text-sm text-slate-500">Loading dashboard metrics...</div>;
  }

  const cards = [
    { label: "Total Projects", value: overview.total_projects, sub: `${overview.published_projects} published`, icon: FolderKanban, color: "text-accent-blue bg-sky-50" },
    { label: "Classes", value: overview.total_classes, sub: `${overview.total_groups} groups`, icon: Layers, color: "text-indigo-600 bg-indigo-50" },
    { label: "Students", value: overview.total_unique_students, sub: `${overview.total_team_assignments} team assignments`, icon: Users, color: "text-cyan-600 bg-cyan-50" },
    { label: "Gallery Images", value: overview.total_gallery_images, sub: `${overview.total_faculty} faculty profiles`, icon: ImageIcon, color: "text-emerald-600 bg-emerald-50" },
    { label: "Enquiries", value: overview.total_enquiries, sub: `${overview.pending_enquiries} pending`, icon: Mail, color: "text-amber-600 bg-amber-50" },
    { label: "Faculty", value: overview.total_faculty, sub: "Editable profiles", icon: GraduationCap, color: "text-violet-600 bg-violet-50" },
  ];

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {cards.map((c) => {
          const Icon = c.icon;
          return (
            <div key={c.label} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between">
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">{c.label}</p>
                <span className={`rounded-xl p-2 ${c.color}`}>
                  <Icon className="h-4 w-4" />
                </span>
              </div>
              <p className="mt-2 font-display text-3xl font-extrabold text-navy-900">{c.value}</p>
              <p className="mt-0.5 text-xs text-slate-500">{c.sub}</p>
            </div>
          );
        })}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <h3 className="font-display text-base font-bold text-navy-900 mb-4">Projects by Class</h3>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={overview.projects_by_class}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
                <Tooltip />
                <Bar dataKey="projects" fill="#2563EB" radius={[6, 6, 0, 0]} name="Projects" />
                <Bar dataKey="groups" fill="#06B6D4" radius={[6, 6, 0, 0]} name="Groups" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-display text-base font-bold text-navy-900">Recent Enquiries</h3>
            <button
              type="button"
              onClick={() => onNavigate("enquiries")}
              className="text-xs font-semibold text-accent-blue hover:underline"
            >
              View All
            </button>
          </div>
          {overview.recent_enquiries.length === 0 ? (
            <p className="py-12 text-center text-sm text-slate-500">No enquiries received yet.</p>
          ) : (
            <div className="space-y-3">
              {overview.recent_enquiries.map((e) => (
                <div key={e.id} className="flex items-start justify-between gap-3 rounded-xl border border-slate-100 bg-slate-50 p-3">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold text-navy-900">{e.subject}</p>
                    <p className="text-xs text-slate-500">{e.visitor_name} • {e.enquiry_type}</p>
                  </div>
                  <span className={`shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-semibold capitalize ${
                    e.status === "pending"
                      ? "bg-amber-100 text-amber-800"
                      : e.status === "contacted"
                        ? "bg-sky-100 text-sky-800"
                        : "bg-emerald-100 text-emerald-800"
                  }`}>
                    {e.status}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-display text-base font-bold text-navy-900">Recently Updated Projects</h3>
          <button
            type="button"
            onClick={() => onNavigate("projects")}
            className="text-xs font-semibold text-accent-blue hover:underline"
          >
            Manage Projects
          </button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 text-xs uppercase text-slate-500">
              <tr>
                <th className="py-2 pr-4">Group</th>
                <th className="py-2 pr-4">Project</th>
                <th className="py-2 pr-4">Class</th>
                <th className="py-2">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {overview.recent_projects.map((p) => (
                <tr key={p.id}>
                  <td className="py-2.5 pr-4 font-mono text-xs font-bold text-accent-blue">{p.group_code}</td>
                  <td className="py-2.5 pr-4 font-medium text-navy-900">{p.title}</td>
                  <td className="py-2.5 pr-4 text-slate-600">{p.class_name}</td>
                  <td className="py-2.5">
                    <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                      p.is_published ? "bg-emerald-100 text-emerald-800" : "bg-slate-200 text-slate-700"
                    }`}>
                      {p.is_published ? "Published" : "Draft"}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
