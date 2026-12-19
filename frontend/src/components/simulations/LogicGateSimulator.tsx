import React, { useState } from "react";
import { SimulationContainer } from "./SimulationContainer";

type GateType = "AND" | "OR" | "NOT" | "NAND" | "NOR" | "XOR" | "XNOR";

const GATE_INFO: Record<
  GateType,
  { expr: string; desc: string; unary?: boolean; fn: (a: number, b: number) => number }
> = {
  AND: { expr: "Y = A · B", desc: "Outputs 1 only when BOTH inputs A and B are 1.", fn: (a, b) => (a && b ? 1 : 0) },
  OR: { expr: "Y = A + B", desc: "Outputs 1 when AT LEAST ONE input is 1.", fn: (a, b) => (a || b ? 1 : 0) },
  NOT: { expr: "Y = Ā", desc: "Inverter gate: outputs the opposite of input A.", unary: true, fn: (a) => (a ? 0 : 1) },
  NAND: { expr: "Y = (A · B)'", desc: "Universal gate: opposite of AND (0 only when both inputs are 1).", fn: (a, b) => (a && b ? 0 : 1) },
  NOR: { expr: "Y = (A + B)'", desc: "Universal gate: opposite of OR (1 only when both inputs are 0).", fn: (a, b) => (a || b ? 0 : 1) },
  XOR: { expr: "Y = A ⊕ B", desc: "Outputs 1 only when inputs A and B are DIFFERENT.", fn: (a, b) => (a !== b ? 1 : 0) },
  XNOR: { expr: "Y = (A ⊕ B)'", desc: "Outputs 1 only when inputs A and B are EQUAL.", fn: (a, b) => (a === b ? 1 : 0) },
};

export const LogicGateSimulator: React.FC<{ title?: string; description?: string }> = ({
  title,
  description,
}) => {
  const [gate, setGate] = useState<GateType>("AND");
  const [a, setA] = useState(1);
  const [b, setB] = useState(0);

  const info = GATE_INFO[gate];
  const output = info.fn(a, b);
  const rows = info.unary
    ? [
        { a: 0, b: null, y: info.fn(0, 0) },
        { a: 1, b: null, y: info.fn(1, 0) },
      ]
    : [
        { a: 0, b: 0, y: info.fn(0, 0) },
        { a: 0, b: 1, y: info.fn(0, 1) },
        { a: 1, b: 0, y: info.fn(1, 0) },
        { a: 1, b: 1, y: info.fn(1, 1) },
      ];

  const reset = () => {
    setGate("AND");
    setA(1);
    setB(0);
  };

  return (
    <SimulationContainer
      title={title || "Interactive 7-Gate Logic Simulator"}
      description={description || "Toggle binary inputs (0/1) to observe gate behaviour and truth tables in real time."}
      badge="Boolean Logic"
      onReset={reset}
      explanation={`${gate} (${info.expr}): ${info.desc} With A=${a}${info.unary ? "" : `, B=${b}`}, output Y=${output}.`}
    >
      <div className="mb-5 flex flex-wrap gap-2">
        {(Object.keys(GATE_INFO) as GateType[]).map((g) => (
          <button
            key={g}
            type="button"
            onClick={() => setGate(g)}
            className={`rounded-lg px-3.5 py-2 text-xs font-bold tracking-wide transition-colors ${
              gate === g
                ? "bg-gold text-slatebrand-950"
                : "bg-white/5 text-slate-300 hover:bg-white/10"
            }`}
          >
            {g}
          </button>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Interactive Circuit */}
        <div className="lg:col-span-7 flex flex-col justify-center rounded-xl border border-white/10 bg-navy-900/80 p-5">
          <div className="flex items-center justify-between gap-2 sm:gap-4">
            <div className="space-y-3">
              <button
                type="button"
                onClick={() => setA((v) => (v ? 0 : 1))}
                className={`flex w-24 items-center justify-between rounded-lg border px-3 py-2 text-sm font-bold transition-colors ${
                  a
                    ? "border-emerald-400 bg-emerald-500/20 text-emerald-300"
                    : "border-slate-600 bg-slate-800 text-slate-300"
                }`}
              >
                <span>A</span>
                <span className="font-mono text-base">{a}</span>
              </button>
              {!info.unary && (
                <button
                  type="button"
                  onClick={() => setB((v) => (v ? 0 : 1))}
                  className={`flex w-24 items-center justify-between rounded-lg border px-3 py-2 text-sm font-bold transition-colors ${
                    b
                      ? "border-emerald-400 bg-emerald-500/20 text-emerald-300"
                      : "border-slate-600 bg-slate-800 text-slate-300"
                  }`}
                >
                  <span>B</span>
                  <span className="font-mono text-base">{b}</span>
                </button>
              )}
            </div>

            <div className="flex-1 flex flex-col items-center">
              <div className="flex w-full max-w-[200px] items-center">
                <div className={`h-1 flex-1 ${a ? "bg-emerald-400" : "bg-slate-600"}`} />
                <div className="flex h-24 w-28 flex-col items-center justify-center border-2 border-gold bg-slatebrand-950 px-2 text-center">
                  <span className="font-display text-lg font-extrabold text-sky-300">{gate}</span>
                  <span className="mt-1 font-mono text-[11px] text-slate-300">{info.expr}</span>
                </div>
                <div className={`h-1 flex-1 ${output ? "bg-emerald-400" : "bg-slate-600"}`} />
              </div>
              <p className="mt-3 text-[11px] text-slate-400">Tap input buttons A / B to toggle 0 ↔ 1</p>
            </div>

            <div className="text-center">
              <div
                className={`flex h-20 w-20 flex-col items-center justify-center rounded-2xl border-2 font-mono text-2xl font-extrabold transition-all ${
                  output
                    ? "border-emerald-400 bg-emerald-500/25 text-emerald-300 shadow-[0_0_25px_rgba(16,185,129,0.35)]"
                    : "border-slate-600 bg-slate-800/80 text-slate-400"
                }`}
              >
                {output}
                <span className="text-[10px] font-sans font-semibold uppercase tracking-wider mt-0.5">
                  {output ? "HIGH" : "LOW"}
                </span>
              </div>
              <span className="mt-1.5 block text-xs font-semibold text-slate-300">Output Y</span>
            </div>
          </div>
        </div>

        {/* Truth Table */}
        <div className="lg:col-span-5 rounded-xl border border-white/10 bg-navy-900/80 p-4">
          <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-sky-300">
            Truth Table ({gate})
          </p>
          <table className="w-full text-center text-sm font-mono">
            <thead>
              <tr className="border-b border-white/10 text-xs text-slate-400">
                <th className="py-2">Input A</th>
                {!info.unary && <th className="py-2">Input B</th>}
                <th className="py-2">Output Y</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r, i) => {
                const isActive = r.a === a && (info.unary || r.b === b);
                return (
                  <tr
                    key={i}
                    onClick={() => {
                      setA(r.a);
                      if (!info.unary && r.b !== null) setB(r.b);
                    }}
                    className={`cursor-pointer border-b border-white/5 transition-colors ${
                      isActive ? "bg-sky-400/20 text-white font-bold" : "text-slate-300 hover:bg-white/5"
                    }`}
                  >
                    <td className="py-2.5">{r.a}</td>
                    {!info.unary && <td className="py-2.5">{r.b}</td>}
                    <td className={`py-2.5 ${r.y ? "text-emerald-300" : "text-rose-300"}`}>{r.y}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </SimulationContainer>
  );
};
