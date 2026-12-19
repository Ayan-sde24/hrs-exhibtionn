import React, { useEffect, useState } from "react";
import { Play, ZapOff, Zap } from "lucide-react";
import { SimulationContainer } from "./SimulationContainer";

type Topology = "bus" | "star" | "ring" | "mesh";

interface Props {
  title?: string;
  description?: string;
  config?: {
    topology?: Topology;
    areaNetwork?: string;
    media?: string;
  };
}

interface NodePos {
  id: string;
  label: string;
  x: number;
  y: number;
}

const NODE_LAYOUTS: Record<Topology, NodePos[]> = {
  bus: [
    { id: "A", label: "PC-A", x: 90, y: 72 },
    { id: "B", label: "PC-B", x: 220, y: 228 },
    { id: "C", label: "PC-C", x: 350, y: 72 },
    { id: "D", label: "PC-D", x: 480, y: 228 },
  ],
  star: [
    { id: "HUB", label: "Switch", x: 285, y: 150 },
    { id: "A", label: "PC-A", x: 110, y: 65 },
    { id: "B", label: "PC-B", x: 460, y: 65 },
    { id: "C", label: "PC-C", x: 110, y: 235 },
    { id: "D", label: "PC-D", x: 460, y: 235 },
  ],
  ring: [
    { id: "A", label: "PC-A", x: 285, y: 48 },
    { id: "B", label: "PC-B", x: 455, y: 150 },
    { id: "C", label: "PC-C", x: 285, y: 252 },
    { id: "D", label: "PC-D", x: 115, y: 150 },
  ],
  mesh: [
    { id: "A", label: "Node A", x: 140, y: 62 },
    { id: "B", label: "Node B", x: 430, y: 62 },
    { id: "C", label: "Node C", x: 430, y: 238 },
    { id: "D", label: "Node D", x: 140, y: 238 },
  ],
};

