import React, { useState } from "react";
import { Lock, ShieldAlert, ShieldCheck } from "lucide-react";
import { SimulationContainer } from "./SimulationContainer";

type Category = "Legitimate Mail" | "Spam" | "Phishing" | "Ransomware" | "Trojan";

const BINS: Array<{ name: Category; color: string }> = [
  { name: "Legitimate Mail", color: "border-emerald-400/50 bg-emerald-500/15 text-emerald-200" },
  { name: "Spam", color: "border-amber-400/50 bg-amber-500/15 text-amber-200" },
  { name: "Phishing", color: "border-orange-400/50 bg-orange-500/15 text-orange-200" },
  { name: "Ransomware", color: "border-rose-400/50 bg-rose-500/15 text-rose-200" },
  { name: "Trojan", color: "border-fuchsia-400/50 bg-fuchsia-500/15 text-fuchsia-200" },
];

const SAMPLES = [
  "Dear parents, the exhibition schedule will be shared at school tomorrow.",
  "CONGRATULATIONS! Claim your FREE lottery prize now — limited offer!",
  "Urgent: verify your bank password immediately at this fake login link.",
  "Your files are encrypted! Pay ransom to unlock your computer.",
  "Download free game crack setup.exe hidden tool attached inside.",
];

function classifyMessage(text: string): { category: Category; reason: string } {
  const t = text.toLowerCase();
  if (/ransom|encrypt|unlock your|bitcoin|decrypt key/.test(t)) {
    return {
      category: "Ransomware",
      reason: "Matched ransomware warning signals (file locking / payment demand).",
    };
  }
  if (/crack|keygen|\.exe|disguised|hidden tool|free hacked/.test(t)) {
    return {
      category: "Trojan",
      reason: "Matched Trojan warning cues (suspicious executable disguised as useful software).",
    };
  }
  if (/password|verify your|login link|urgent.*account|bank.*pin|otp/.test(t)) {
    return {
      category: "Phishing",
      reason: "Matched phishing indicators (urgency + credential request / suspicious link).",
    };
  }
  if (/free.*prize|lottery|win big|claim now|limited offer|jackpot|bonus/.test(t)) {
    return {
      category: "Spam",
      reason: "Matched promotional spam phrases (unsolicited prize / bulk marketing language).",
    };
  }
  return {
    category: "Legitimate Mail",
    reason: "No suspicious educational rule triggers detected — routed safely to Inbox.",
  };
}

function scorePassword(pwd: string): { score: number; label: string; tips: string[] } {
  const tips: string[] = [];
  let score = 0;
  if (pwd.length >= 12) score += 2;
  else if (pwd.length >= 8) score += 1;
  else tips.push("Use at least 12 characters.");
  if (/[A-Z]/.test(pwd) && /[a-z]/.test(pwd)) score += 1;
  else tips.push("Mix uppercase and lowercase letters.");
  if (/\d/.test(pwd)) score += 1;
  else tips.push("Include numbers.");
  if (/[^A-Za-z0-9]/.test(pwd)) score += 1;
  else tips.push("Add a symbol (e.g., !, @, #).");
  const label = score >= 5 ? "Strong" : score >= 3 ? "Moderate" : "Weak";
  return { score, label, tips };
}

