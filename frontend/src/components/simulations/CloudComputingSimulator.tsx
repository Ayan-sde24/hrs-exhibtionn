import React, { useState } from "react";
import { Cloud, Database, Download, ServerOff, UploadCloud } from "lucide-react";
import { SimulationContainer } from "./SimulationContainer";

interface StoredFile {
  id: string;
  name: string;
  replicas: number[]; // node indices
}

export const CloudComputingSimulator: React.FC<{ title?: string; description?: string }> = ({
  title,
  description,
}) => {
  const [files, setFiles] = useState<StoredFile[]>([
    { id: "1", name: "science-project.pdf", replicas: [0, 1] },
  ]);
  const [offlineNodes, setOfflineNodes] = useState<number[]>([]);
  const [fileName, setFileName] = useState("lab-report.docx");
  const [message, setMessage] = useState("Upload files to replicate them across cloud nodes, then toggle a node offline to test redundancy.");

  const upload = () => {
    const clean = fileName.trim() || `file-${files.length + 1}.dat`;
    const healthy = [0, 1, 2].filter((n) => !offlineNodes.includes(n));
    if (healthy.length === 0) {
      setMessage("All storage nodes are offline. Restore at least one node to upload.");
      return;
    }
    const chosen = healthy.slice(0, Math.min(2, healthy.length));
    setFiles((prev) => [{ id: String(Date.now()), name: clean, replicas: chosen }, ...prev]);
    setMessage(`Uploaded "${clean}" and replicated copies on Node ${chosen.map((c) => c + 1).join(" & Node ")}.`);
  };

  const toggleNode = (idx: number) => {
    setOfflineNodes((prev) =>
      prev.includes(idx) ? prev.filter((x) => x !== idx) : [...prev, idx]
    );
  };

  const retrieve = (f: StoredFile) => {
    const alive = f.replicas.filter((r) => !offlineNodes.includes(r));
    if (alive.length > 0) {
      setMessage(`Retrieved "${f.name}" successfully from healthy replica on Node ${alive[0] + 1}!`);
    } else {
      setMessage(`Unable to retrieve "${f.name}" — all nodes holding its replicas are currently offline.`);
    }
  };

  const reset = () => {
    setFiles([{ id: "1", name: "science-project.pdf", replicas: [0, 1] }]);
    setOfflineNodes([]);
    setFileName("lab-report.docx");
    setMessage("Cloud storage reset. Redundancy active across 3 storage nodes.");
  };

  return (
    <SimulationContainer
      title={title || "Interactive Cloud Storage & Distribution"}
      description={description || "Upload files, replicate across distributed nodes, and simulate node failure."}
      badge="Cloud Architecture"
      onReset={reset}
      explanation={message}
    >
      <div className="mb-5 flex flex-col gap-2 sm:flex-row">
        <input
          type="text"
          value={fileName}
          onChange={(e) => setFileName(e.target.value)}
          placeholder="Sample file name (e.g. notes.pdf)"
          className="flex-1 rounded-lg border border-white/15 bg-navy-900 px-3.5 py-2 text-sm text-white placeholder:text-slate-500 outline-none focus:border-sky-400"
        />
        <button
          type="button"
          onClick={upload}
          className="inline-flex items-center justify-center gap-1.5 bg-gold px-4 py-2 font-ui text-xs font-semibold text-slatebrand-950 hover:bg-ivory-50 transition-colors"
        >
          <UploadCloud className="h-4 w-4" />
          Upload &amp; Replicate
        </button>
      </div>

      <div className="mb-4 flex items-center justify-center gap-2 rounded-xl border border-sky-400/25 bg-sky-500/10 px-4 py-2.5 text-xs font-semibold text-sky-200">
        <Cloud className="h-4 w-4 text-sky-300" />
        Cloud Gateway (Distributes 2x Replicas Automatically)
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        {[0, 1, 2].map((nodeIdx) => {
          const isOffline = offlineNodes.includes(nodeIdx);
          const nodeFiles = files.filter((f) => f.replicas.includes(nodeIdx));
          return (
            <div
              key={nodeIdx}
              className={`rounded-xl border p-4 transition-colors ${
                isOffline
                  ? "border-rose-500/50 bg-rose-950/30"
                  : "border-white/10 bg-navy-900/80"
              }`}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  {isOffline ? (
                    <ServerOff className="h-4 w-4 text-rose-400" />
                  ) : (
                    <Database className="h-4 w-4 text-emerald-400" />
                  )}
                  <span className="font-display text-sm font-bold">Node {nodeIdx + 1}</span>
                </div>
                <button
                  type="button"
                  onClick={() => toggleNode(nodeIdx)}
                  className={`rounded-md px-2 py-1 text-[10px] font-bold ${
                    isOffline ? "bg-emerald-500/20 text-emerald-300" : "bg-rose-500/20 text-rose-300"
                  }`}
                >
                  {isOffline ? "Restore" : "Take Offline"}
                </button>
              </div>
              <div className="mt-3 space-y-1.5">
                {nodeFiles.length === 0 ? (
                  <p className="text-[11px] italic text-slate-500">No replicas stored</p>
                ) : (
                  nodeFiles.map((f) => (
                    <div
                      key={`${nodeIdx}-${f.id}`}
                      className="truncate rounded-md bg-navy-950/90 px-2.5 py-1.5 text-[11px] font-mono text-slate-200"
                    >
                      {f.name}
                    </div>
                  ))
                )}
              </div>
            </div>
          );
        })}
      </div>

      <div className="mt-5 rounded-xl border border-white/10 bg-navy-900/60 p-4">
        <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
          Stored Cloud Files (Click to Retrieve)
        </p>
        <div className="flex flex-wrap gap-2">
          {files.map((f) => {
            const healthy = f.replicas.some((r) => !offlineNodes.includes(r));
            return (
              <button
                key={f.id}
                type="button"
                onClick={() => retrieve(f)}
                className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium ${
                  healthy
                    ? "border-emerald-400/40 bg-emerald-500/15 text-emerald-200 hover:bg-emerald-500/25"
                    : "border-rose-400/40 bg-rose-500/15 text-rose-200"
                }`}
              >
                <Download className="h-3.5 w-3.5" />
                {f.name}
              </button>
            );
          })}
        </div>
      </div>
    </SimulationContainer>
  );
};
