import React, { useEffect, useState } from "react";
import { QRCodeCanvas } from "qrcode.react";
import { AlertTriangle, Download, ExternalLink, Printer, RefreshCw } from "lucide-react";
import { api } from "../../../api/client";
import type { QRCodeRecordItem } from "../../../types/virtual";

export const QRCodeManager: React.FC = () => {
  const [records, setRecords] = useState<QRCodeRecordItem[]>([]);
  const [baseUrl, setBaseUrl] = useState("");
  const [filterType, setFilterType] = useState("all");
  const [syncing, setSyncing] = useState(false);

  const load = async () => {
    const res = await api.get<{ public_base_url: string; records: QRCodeRecordItem[] }>(
      "/api/admin/virtual/qr-codes"
    );
    setBaseUrl(res.public_base_url || "");
    setRecords(res.records);
  };

  useEffect(() => {
    load();
  }, []);

  const sync = async () => {
    setSyncing(true);
    try {
      await api.post("/api/admin/virtual/qr-codes/sync");
      await load();
    } finally {
      setSyncing(false);
    }
  };

  const downloadPng = (recordId: number, label: string) => {
    const canvas = document.getElementById(`qr-canvas-${recordId}`) as HTMLCanvasElement | null;
    if (!canvas) return;
    const url = canvas.toDataURL("image/png");
    const a = document.createElement("a");
    a.href = url;
    a.download = `${label.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-qr.png`;
    a.click();
  };

  const filtered = records.filter((r) => filterType === "all" || r.entity_type === filterType);
  const configured = Boolean(baseUrl) && !baseUrl.includes("localhost") && !baseUrl.includes("127.0.0.1");

  return (
    <div className="space-y-5">
      {!configured && (
        <div className="flex items-start gap-3 rounded-2xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900">
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" />
          <div>
            <p className="font-bold">Production Domain Not Configured</p>
            <p className="mt-0.5 text-xs text-amber-800">
              QR codes must use your live production domain (never <code>localhost</code>). Set{" "}
              <strong>Production Public Domain URL for QR Codes</strong> inside{" "}
              <strong>Website Settings</strong> before printing booth posters.
            </p>
          </div>
        </div>
      )}

      <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex flex-wrap gap-1.5">
          {["all", "department", "room", "section", "project"].map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setFilterType(t)}
              className={`rounded-full px-3 py-1.5 text-xs font-semibold capitalize ${
                filterType === t ? "bg-navy-900 text-white" : "bg-slate-100 text-slate-700 hover:bg-slate-200"
              }`}
            >
              {t}
            </button>
          ))}
        </div>

        <div className="ml-auto flex flex-wrap gap-2">
          <button
            type="button"
            disabled={syncing}
            onClick={sync}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-semibold text-navy-900 hover:bg-slate-50"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${syncing ? "animate-spin" : ""}`} />
            Sync All QR Codes
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 rounded-lg bg-navy-900 px-4 py-1.5 text-xs font-bold text-white hover:bg-navy-800"
          >
            <Printer className="h-3.5 w-3.5" />
            Print Batch Sheet
          </button>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {filtered.map((r) => {
          const fullUrl = baseUrl ? `${baseUrl}${r.target_path}` : r.target_path;
          return (
            <div
              key={r.id}
              className="flex flex-col items-center rounded-2xl border border-slate-200 bg-white p-5 text-center shadow-sm break-inside-avoid"
            >
              <span className="rounded-full bg-sky-50 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-accent-blue">
                {r.entity_type}
              </span>
              <h4 className="mt-2 font-display text-sm font-bold text-navy-900">{r.label}</h4>

              <div className="my-4 rounded-xl border border-slate-200 bg-white p-3">
                <QRCodeCanvas
                  id={`qr-canvas-${r.id}`}
                  value={configured ? fullUrl : `https://configure-domain.example${r.target_path}`}
                  size={156}
                  level="M"
                  includeMargin
                />
              </div>

              <p className="w-full truncate rounded bg-slate-50 px-2 py-1 font-mono text-[10px] text-slate-600">
                {configured ? fullUrl : r.target_path}
              </p>

              <div className="mt-4 flex w-full justify-center gap-2 print:hidden">
                <button
                  type="button"
                  disabled={!configured}
                  onClick={() => downloadPng(r.id, r.label)}
                  title={configured ? "Download PNG" : "Configure production domain in Website Settings first"}
                  className="inline-flex items-center gap-1 rounded-lg bg-navy-900 px-3 py-1.5 text-xs font-semibold text-white disabled:opacity-40"
                >
                  <Download className="h-3.5 w-3.5" /> PNG
                </button>
                <a
                  href={r.target_path}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-semibold text-navy-900 hover:bg-slate-50"
                >
                  Test <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