export const CyberSecuritySimulator: React.FC<{
  title?: string;
  description?: string;
  config?: { mode?: "sorting-gate" | "awareness" };
}> = ({ title, description, config }) => {
  const [text, setText] = useState(SAMPLES[2]);
  const [result, setResult] = useState<{ category: Category; reason: string }>(() =>
    classifyMessage(SAMPLES[2])
  );
  const [password, setPassword] = useState("");
  const showPasswordLab = config?.mode === "awareness";
  const pwdEval = scorePassword(password);

  const runClassify = (msg?: string) => {
    const val = msg ?? text;
    if (msg !== undefined) setText(msg);
    setResult(classifyMessage(val));
  };

  return (
    <SimulationContainer
      title={title || "Educational Cyber Safety Sorting Gate"}
      description={
        description ||
        "Simplified rule-based classifier demonstrating safe sorting of messages. Contains zero real malware."
      }
      badge={showPasswordLab ? "Cyber Hygiene Lab" : "Sorting Gate"}
      onReset={() => {
        setText(SAMPLES[2]);
        setResult(classifyMessage(SAMPLES[2]));
        setPassword("");
      }}
      explanation={result.reason}
    >
      <div className="mb-3 flex flex-wrap gap-2">
        {SAMPLES.map((s, i) => (
          <button
            key={i}
            type="button"
            onClick={() => runClassify(s)}
            className="rounded-lg border border-white/10 bg-white/5 px-2.5 py-1.5 text-[11px] font-medium text-slate-200 hover:bg-white/10"
          >
            Sample {i + 1}
          </button>
        ))}
      </div>

      <div className="flex flex-col gap-2 sm:flex-row">
        <textarea
          rows={2}
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Type a safe sample message to inspect..."
          className="flex-1 rounded-xl border border-white/15 bg-navy-900 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 outline-none focus:border-sky-400"
        />
        <button
          type="button"
          onClick={() => runClassify()}
          className="shrink-0 bg-gold px-5 py-2.5 font-ui text-xs font-semibold text-slatebrand-950 hover:bg-ivory-50 transition-colors"
        >
          Sort Message
        </button>
      </div>

      {/* Paper-flap sorting bins */}
      <div className="mt-5 grid gap-2.5 sm:grid-cols-5">
        {BINS.map((bin) => {
          const active = result.category === bin.name;
          return (
            <div
              key={bin.name}
              className={`rounded-xl border p-3 text-center transition-all ${
                active
                  ? `${bin.color} ring-2 ring-white/40 scale-[1.03]`
                  : "border-white/10 bg-navy-900/60 text-slate-500"
              }`}
            >
              {active ? (
                bin.name === "Legitimate Mail" ? (
                  <ShieldCheck className="mx-auto h-5 w-5" />
                ) : (
                  <ShieldAlert className="mx-auto h-5 w-5" />
                )
              ) : (
                <div className="mx-auto h-5 w-5 rounded-full border border-dashed border-slate-600" />
              )}
              <p className="mt-1.5 text-[11px] font-bold">{bin.name}</p>
            </div>
          );
        })}
      </div>

      {showPasswordLab && (
        <div className="mt-5 rounded-xl border border-white/10 bg-navy-900/80 p-4">
          <div className="flex items-center gap-2 text-xs font-bold text-sky-300">
            <Lock className="h-4 w-4" />
            Local Password Strength Checker (never leaves your browser)
          </div>
          <input
            type="text"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Try typing a fictional test passphrase..."
            className="mt-2.5 w-full rounded-lg border border-white/15 bg-navy-950 px-3 py-2 text-sm text-white outline-none focus:border-sky-400"
          />
          <div className="mt-3 flex items-center gap-3">
            <div className="h-2 flex-1 overflow-hidden rounded-full bg-slate-800">
              <div
                className={`h-full transition-all ${
                  pwdEval.score >= 5
                    ? "bg-emerald-400"
                    : pwdEval.score >= 3
                      ? "bg-amber-400"
                      : "bg-rose-400"
                }`}
                style={{ width: `${Math.min(100, (pwdEval.score / 5) * 100)}%` }}
              />
            </div>
            <span className="text-xs font-bold text-slate-200">{password ? pwdEval.label : "Enter sample"}</span>
          </div>
          {password && pwdEval.tips.length > 0 && (
            <ul className="mt-2 list-disc pl-5 text-[11px] text-slate-400">
              {pwdEval.tips.map((t) => (
                <li key={t}>{t}</li>
              ))}
            </ul>
          )}
        </div>
      )}
    </SimulationContainer>
  );
};
