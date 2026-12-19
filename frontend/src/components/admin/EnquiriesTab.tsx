import React, { useEffect, useState } from "react";
import { Trash2 } from "lucide-react";
import { api } from "../../api/client";
import type { Enquiry } from "../../types";
import { ConfirmationModal } from "../shared/ConfirmationModal";

export const EnquiriesTab: React.FC<{ onMutated: () => void }> = ({ onMutated }) => {
  const [enquiries, setEnquiries] = useState<Enquiry[]>([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [deleteTarget, setDeleteTarget] = useState<Enquiry | null>(null);

  const load = async () => {
    const params = new URLSearchParams();
    if (statusFilter !== "all") params.set("status", statusFilter);
    if (search.trim()) params.set("search", search.trim());
    setEnquiries(await api.get<Enquiry[]>(`/api/admin/enquiries?${params.toString()}`));
  };

  useEffect(() => {
    load();
  }, [statusFilter]);

  const updateStatus = async (id: number, status: Enquiry["status"]) => {
    await api.patch(`/api/admin/enquiries/${id}`, { status });
    await load();
    onMutated();
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && load()}
          placeholder="Search name, email, or subject..."
          className="flex-1 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm outline-none focus:border-accent-blue"
        />
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
        >
          <option value="all">All Statuses</option>
          <option value="pending">Pending</option>
          <option value="contacted">Contacted</option>
          <option value="resolved">Resolved</option>
        </select>
        <button type="button" onClick={load} className="rounded-xl bg-navy-900 px-4 py-2 text-sm font-semibold text-white">
          Filter
        </button>
      </div>

      {enquiries.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-12 text-center text-sm text-slate-500">
          No enquiries match the current filter.
        </div>
      ) : (
        <div className="space-y-3">
          {enquiries.map((e) => (
            <div key={e.id} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <span className="rounded-full bg-sky-50 px-2.5 py-0.5 text-[11px] font-semibold text-accent-blue">
                    {e.enquiry_type}
                  </span>
                  <h4 className="mt-1.5 font-display text-base font-bold text-navy-900">{e.subject}</h4>
                  <p className="text-xs text-slate-500">
                    {e.visitor_name} • {e.email} {e.phone ? `• ${e.phone}` : ""} •{" "}
                    {new Date(e.created_at).toLocaleString()}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <select
                    value={e.status}
                    onChange={(ev) => updateStatus(e.id, ev.target.value as Enquiry["status"])}
                    className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold capitalize"
                  >
                    <option value="pending">Pending</option>
                    <option value="contacted">Contacted</option>
                    <option value="resolved">Resolved</option>
                  </select>
                  <button type="button" onClick={() => setDeleteTarget(e)} className="rounded-lg p-2 text-rose-600 hover:bg-rose-50">
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
              <p className="mt-3 whitespace-pre-wrap rounded-xl bg-slate-50 p-3.5 text-sm text-slate-700">
                {e.message}
              </p>
            </div>
          ))}
        </div>
      )}

      <ConfirmationModal
        open={!!deleteTarget}
        title="Delete Enquiry"
        message={`Delete enquiry "${deleteTarget?.subject}" from ${deleteTarget?.visitor_name}?`}
        onConfirm={async () => {
          if (!deleteTarget) return;
          await api.delete(`/api/admin/enquiries/${deleteTarget.id}`);
          setDeleteTarget(null);
          await load();
          onMutated();
        }}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
};
