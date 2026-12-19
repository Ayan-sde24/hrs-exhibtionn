import React, { useState } from "react";
import { ArrowRight, Laptop, Radio, Router, Wifi } from "lucide-react";
import { SimulationContainer } from "./SimulationContainer";

const MODEMS = [
  { id: "internal", name: "Internal Modem", desc: "Installed inside a computer's motherboard slot (PCIe)." },
  { id: "external", name: "External Modem", desc: "Standalone box sitting outside the PC, connected via Ethernet/USB." },
  { id: "gprs", name: "GPRS Modem", desc: "Uses cellular mobile networks to connect to the internet wirelessly." },
  { id: "usb", name: "USB Modem", desc: "Compact plug-and-play dongle providing portable connectivity." },
];

export const RouterNetworkSimulator: React.FC<{ title?: string; description?: string }> = ({
  title,
  description,
}) => {
  const [modem, setModem] = useState("external");
  const [bridgeMode, setBridgeMode] = useState<"hub" | "switch">("switch");
  const [bandwidth, setBandwidth] = useState(100);
  const [targetPc, setTargetPc] = useState<number>(2);
  const [sent, setSent] = useState(false);

  const selectedModem = MODEMS.find((m) => m.id === modem) || MODEMS[0];
  const perDevice = Math.round(bandwidth / 3);

  const reset = () => {
    setModem("external");
    setBridgeMode("switch");
    setBandwidth(100);
    setTargetPc(2);
    setSent(false);
  };

  return (
    <SimulationContainer
      title={title || "Interactive Modem, Router & Switching Model"}
      description={description || "Inspect modem types, toggle Hub vs Switch forwarding, and estimate bandwidth sharing."}
      badge="Network Hardware"
      onReset={reset}
      explanation={
        bridgeMode === "switch"
          ? `Switch mode forwards traffic ONLY to PC-${targetPc} (saving collisions). Shared ${bandwidth} Mbps link yields ~${perDevice} Mbps per active PC.`
          : `Hub mode broadcasts incoming frames to ALL connected PCs (PC-1, PC-2, PC-3), increasing unnecessary traffic on the LAN.`
      }
    >
      <div className="mb-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {MODEMS.map((m) => (
          <button
            key={m.id}
            type="button"
            onClick={() => {
              setModem(m.id);
              setSent(false);
            }}
            className={`rounded-xl border p-3 text-left transition-colors ${
              modem === m.id
                ? "border-sky-400 bg-sky-500/15 text-white"
                : "border-white/10 bg-navy-900/70 text-slate-300 hover:bg-white/5"
            }`}
          >
            <p className="text-xs font-bold">{m.name}</p>
            <p className="mt-1 text-[11px] text-slate-400">{m.desc}</p>
          </button>
        ))}
      </div>

      <div className="flex flex-col items-center gap-4 rounded-xl border border-white/10 bg-navy-900/80 p-5 md:flex-row md:justify-between">
        <div className="rounded-xl border border-indigo-400/30 bg-navy-950 p-3 text-center w-36">
          <Radio className="mx-auto h-6 w-6 text-indigo-300" />
          <p className="mt-1 text-xs font-bold">ISP Link</p>
          <p className="text-[11px] font-mono text-sky-300">{bandwidth} Mbps</p>
        </div>

        <ArrowRight className="h-5 w-5 text-sky-400 rotate-90 md:rotate-0" />

        <div className="rounded-xl border border-cyan-400/30 bg-navy-950 p-3 text-center w-40">
          <Wifi className="mx-auto h-6 w-6 text-cyan-300" />
          <p className="mt-1 text-xs font-bold">{selectedModem.name}</p>
          <p className="text-[10px] text-slate-400">Modulates / Demodulates</p>
        </div>

        <ArrowRight className="h-5 w-5 text-sky-400 rotate-90 md:rotate-0" />

        <div className="rounded-xl border border-sky-400/40 bg-navy-950 p-3 text-center w-40">
          <Router className="mx-auto h-6 w-6 text-sky-300" />
          <p className="mt-1 text-xs font-bold">Router + {bridgeMode === "switch" ? "Switch" : "Hub"}</p>
          <p className="text-[10px] text-slate-400">
            {bridgeMode === "switch" ? "MAC-targeted delivery" : "Broadcasts to all ports"}
          </p>
        </div>

        <ArrowRight className="h-5 w-5 text-sky-400 rotate-90 md:rotate-0" />

        <div className="flex flex-col gap-2 w-full md:w-44">
          {[1, 2, 3].map((pc) => {
            const receiving = sent && (bridgeMode === "hub" || targetPc === pc);
            return (
              <div
                key={pc}
                className={`flex items-center justify-between rounded-lg border px-3 py-2 text-xs transition-all ${
                  receiving
                    ? bridgeMode === "hub" && targetPc !== pc
                      ? "border-amber-400 bg-amber-500/20 text-amber-200"
                      : "border-emerald-400 bg-emerald-500/20 text-emerald-200"
                    : "border-white/10 bg-navy-950 text-slate-300"
                }`}
              >
                <span className="inline-flex items-center gap-1.5 font-semibold">
                  <Laptop className="h-3.5 w-3.5" /> PC-{pc}
                </span>
                <span className="text-[10px] font-mono">
                  {receiving ? (targetPc === pc ? "TARGET" : "FLOODED") : `~${perDevice} Mbps`}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-4 text-xs">
        <div className="flex items-center gap-1.5">
          <span className="text-slate-400">Mode:</span>
          <button
            type="button"
            onClick={() => { setBridgeMode("switch"); setSent(false); }}
            className={`rounded-md px-3 py-1 font-semibold ${bridgeMode === "switch" ? "bg-emerald-500 text-navy-950" : "bg-white/5 text-slate-300"}`}
          >
            Switch
          </button>
          <button
            type="button"
            onClick={() => { setBridgeMode("hub"); setSent(false); }}
            className={`rounded-md px-3 py-1 font-semibold ${bridgeMode === "hub" ? "bg-amber-400 text-navy-950" : "bg-white/5 text-slate-300"}`}
          >
            Hub
          </button>
        </div>

        <label className="flex items-center gap-2 text-slate-300">
          Bandwidth: <span className="font-mono text-sky-300">{bandwidth} Mbps</span>
          <input
            type="range"
            min={10}
            max={500}
            step={10}
            value={bandwidth}
            onChange={(e) => setBandwidth(Number(e.target.value))}
            className="accent-sky-400"
          />
        </label>

        <label className="flex items-center gap-2 text-slate-300">
          Destination:
          <select
            value={targetPc}
            onChange={(e) => { setTargetPc(Number(e.target.value)); setSent(false); }}
            className="rounded-lg border border-white/15 bg-navy-900 px-2 py-1 text-white"
          >
            <option value={1}>PC-1</option>
            <option value={2}>PC-2</option>
            <option value={3}>PC-3</option>
          </select>
        </label>

        <button
          type="button"
          onClick={() => setSent(true)}
          className="sm:ml-auto bg-gold px-4 py-2 font-ui text-xs font-semibold text-slatebrand-950 hover:bg-ivory-50 transition-colors"
        >
          Transmit Frame
        </button>
      </div>
    </SimulationContainer>
  );
};
