import React, { useRef, useState } from "react";
import { Play, Square, Flag, MapPin } from "lucide-react";
import { SimulationContainer } from "./SimulationContainer";

const ROWS = 9;
const COLS = 13;

type Mode = "wall" | "start" | "goal";
type Pos = { r: number; c: number };

const keyOf = (p: Pos) => `${p.r},${p.c}`;

const DEFAULT_WALLS = new Set([
  "1,5", "2,5", "3,5", "4,5", "5,5", "6,5",
  "3,8", "4,8", "5,8", "6,8", "7,8",
]);

export const AStarPathfindingSimulator: React.FC<{ title?: string; description?: string }> = ({
  title,
  description,
}) => {
  const [start, setStart] = useState<Pos>({ r: 4, c: 2 });
  const [goal, setGoal] = useState<Pos>({ r: 4, c: 10 });
  const [walls, setWalls] = useState<Set<string>>(() => new Set(DEFAULT_WALLS));
  const [mode, setMode] = useState<Mode>("wall");
  const [visited, setVisited] = useState<Set<string>>(new Set());
  const [path, setPath] = useState<Set<string>>(new Set());
  const [scores, setScores] = useState<Record<string, { g: number; h: number; f: number }>>({});
  const [running, setRunning] = useState(false);
  const [status, setStatus] = useState("Click cells to toggle obstacles, then press Run A* Search.");
  const timerRef = useRef<number | null>(null);

  const clearRun = () => {
    if (timerRef.current) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
    setRunning(false);
    setVisited(new Set());
    setPath(new Set());
    setScores({});
  };

  const resetAll = () => {
    clearRun();
    setStart({ r: 4, c: 2 });
    setGoal({ r: 4, c: 10 });
    setWalls(new Set(DEFAULT_WALLS));
    setMode("wall");
    setStatus("Grid reset. Click cells to place obstacles or move Start/Goal.");
  };

  const handleCellClick = (r: number, c: number) => {
    if (running) return;
    const k = `${r},${c}`;
    clearRun();
    if (mode === "start") {
      if (k === keyOf(goal) || walls.has(k)) return;
      setStart({ r, c });
    } else if (mode === "goal") {
      if (k === keyOf(start) || walls.has(k)) return;
      setGoal({ r, c });
    } else {
      if (k === keyOf(start) || k === keyOf(goal)) return;
      const next = new Set(walls);
      if (next.has(k)) next.delete(k);
      else next.add(k);
      setWalls(next);
    }
  };

  const runAStar = () => {
    clearRun();
    const h = (p: Pos) => Math.abs(p.r - goal.r) + Math.abs(p.c - goal.c);
    const startK = keyOf(start);
    const goalK = keyOf(goal);

    const open: Pos[] = [start];
    const openSet = new Set<string>([startK]);
    const closed = new Set<string>();
    const cameFrom = new Map<string, string>();
    const gScore: Record<string, number> = { [startK]: 0 };
    const fMap: Record<string, { g: number; h: number; f: number }> = {
      [startK]: { g: 0, h: h(start), f: h(start) },
    };
    const visitOrder: string[] = [];

    let found = false;
    while (open.length > 0) {
      open.sort((a, b) => (fMap[keyOf(a)]?.f ?? Infinity) - (fMap[keyOf(b)]?.f ?? Infinity));
      const cur = open.shift()!;
      const curK = keyOf(cur);
      openSet.delete(curK);
      if (curK === goalK) {
        found = true;
        break;
      }
      closed.add(curK);
      visitOrder.push(curK);

      const dirs = [
        { r: -1, c: 0 },
        { r: 1, c: 0 },
        { r: 0, c: -1 },
        { r: 0, c: 1 },
      ];
      for (const d of dirs) {
        const nr = cur.r + d.r;
        const nc = cur.c + d.c;
        if (nr < 0 || nr >= ROWS || nc < 0 || nc >= COLS) continue;
        const nk = `${nr},${nc}`;
        if (walls.has(nk) || closed.has(nk)) continue;
        const tentativeG = (gScore[curK] ?? Infinity) + 1;
        if (tentativeG < (gScore[nk] ?? Infinity)) {
          cameFrom.set(nk, curK);
          gScore[nk] = tentativeG;
          const hv = h({ r: nr, c: nc });
          fMap[nk] = { g: tentativeG, h: hv, f: tentativeG + hv };
          if (!openSet.has(nk)) {
            open.push({ r: nr, c: nc });
            openSet.add(nk);
          }
        }
      }
    }

    const finalPath: string[] = [];
    if (found) {
      let curK = goalK;
      while (curK) {
        finalPath.unshift(curK);
        const prev = cameFrom.get(curK);
        if (!prev) break;
        curK = prev;
      }
    }

    setScores(fMap);
    setRunning(true);
    let step = 0;
    timerRef.current = window.setInterval(() => {
      if (step < visitOrder.length) {
        const nextVisited = new Set(visitOrder.slice(0, step + 1));
        setVisited(nextVisited);
        step += 1;
      } else {
        if (timerRef.current) window.clearInterval(timerRef.current);
        timerRef.current = null;
        setRunning(false);
        if (found) {
          setPath(new Set(finalPath));
          setStatus(
            `Shortest path found! Explored ${visitOrder.length} nodes; path length = ${finalPath.length - 1} steps (F = G + H).`
          );
        } else {
          setStatus("No path exists — destination is completely blocked by obstacles.");
        }
      }
    }, 35);
  };

  return (
    <SimulationContainer
      title={title || "Interactive A* Path Finding Algorithm"}
      description={description || "Create obstacles, move Start or Destination, and watch A* minimize F = G + H."}
      badge="A* Search"
      onReset={resetAll}
      explanation={status}
    >
      <div className="mb-4 flex flex-wrap items-center gap-2 text-xs">
        <button
          type="button"
          onClick={() => setMode("wall")}
          className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 font-semibold ${mode === "wall" ? "bg-slate-200 text-navy-950" : "bg-white/5 text-slate-300"}`}
        >
          <Square className="h-3.5 w-3.5" /> Obstacles
        </button>
        <button
          type="button"
          onClick={() => setMode("start")}
          className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 font-semibold ${mode === "start" ? "bg-emerald-400 text-navy-950" : "bg-white/5 text-slate-300"}`}
        >
          <MapPin className="h-3.5 w-3.5" /> Move Start
        </button>
        <button
          type="button"
          onClick={() => setMode("goal")}
          className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 font-semibold ${mode === "goal" ? "bg-rose-400 text-navy-950" : "bg-white/5 text-slate-300"}`}
        >
          <Flag className="h-3.5 w-3.5" /> Move Goal
        </button>
        <button
          type="button"
          disabled={running}
          onClick={runAStar}
          className="ml-auto inline-flex items-center gap-1.5 bg-gold px-4 py-1.5 font-ui text-xs font-semibold text-slatebrand-950 hover:bg-ivory-50 transition-colors disabled:opacity-50"
        >
          <Play className="h-3.5 w-3.5" /> Run A* Search
        </button>
      </div>

      <div className="overflow-x-auto pb-2">
        <div
          className="mx-auto grid gap-1"
          style={{ gridTemplateColumns: `repeat(${COLS}, minmax(28px, 1fr))`, maxWidth: "680px" }}
        >
          {Array.from({ length: ROWS }).flatMap((_, r) =>
            Array.from({ length: COLS }).map((__, c) => {
              const k = `${r},${c}`;
              const isStart = r === start.r && c === start.c;
              const isGoal = r === goal.r && c === goal.c;
              const isWall = walls.has(k);
              const isPath = path.has(k);
              const isVisited = visited.has(k);
              const sc = scores[k];
              return (
                <button
                  key={k}
                  type="button"
                  onClick={() => handleCellClick(r, c)}
                  title={sc ? `G=${sc.g}, H=${sc.h}, F=${sc.f}` : `(${r},${c})`}
                  className={`aspect-square rounded-md border text-[9px] font-mono flex items-center justify-center transition-colors ${
                    isStart
                      ? "border-emerald-300 bg-emerald-500 text-white font-bold"
                      : isGoal
                        ? "border-rose-300 bg-rose-500 text-white font-bold"
                        : isWall
                          ? "border-slate-500 bg-slate-700"
                          : isPath
                            ? "border-amber-300 bg-amber-400 text-navy-950 font-bold"
                            : isVisited
                              ? "border-sky-400/50 bg-sky-500/35 text-sky-100"
                              : "border-white/10 bg-navy-900/70 hover:bg-white/10 text-slate-500"
                  }`}
                >
                  {isStart ? "S" : isGoal ? "G" : isPath && sc ? sc.f : isVisited && sc ? sc.f : ""}
                </button>
              );
            })
          )}
        </div>
      </div>

      <div className="mt-3 flex flex-wrap gap-4 text-[11px] text-slate-300">
        <span><strong className="text-sky-300">G-cost:</strong> steps from Start</span>
        <span><strong className="text-sky-300">H-cost:</strong> Manhattan distance to Goal</span>
        <span><strong className="text-sky-300">F-cost:</strong> G + H (numbers shown on cells)</span>
      </div>
    </SimulationContainer>
  );
};
