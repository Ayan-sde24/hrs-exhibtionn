import React, { useState } from "react";
import { ArrowRight, Code2, Cpu, FileCode2, Play } from "lucide-react";
import { SimulationContainer } from "./SimulationContainer";

const STAGES = [
  {
    id: 0,
    title: "1. Java Source Code",
    file: "StudentApp.java",
    icon: Code2,
    snippet: `public class StudentApp {\n  public static void main(String[] args) {\n    System.out.println("Hello Exhibition!");\n  }\n}`,
    detail: "Written by the programmer in human-readable Java syntax using keywords, classes, and methods.",
  },
  {
    id: 1,
    title: "2. Java Compiler (javac)",
    file: "javac StudentApp.java",
    icon: Cpu,
    snippet: "Checking syntax, types, semicolons...\n✓ 0 Syntax Errors\n→ Generating platform-independent bytecode",
    detail: "The compiler verifies grammar rules and translates .java source code into .class bytecode.",
  },
  {
    id: 2,
    title: "3. Bytecode (.class)",
    file: "StudentApp.class",
    icon: FileCode2,
    snippet: "CA FE BA BE 00 00 00 3D\ngetstatic java/lang/System.out\nldc \"Hello Exhibition!\"\ninvokevirtual PrintStream.println",
    detail: "Compact, portable intermediate instructions — runs on Windows, macOS, or Linux wherever a JVM exists.",
  },
  {
    id: 3,
    title: "4. JVM Execution",
    file: "java StudentApp",
    icon: Play,
    snippet: "Console Output:\n> Hello Exhibition!\n\nProcess finished with exit code 0",
    detail: "The Java Virtual Machine loads bytecode, interprets/JIT-compiles it for the host CPU, and runs the program.",
  },
];

export const JavaExecutionSimulator: React.FC<{ title?: string; description?: string }> = ({
  title,
  description,
}) => {
  const [active, setActive] = useState(0);
  const current = STAGES[active];

  return (
    <SimulationContainer
      title={title || "Java Source → Bytecode → JVM Workflow"}
      description={description || "Step through how Java achieves Write Once, Run Anywhere (WORA)."}
      badge="JVM Pipeline"
      onReset={() => setActive(0)}
      explanation={current.detail}
    >
      <div className="mb-5 grid gap-2 sm:grid-cols-4">
        {STAGES.map((st, idx) => {
          const Icon = st.icon;
          const selected = idx === active;
          return (
            <button
              key={st.id}
              type="button"
              onClick={() => setActive(idx)}
              className={`flex items-center gap-2 rounded-xl border px-3 py-3 text-left text-xs font-semibold transition-all ${
                selected
                  ? "border-gold bg-gold/20 text-ivory-50"
                  : idx < active
                    ? "border-emerald-400/35 bg-emerald-500/10 text-emerald-200"
                    : "border-white/10 bg-navy-900/70 text-slate-400 hover:bg-white/5"
              }`}
            >
              <Icon className="h-4 w-4 shrink-0" />
              <span className="truncate">{st.title}</span>
            </button>
          );
        })}
      </div>

      <div className="rounded-xl border border-white/10 bg-navy-900 p-4">
        <div className="mb-2 flex items-center justify-between text-[11px] font-mono text-sky-300">
          <span>{current.file}</span>
          <span>Stage {active + 1} / 4</span>
        </div>
        <pre className="overflow-x-auto whitespace-pre-wrap font-mono text-xs leading-relaxed text-slate-100">
          {current.snippet}
        </pre>
      </div>

      <div className="mt-4 flex justify-end gap-2">
        <button
          type="button"
          onClick={() => setActive((prev) => (prev + 1) % STAGES.length)}
          className="inline-flex items-center gap-1.5 bg-gold px-4 py-2 font-ui text-xs font-semibold text-slatebrand-950 hover:bg-ivory-50 transition-colors"
        >
          {active < STAGES.length - 1 ? "Next Stage" : "Restart Pipeline"}
          <ArrowRight className="h-3.5 w-3.5" />
        </button>
      </div>
    </SimulationContainer>
  );
};