export const NetworkTopologySimulator: React.FC<Props> = ({ title, description, config }) => {
  const initialTopo: Topology = config?.topology || "star";
  const [topology, setTopology] = useState<Topology>(initialTopo);
  const [sender, setSender] = useState("A");
  const [receiver, setReceiver] = useState("D");
  const [faultActive, setFaultActive] = useState(false);
  const [statusMsg, setStatusMsg] = useState("Choose a sender and receiver, then send a packet.");
  const [waypoints, setWaypoints] = useState<Array<{ x: number; y: number }>>([]);
  const [packetIdx, setPacketIdx] = useState<number>(-1);
  const [sending, setSending] = useState(false);

  const nodes = NODE_LAYOUTS[topology];
  const getNode = (id: string) => nodes.find((n) => n.id === id) || nodes[0];

  const reset = () => {
    setTopology(initialTopo);
    setSender("A");
    setReceiver("D");
    setFaultActive(false);
    setSending(false);
    setWaypoints([]);
    setPacketIdx(-1);
    setStatusMsg("Simulation reset. Ready to transmit packets.");
  };

  useEffect(() => {
    if (!sending || waypoints.length === 0) return;
    if (packetIdx >= waypoints.length - 1) {
      const timer = setTimeout(() => {
        setSending(false);
      }, 450);
      return () => clearTimeout(timer);
    }
    const timer = setTimeout(() => {
      setPacketIdx((prev) => prev + 1);
    }, 620);
    return () => clearTimeout(timer);
  }, [sending, packetIdx, waypoints.length]);

  const sendPacket = () => {
    if (sender === receiver) {
      setStatusMsg("Sender and receiver must be different devices.");
      return;
    }
    const s = getNode(sender);
    const r = getNode(receiver);

    if (topology === "bus") {
      if (faultActive) {
        setWaypoints([
          { x: s.x, y: s.y },
          { x: s.x, y: 150 },
          { x: 285, y: 150 },
        ]);
        setPacketIdx(0);
        setSending(true);
        setStatusMsg("Backbone cable broken! Signal fails to pass the severed segment—entire Bus network is disrupted.");
        return;
      }
      setWaypoints([
        { x: s.x, y: s.y },
        { x: s.x, y: 150 },
        { x: r.x, y: 150 },
        { x: r.x, y: r.y },
      ]);
      setStatusMsg(`Packet broadcast onto the shared backbone from ${s.label}; ${r.label} matches its address and accepts it.`);
    } else if (topology === "star") {
      const hub = getNode("HUB");
      if (faultActive && (sender === "B" || receiver === "B")) {
        setWaypoints([
          { x: s.x, y: s.y },
          { x: hub.x, y: hub.y },
        ]);
        setStatusMsg("PC-B's dedicated twisted pair link is down—only PC-B is isolated! Other PCs stay connected.");
      } else {
        setWaypoints([
          { x: s.x, y: s.y },
          { x: hub.x, y: hub.y },
          { x: r.x, y: r.y },
        ]);
        setStatusMsg(
          faultActive
            ? `PC-B is disconnected, yet ${s.label} → Switch → ${r.label} delivers cleanly via Star fault isolation.`
            : `${s.label} sends packet to the central Switch, which relays it directly to ${r.label}.`
        );
      }
    } else if (topology === "ring") {
      const order = ["A", "B", "C", "D"];
      const sIdx = order.indexOf(sender);
      const rIdx = order.indexOf(receiver);
      const path: Array<{ x: number; y: number }> = [];
      let cur = sIdx;
      path.push({ x: getNode(order[cur]).x, y: getNode(order[cur]).y });
      let broken = false;
      for (let i = 0; i < 4; i++) {
        const next = (cur + 1) % 4;
        if (faultActive && order[cur] === "B" && order[next] === "C") {
          broken = true;
          break;
        }
        cur = next;
        path.push({ x: getNode(order[cur]).x, y: getNode(order[cur]).y });
        if (cur === rIdx) break;
      }
      setWaypoints(path);
      setStatusMsg(
        broken
          ? "Single ring broken between PC-B and PC-C! Token cannot complete the closed loop."
          : `Packet hops clockwise around the closed Ring from ${s.label} to ${r.label}.`
      );
    } else {
      // Mesh
      if (faultActive && ((sender === "A" && receiver === "D") || (sender === "D" && receiver === "A"))) {
        setWaypoints([
          { x: s.x, y: s.y },
          { x: getNode("B").x, y: getNode("B").y },
          { x: r.x, y: r.y },
        ]);
        setStatusMsg("Direct fiber link A↔D is cut! Mesh topology automatically reroutes light pulses via Node B.");
      } else {
        setWaypoints([
          { x: s.x, y: s.y },
          { x: r.x, y: r.y },
        ]);
        setStatusMsg(`Direct optical fiber path selected from ${s.label} to ${r.label} (Full Mesh redundancy active).`);
      }
    }
    setPacketIdx(0);
    setSending(true);
  };

  const activePoint = packetIdx >= 0 && packetIdx < waypoints.length ? waypoints[packetIdx] : null;
  const selectableNodes = ["A", "B", "C", "D"];

  return (
    <SimulationContainer
      title={title || `${topology.toUpperCase()} Topology Simulator`}
      description={
        description ||
        `Area Network: ${config?.areaNetwork || "Network"} • Media: ${config?.media || "Wired / Wireless"}`
      }
      badge={`${config?.areaNetwork || topology.toUpperCase()} • ${config?.media?.split(" ")[0] || "Lab"}`}
      onReset={reset}
      explanation={statusMsg}
    >
      <div className="mb-4 flex flex-wrap items-center gap-2">
        {(["bus", "star", "ring", "mesh"] as Topology[]).map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => {
              setTopology(t);
              setFaultActive(false);
              setSending(false);
              setPacketIdx(-1);
              setStatusMsg(`Switched view to ${t.toUpperCase()} topology.`);
            }}
            className={`rounded-lg px-3 py-1.5 text-xs font-semibold uppercase tracking-wide transition-colors ${
              topology === t
                ? "bg-accent-cyan text-navy-950"
                : "bg-white/5 text-slate-300 hover:bg-white/10"
            }`}
          >
            {t}
          </button>
        ))}

        <div className="ml-auto flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setFaultActive((v) => !v);
              setPacketIdx(-1);
              setSending(false);
            }}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors ${
              faultActive
                ? "border-rose-400/60 bg-rose-500/20 text-rose-200"
                : "border-white/15 bg-white/5 text-slate-200 hover:bg-white/10"
            }`}
          >
            {faultActive ? <ZapOff className="h-3.5 w-3.5" /> : <Zap className="h-3.5 w-3.5" />}
            {faultActive ? "Repair Cable Fault" : "Simulate Cable Fault"}
          </button>
        </div>
      </div>

      <div className="rounded-xl border border-white/10 bg-navy-900/80 p-2">
        <svg viewBox="0 0 570 300" className="h-auto w-full max-h-[340px]">
          {/* Connections */}
          {topology === "bus" && (
            <>
              <line x1="35" y1="150" x2="275" y2="150" stroke="#38BDF8" strokeWidth="5" strokeLinecap="round" />
              <line
                x1="295"
                y1="150"
                x2="535"
                y2="150"
                stroke={faultActive ? "#FB7185" : "#38BDF8"}
                strokeWidth="5"
                strokeDasharray={faultActive ? "6 6" : undefined}
                strokeLinecap="round"
              />
              {!faultActive && <line x1="275" y1="150" x2="295" y2="150" stroke="#38BDF8" strokeWidth="5" />}
              {faultActive && (
                <text x="285" y="138" textAnchor="middle" fill="#FDA4AF" fontSize="12" fontWeight="700">
                  ✕ CUT
                </text>
              )}
              <rect x="26" y="136" width="12" height="28" rx="3" fill="#818CF8" />
              <rect x="532" y="136" width="12" height="28" rx="3" fill="#818CF8" />
              {nodes.map((n) => (
                <line key={n.id} x1={n.x} y1={n.y} x2={n.x} y2="150" stroke="#64748B" strokeWidth="3" />
              ))}
            </>
          )}

          {topology === "star" &&
            nodes
              .filter((n) => n.id !== "HUB")
              .map((n) => {
                const broken = faultActive && n.id === "B";
                return (
                  <line
                    key={n.id}
                    x1="285"
                    y1="150"
                    x2={n.x}
                    y2={n.y}
                    stroke={broken ? "#FB7185" : "#38BDF8"}
                    strokeWidth="3.5"
                    strokeDasharray={broken ? "6 6" : undefined}
                  />
                );
              })}

          {topology === "ring" &&
            (["A", "B", "C", "D"] as const).map((id, idx) => {
              const nextId = ["A", "B", "C", "D"][(idx + 1) % 4];
              const a = getNode(id);
              const b = getNode(nextId);
              const broken = faultActive && id === "B" && nextId === "C";
              return (
                <line
                  key={`${id}-${nextId}`}
                  x1={a.x}
                  y1={a.y}
                  x2={b.x}
                  y2={b.y}
                  stroke={broken ? "#FB7185" : "#38BDF8"}
                  strokeWidth="3.5"
                  strokeDasharray={broken ? "6 6" : undefined}
                />
              );
            })}

          {topology === "mesh" &&
            nodes.flatMap((a, i) =>
              nodes.slice(i + 1).map((b) => {
                const broken = faultActive && ((a.id === "A" && b.id === "D") || (a.id === "D" && b.id === "A"));
                return (
                  <line
                    key={`${a.id}-${b.id}`}
                    x1={a.x}
                    y1={a.y}
                    x2={b.x}
                    y2={b.y}
                    stroke={broken ? "#FB7185" : "#22D3EE"}
                    strokeOpacity={broken ? 0.9 : 0.65}
                    strokeWidth={broken ? 3.5 : 2.8}
                    strokeDasharray={broken ? "6 6" : undefined}
                  />
                );
              })
            )}

          {/* Nodes */}
          {nodes.map((n) => {
            const isHub = n.id === "HUB";
            const isSender = n.id === sender;
            const isReceiver = n.id === receiver;
            return (
              <g key={n.id}>
                <circle
                  cx={n.x}
                  cy={n.y}
                  r={isHub ? 34 : 26}
                  fill={isHub ? "#1E3A8A" : isSender ? "#0891B2" : isReceiver ? "#059669" : "#0F172A"}
                  stroke={isSender ? "#67E8F9" : isReceiver ? "#6EE7B7" : "#38BDF8"}
                  strokeWidth={isSender || isReceiver || isHub ? 3.5 : 2}
                />
                <text
                  x={n.x}
                  y={n.y + 4}
                  textAnchor="middle"
                  fill="#F8FAFC"
                  fontSize={isHub ? 12 : 11}
                  fontWeight="700"
                >
                  {n.label}
                </text>
              </g>
            );
          })}

          {/* Animated Packet */}
          {activePoint && (
            <g>
              <circle
                cx={activePoint.x}
                cy={activePoint.y}
                r="11"
                fill="#FACC15"
                stroke="#FFFFFF"
                strokeWidth="2.5"
                style={{ transition: "all 0.55s ease-in-out" }}
              />
            </g>
          )}
        </svg>
      </div>

      <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="flex flex-wrap items-center gap-3 text-xs">
          <label className="flex items-center gap-2 text-slate-300">
            Sender
            <select
              value={sender}
              onChange={(e) => setSender(e.target.value)}
              className="rounded-lg border border-white/15 bg-navy-900 px-2.5 py-1.5 text-white"
            >
              {selectableNodes.map((id) => (
                <option key={id} value={id}>
                  {getNode(id).label}
                </option>
              ))}
            </select>
          </label>
          <label className="flex items-center gap-2 text-slate-300">
            Receiver
            <select
              value={receiver}
              onChange={(e) => setReceiver(e.target.value)}
              className="rounded-lg border border-white/15 bg-navy-900 px-2.5 py-1.5 text-white"
            >
              {selectableNodes.map((id) => (
                <option key={id} value={id}>
                  {getNode(id).label}
                </option>
              ))}
            </select>
          </label>
        </div>
        <button
          type="button"
          onClick={sendPacket}
          className="sm:ml-auto inline-flex items-center justify-center gap-2 bg-gold px-5 py-2 font-ui text-xs font-semibold text-slatebrand-950 hover:bg-ivory-50 transition-colors"
        >
          <Play className="h-3.5 w-3.5" />
          Send Data Packet
        </button>
      </div>
    </SimulationContainer>
  );
};
