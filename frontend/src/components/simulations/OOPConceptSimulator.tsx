import React, { useState } from "react";
import { SimulationContainer } from "./SimulationContainer";

type Pillar = "abstraction" | "encapsulation" | "inheritance" | "polymorphism";

const PILLARS: Record<Pillar, { title: string; analogy: string; code: string; explain: string }> = {
  abstraction: {
    title: "Abstraction",
    analogy: "Driving a car: you use the steering wheel and brake without needing to see internal engine cylinders.",
    code: `abstract class Shape {\n  abstract double area();\n}\n\nclass Circle extends Shape {\n  double r = 5;\n  double area() { return 3.14 * r * r; }\n}`,
    explain: "Abstraction hides complex internal logic and exposes only essential operations via abstract classes or interfaces.",
  },
  encapsulation: {
    title: "Encapsulation",
    analogy: "A medicine capsule keeps active ingredients protected inside an outer shell with controlled access.",
    code: `class StudentAccount {\n  private int marks = 0;\n  public void setMarks(int m) {\n    if (m >= 0 && m <= 100) marks = m;\n  }\n  public int getMarks() { return marks; }\n}`,
    explain: "Encapsulation binds data (private fields) and methods together so invalid updates can be blocked safely.",
  },
  inheritance: {
    title: "Inheritance",
    analogy: "A 'Dog' IS-A 'Animal' — it inherits eating/breathing while adding its own bark() behaviour.",
    code: `class Device {\n  void powerOn() { System.out.println("Power ON"); }\n}\n\nclass Laptop extends Device {\n  void compile() { System.out.println("Compiling Java..."); }\n}`,
    explain: "Inheritance allows a subclass (extends) to reuse methods and fields of a parent class.",
  },
  polymorphism: {
    title: "Polymorphism",
    analogy: "One button labelled 'play()' starts a song on a MusicPlayer and a clip on a VideoPlayer.",
    code: `class Printer {\n  void print(String s) { System.out.println(s); }\n  void print(int n) { System.out.println("Count: " + n); }\n}`,
    explain: "Polymorphism lets one method name behave differently based on arguments (overloading) or runtime object type (overriding).",
  },
};

export const OOPConceptSimulator: React.FC<{ title?: string; description?: string }> = ({
  title,
  description,
}) => {
  const [pillar, setPillar] = useState<Pillar>("abstraction");
  const [marksInput, setMarksInput] = useState(88);
  const [savedMarks, setSavedMarks] = useState(88);
  const [encMsg, setEncMsg] = useState("Try setting valid (0–100) or invalid marks to test Encapsulation.");
  const [polyType, setPolyType] = useState<"string" | "int">("string");

  const info = PILLARS[pillar];

  return (
    <SimulationContainer
      title={title || "Interactive Java OOP Four-Pillar Playground"}
      description={description || "Explore Abstraction, Encapsulation, Inheritance, and Polymorphism with live Java demos."}
      badge="Java OOP"
      onReset={() => {
        setPillar("abstraction");
        setMarksInput(88);
        setSavedMarks(88);
        setEncMsg("Reset encapsulation demo.");
      }}
      explanation={info.explain}
    >
      <div className="mb-4 flex flex-wrap gap-2">
        {(Object.keys(PILLARS) as Pillar[]).map((p) => (
          <button
            key={p}
            type="button"
            onClick={() => setPillar(p)}
            className={`rounded-lg px-3.5 py-2 text-xs font-bold capitalize transition-colors ${
              pillar === p ? "bg-accent-cyan text-navy-950" : "bg-white/5 text-slate-300 hover:bg-white/10"
            }`}
          >
            {PILLARS[p].title}
          </button>
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-12">
        <div className="lg:col-span-7 rounded-xl border border-white/10 bg-navy-900 p-4">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-sky-300 mb-2">
            Java Example — {info.title}
          </p>
          <pre className="overflow-x-auto font-mono text-xs leading-relaxed text-slate-100">
            {info.code}
          </pre>
        </div>

        <div className="lg:col-span-5 space-y-3">
          <div className="rounded-xl border border-indigo-400/30 bg-indigo-500/10 p-4">
            <p className="text-[11px] font-bold uppercase tracking-wider text-indigo-300">
              Real-World Analogy
            </p>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-200">{info.analogy}</p>
          </div>

          {pillar === "encapsulation" && (
            <div className="rounded-xl border border-white/10 bg-navy-900/80 p-4 text-xs space-y-2">
              <p className="font-bold text-white">Try setMarks({marksInput}):</p>
              <div className="flex gap-2">
                <input
                  type="number"
                  value={marksInput}
                  onChange={(e) => setMarksInput(Number(e.target.value))}
                  className="w-24 rounded-lg border border-white/15 bg-navy-950 px-2.5 py-1.5 font-mono text-white"
                />
                <button
                  type="button"
                  onClick={() => {
                    if (marksInput >= 0 && marksInput <= 100) {
                      setSavedMarks(marksInput);
                      setEncMsg(`✓ Accepted! private marks updated to ${marksInput}.`);
                    } else {
                      setEncMsg(`✕ Blocked by setter! ${marksInput} is outside valid range 0–100.`);
                    }
                  }}
                  className="rounded-lg bg-sky-500 px-3 py-1.5 font-bold text-navy-950"
                >
                  Apply
                </button>
              </div>
              <p className="text-slate-300">Stored private value: <span className="font-mono text-emerald-300">{savedMarks}</span></p>
              <p className="text-[11px] text-amber-200">{encMsg}</p>
            </div>
          )}

          {pillar === "polymorphism" && (
            <div className="rounded-xl border border-white/10 bg-navy-900/80 p-4 text-xs space-y-2">
              <p className="font-bold text-white">Select Overloaded Call:</p>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setPolyType("string")}
                  className={`rounded-md px-2.5 py-1 font-mono ${polyType === "string" ? "bg-sky-500 text-navy-950 font-bold" : "bg-white/10 text-slate-300"}`}
                >
                  print("Hello")
                </button>
                <button
                  type="button"
                  onClick={() => setPolyType("int")}
                  className={`rounded-md px-2.5 py-1 font-mono ${polyType === "int" ? "bg-sky-500 text-navy-950 font-bold" : "bg-white/10 text-slate-300"}`}
                >
                  print(42)
                </button>
              </div>
              <p className="rounded bg-navy-950 p-2 font-mono text-emerald-300">
                Output: {polyType === "string" ? "Hello" : "Count: 42"}
              </p>
            </div>
          )}
        </div>
      </div>
    </SimulationContainer>
  );
};
