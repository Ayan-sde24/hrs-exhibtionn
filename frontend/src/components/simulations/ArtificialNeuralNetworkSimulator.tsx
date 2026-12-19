import React, { useState } from "react";
import { SimulationContainer } from "./SimulationContainer";

const sigmoid = (x: number) => 1 / (1 + Math.exp(-x));

// Educational simplified weights (input -> hidden)
const W_IH = [
  [1.4, -0.8, 0.9],
  [0.6, 1.5, -0.7],
  [-0.9, 0.8, 1.3],
];
const W_HO = [1.3, 1.1, -0.9];

export const ArtificialNeuralNetworkSimulator: React.FC<{ title?: string; description?: string }> = ({
  title,
  description,
}) => {
  const [inputs, setInputs] = useState<[number, number, number]>([0.8, 0.6, 0.2]);
  const [pulse, setPulse] = useState(0);

  const hidden = [0, 1, 2].map((h) => {
    const sum = inputs[0] * W_IH[0][h] + inputs[1] * W_IH[1][h] + inputs[2] * W_IH[2][h] - 0.5;
    return sigmoid(sum);
  });

  const outputSum = hidden[0] * W_HO[0] + hidden[1] * W_HO[1] + hidden[2] * W_HO[2] - 0.6;
  const outputVal = sigmoid(outputSum);

  const inputLabels = ["Suspicious Links", "Urgency Score", "Sender Trust"];
  const hiddenLabels = ["H1", "H2", "H3"];

  const inCoords = [
    { x: 90, y: 60 },
    { x: 90, y: 150 },
    { x: 90, y: 240 },
  ];
  const hCoords = [
    { x: 280, y: 60 },
    { x: 280, y: 150 },
    { x: 280, y: 240 },
  ];
  const outCoord = { x: 470, y: 150 };

  const triggerPulse = () => setPulse((p) => p + 1);

  return (
    <SimulationContainer
      title={title || "Simplified Artificial Neural Network (ANN)"}
      description={description || "Adjust input neuron values and watch weighted signals propagate to the output layer."}
      badge="Neural Network"
      onReset={() => setInputs([0.8, 0.6, 0.2])}
      explanation={`Output activation = ${(outputVal * 100).toFixed(1)}% (${outputVal >= 0.6 ? "Alert: Flag for review" : "Low risk: Normal signal"}). This is a simplified educational feed-forward ANN with fixed weights.`}
    >
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="lg:col-span-4 space-y-4">
          {inputLabels.map((lbl, idx) => (
            <div key={lbl} className="rounded-xl border border-white/10 bg-navy-900/80 p-3.5">
              <div className="flex justify-between text-xs font-semibold">
                <span className="text-slate-200">X{idx + 1}: {lbl}</span>
                <span className="font-mono text-sky-300">{inputs[idx].toFixed(2)}</span>
              </div>
              <input
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={inputs[idx]}
                onChange={(e) => {
                  const next = [...inputs] as [number, number, number];
                  next[idx] = Number(e.target.value);
                  setInputs(next);
                  triggerPulse();
                }}
                className="mt-2 w-full accent-sky-400"
              />
            </div>
          ))}

          <div
            className={`rounded-xl border p-4 text-center ${
              outputVal >= 0.6
                ? "border-rose-400/50 bg-rose-500/15"
                : "border-emerald-400/50 bg-emerald-500/15"
            }`}
          >
            <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-300">
              Output Prediction
            </p>
            <p className="mt-1 font-mono text-2xl font-extrabold text-white">
              {(outputVal * 100).toFixed(1)}%
            </p>
            <p className={`mt-1 text-xs font-bold ${outputVal >= 0.6 ? "text-rose-200" : "text-emerald-200"}`}>
              {outputVal >= 0.6 ? "Suspicious Signal Detected" : "Likely Safe Signal"}
            </p>
          </div>
        </div>

        <div className="lg:col-span-8 flex items-center rounded-xl border border-white/10 bg-navy-900/80 p-3">
          <svg viewBox="0 0 560 300" className="w-full h-auto" key={pulse % 2}>
            {/* Input -> Hidden edges */}
            {inCoords.map((ic, i) =>
              hCoords.map((hc, h) => {
                const w = W_IH[i][h];
                const signal = Math.abs(inputs[i] * w);
                return (
                  <line
                    key={`ih-${i}-${h}`}
                    x1={ic.x}
                    y1={ic.y}
                    x2={hc.x}
                    y2={hc.y}
                    stroke={w >= 0 ? "#38BDF8" : "#FB7185"}
                    strokeWidth={1.2 + signal * 3}
                    strokeOpacity={0.25 + Math.min(signal, 1) * 0.65}
                  />
                );
              })
            )}
            {/* Hidden -> Output edges */}
            {hCoords.map((hc, h) => {
              const w = W_HO[h];
              const signal = Math.abs(hidden[h] * w);
              return (
                <line
                  key={`ho-${h}`}
                  x1={hc.x}
                  y1={hc.y}
                  x2={outCoord.x}
                  y2={outCoord.y}
                  stroke={w >= 0 ? "#34D399" : "#FB7185"}
                  strokeWidth={1.2 + signal * 3}
                  strokeOpacity={0.3 + Math.min(signal, 1) * 0.65}
                />
              );
            })}

            {/* Layer Labels */}
            <text x="90" y="22" textAnchor="middle" fill="#94A3B8" fontSize="11" fontWeight="700">INPUT LAYER</text>
            <text x="280" y="22" textAnchor="middle" fill="#94A3B8" fontSize="11" fontWeight="700">HIDDEN LAYER</text>
            <text x="470" y="22" textAnchor="middle" fill="#94A3B8" fontSize="11" fontWeight="700">OUTPUT</text>

            {/* Input Nodes */}
            {inCoords.map((ic, i) => (
              <g key={`in-${i}`}>
                <circle cx={ic.x} cy={ic.y} r="24" fill="#0F172A" stroke="#38BDF8" strokeWidth="2.5" />
                <text x={ic.x} y={ic.y + 4} textAnchor="middle" fill="#E0F2FE" fontSize="11" fontWeight="700">
                  {inputs[i].toFixed(2)}
                </text>
              </g>
            ))}

            {/* Hidden Nodes */}
            {hCoords.map((hc, h) => (
              <g key={`h-${h}`}>
                <circle cx={hc.x} cy={hc.y} r="24" fill="#1E1B4B" stroke="#818CF8" strokeWidth="2.5" />
                <text x={hc.x} y={hc.y - 2} textAnchor="middle" fill="#E0E7FF" fontSize="9" fontWeight="700">
                  {hiddenLabels[h]}
                </text>
                <text x={hc.x} y={hc.y + 11} textAnchor="middle" fill="#C7D2FE" fontSize="10">
                  {hidden[h].toFixed(2)}
                </text>
              </g>
            ))}

            {/* Output Node */}
            <circle
              cx={outCoord.x}
              cy={outCoord.y}
              r="34"
              fill={outputVal >= 0.6 ? "#4C0519" : "#022C22"}
              stroke={outputVal >= 0.6 ? "#FB7185" : "#34D399"}
              strokeWidth="3.5"
            />
            <text x={outCoord.x} y={outCoord.y + 5} textAnchor="middle" fill="#FFFFFF" fontSize="13" fontWeight="800">
              {(outputVal * 100).toFixed(0)}%
            </text>
          </svg>
        </div>
      </div>
    </SimulationContainer>
  );
};
