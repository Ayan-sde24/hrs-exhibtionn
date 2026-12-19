import React, { useState } from "react";
import { SimulationContainer } from "./SimulationContainer";

export const JavaControlFlowSimulator: React.FC<{ title?: string; description?: string }> = ({
  title,
  description,
}) => {
  const [marks, setMarks] = useState(82);
  const [errorMode, setErrorMode] = useState<"none" | "syntax" | "logical">("none");
  const [mathA, setMathA] = useState(9);
  const [mathB, setMathB] = useState(16);

  const matchedBranch =
    errorMode === "logical"
      ? marks >= 40
        ? "if (marks >= 40) → \"Distinction\" (BUG! Wrong label!)"
        : "else → \"Needs Practice\""
      : marks >= 90
        ? "if (marks >= 90) → \"Grade A+ (Distinction)\""
        : marks >= 75
          ? "else if (marks >= 75) → \"Grade A\""
          : marks >= 50
            ? "else if (marks >= 50) → \"Grade B\""
            : "else → \"Needs Improvement\"";

  const codeLines = [
    { line: 1, text: `int marks = sc.nextInt(); // value: ${marks}`, active: errorMode !== "syntax" },
    {
      line: 2,
      text: errorMode === "syntax" ? "if (marks >= 90)  // missing semicolon below!" : "if (marks >= 90) {",
      active: errorMode === "none" && marks >= 90,
    },
    {
      line: 3,
      text:
        errorMode === "syntax"
          ? '  System.out.println("Grade A+")   // ✕ Syntax Error: ";" expected'
          : errorMode === "logical"
            ? '  grade = (marks >= 40) ? "Distinction" : "Needs Practice"; // Logical bug!'
            : '  grade = "Grade A+";',
      active: errorMode === "logical" || (errorMode === "none" && marks >= 90),
    },
    { line: 4, text: "} else if (marks >= 75) {", active: errorMode === "none" && marks >= 75 && marks < 90 },
    { line: 5, text: '  grade = "Grade A";', active: errorMode === "none" && marks >= 75 && marks < 90 },
    { line: 6, text: "} else if (marks >= 50) {", active: errorMode === "none" && marks >= 50 && marks < 75 },
    { line: 7, text: '  grade = "Grade B";', active: errorMode === "none" && marks >= 50 && marks < 75 },
    { line: 8, text: "} else {", active: errorMode === "none" && marks < 50 },
    { line: 9, text: '  grade = "Needs Improvement";', active: errorMode === "none" && marks < 50 },
    { line: 10, text: "}", active: false },
  ];

  const reset = () => {
    setMarks(82);
    setErrorMode("none");
    setMathA(9);
    setMathB(16);
  };

  return (
    <SimulationContainer
      title={title || "Interactive Java Control Flow & Math Explorer"}
      description={description || "Adjust Scanner input, toggle Syntax vs Logical errors, and test java.lang.Math methods."}
      badge="Java Control Flow"
      onReset={reset}
      explanation={
        errorMode === "syntax"
          ? "Syntax errors break Java's grammar rules—javac refuses to compile until you fix the missing semicolon."
          : errorMode === "logical"
            ? "Logical errors compile cleanly and run without crashing, yet produce incorrect results because the condition or formula is wrong."
            : `With marks=${marks}, Java skips non-matching branches and executes only: ${matchedBranch}.`
      }
    >
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <label className="flex items-center gap-3 text-xs font-semibold text-slate-200">
          Scanner <code className="text-sky-300">nextInt()</code> marks:
          <span className="rounded bg-sky-500/20 px-2 py-0.5 font-mono text-sky-200">{marks}</span>
          <input
            type="range"
            min={0}
            max={100}
            value={marks}
            onChange={(e) => setMarks(Number(e.target.value))}
            className="w-36 accent-sky-400"
          />
        </label>

        <div className="ml-auto flex flex-wrap gap-1.5 text-xs">
          {(["none", "syntax", "logical"] as const).map((mode) => (
            <button
              key={mode}
              type="button"
              onClick={() => setErrorMode(mode)}
              className={`rounded-lg px-3 py-1.5 font-semibold capitalize ${
                errorMode === mode
                  ? mode === "none"
                    ? "bg-emerald-500 text-navy-950"
                    : mode === "syntax"
                      ? "bg-rose-500 text-white"
                      : "bg-amber-400 text-navy-950"
                  : "bg-white/5 text-slate-300 hover:bg-white/10"
              }`}
            >
              {mode === "none" ? "Valid Code" : `${mode} Error`}
            </button>
          ))}
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-12">
        <div className="lg:col-span-7 rounded-xl border border-white/10 bg-navy-900 p-4 font-mono text-xs">
          {codeLines.map((l) => (
            <div
              key={l.line}
              className={`flex gap-3 rounded px-2 py-1 ${
                l.active
                  ? errorMode === "syntax"
                    ? "bg-rose-500/25 text-rose-200"
                    : errorMode === "logical"
                      ? "bg-amber-500/25 text-amber-200"
                      : "bg-emerald-500/20 text-emerald-200 font-semibold"
                  : "text-slate-400"
              }`}
            >
              <span className="w-5 select-none text-right opacity-50">{l.line}</span>
              <span className="whitespace-pre-wrap">{l.text}</span>
            </div>
          ))}
        </div>

        <div className="lg:col-span-5 flex flex-col gap-3">
          <div className={`rounded-xl border p-4 ${
            errorMode === "syntax"
              ? "border-rose-400/50 bg-rose-950/30"
              : errorMode === "logical"
                ? "border-amber-400/50 bg-amber-950/30"
                : "border-emerald-400/40 bg-emerald-950/20"
          }`}>
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-300">
              Execution Output
            </p>
            <p className="mt-1.5 font-mono text-xs font-semibold text-white">
              {errorMode === "syntax"
                ? "Compile Failed: error: ';' expected on line 3"
                : matchedBranch}
            </p>
          </div>

          <div className="rounded-xl border border-white/10 bg-navy-900/80 p-4">
            <p className="mb-2 text-[11px] font-bold uppercase tracking-wider text-sky-300">
              java.lang.Math Sandbox
            </p>
            <div className="mb-3 flex gap-3 text-xs">
              <label className="flex items-center gap-1.5">
                a =
                <input
                  type="number"
                  value={mathA}
                  onChange={(e) => setMathA(Number(e.target.value))}
                  className="w-16 rounded border border-white/15 bg-navy-950 px-2 py-1 font-mono text-white"
                />
              </label>
              <label className="flex items-center gap-1.5">
                b =
                <input
                  type="number"
                  value={mathB}
                  onChange={(e) => setMathB(Number(e.target.value))}
                  className="w-16 rounded border border-white/15 bg-navy-950 px-2 py-1 font-mono text-white"
                />
              </label>
            </div>
            <div className="grid grid-cols-2 gap-2 font-mono text-[11px]">
              <div className="rounded-lg bg-navy-950 p-2">Math.max(a,b) = <span className="text-sky-300">{Math.max(mathA, mathB)}</span></div>
              <div className="rounded-lg bg-navy-950 p-2">Math.min(a,b) = <span className="text-sky-300">{Math.min(mathA, mathB)}</span></div>
              <div className="rounded-lg bg-navy-950 p-2">Math.pow(a,2) = <span className="text-sky-300">{Math.pow(mathA, 2)}</span></div>
              <div className="rounded-lg bg-navy-950 p-2">Math.sqrt(max(b,0)) = <span className="text-sky-300">{Math.sqrt(Math.max(mathB, 0)).toFixed(2)}</span></div>
            </div>
          </div>
        </div>
      </div>
    </SimulationContainer>
  );
};
