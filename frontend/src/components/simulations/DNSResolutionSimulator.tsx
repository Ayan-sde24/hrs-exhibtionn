import React, { useState } from "react";
import { ArrowDown, Globe, Search } from "lucide-react";
import { SimulationContainer } from "./SimulationContainer";

const SAMPLE_URLS = [
  { url: "https://holyrockschool.org/exhibition", protocol: "https", domain: "holyrockschool.org", tld: ".org", path: "/exhibition", ip: "192.0.2.42 (example)" },
  { url: "https://example.edu/science/lab", protocol: "https", domain: "example.edu", tld: ".edu", path: "/science/lab", ip: "198.51.100.18 (example)" },
  { url: "http://portal.example.com/news", protocol: "http", domain: "portal.example.com", tld: ".com", path: "/news", ip: "203.0.113.7 (example)" },
];

export const DNSResolutionSimulator: React.FC<{ title?: string; description?: string }> = ({
  title,
  description,
}) => {
  const [selected, setSelected] = useState(0);
  const [step, setStep] = useState(0);

  const item = SAMPLE_URLS[selected];
  const steps = [
    { label: "1. Browser Cache", detail: `Checks if "${item.domain}" IP is already cached locally.` },
    { label: "2. Recursive DNS Resolver", detail: `Forwards query to ISP / public DNS resolver.` },
    { label: "3. Root & TLD Server", detail: `Root server directs resolver to the "${item.tld}" Top-Level Domain server.` },
    { label: "4. Authoritative DNS", detail: `Returns illustrative IP ${item.ip} for ${item.domain}.` },
    { label: "5. Web Server Response", detail: `Browser requests path "${item.path}" and renders the webpage.` },
  ];

  const run = () => {
    setStep(1);
    let current = 1;
    const id = setInterval(() => {
      current += 1;
      setStep(current);
      if (current >= steps.length) clearInterval(id);
    }, 550);
  };

  return (
    <SimulationContainer
      title={title || "Interactive URL Anatomy & DNS Resolution"}
      description={description || "Inspect URL parts and step through how DNS maps domain names to IP addresses."}
      badge="DNS & URLs"
      onReset={() => { setSelected(0); setStep(0); }}
      explanation="IP addresses shown are RFC 5737 documentation examples for safe educational demonstration."
    >
      <div className="mb-4 flex flex-wrap gap-2">
        {SAMPLE_URLS.map((s, idx) => (
          <button
            key={s.url}
            type="button"
            onClick={() => { setSelected(idx); setStep(0); }}
            className={`rounded-lg px-3 py-1.5 text-xs font-mono transition-colors ${
              selected === idx ? "bg-accent-cyan text-navy-950 font-bold" : "bg-white/5 text-slate-300 hover:bg-white/10"
            }`}
          >
            {s.domain}{s.path}
          </button>
        ))}
      </div>

      {/* URL Anatomy */}
      <div className="mb-5 grid gap-2 rounded-xl border border-white/10 bg-navy-900/80 p-4 sm:grid-cols-3">
        <div className="rounded-lg bg-sky-500/15 p-3 ring-1 ring-sky-400/30">
          <p className="text-[10px] font-bold uppercase tracking-wider text-sky-300">Protocol (Scheme)</p>
          <p className="mt-1 font-mono text-sm font-bold text-white">{item.protocol}://</p>
        </div>
        <div className="rounded-lg bg-indigo-500/15 p-3 ring-1 ring-indigo-400/30">
          <p className="text-[10px] font-bold uppercase tracking-wider text-indigo-300">Domain Name</p>
          <p className="mt-1 font-mono text-sm font-bold text-white">{item.domain}</p>
        </div>
        <div className="rounded-lg bg-emerald-500/15 p-3 ring-1 ring-emerald-400/30">
          <p className="text-[10px] font-bold uppercase tracking-wider text-emerald-300">Resource Path</p>
          <p className="mt-1 font-mono text-sm font-bold text-white">{item.path}</p>
        </div>
      </div>

      <div className="space-y-2">
        {steps.map((st, idx) => {
          const active = step >= idx + 1;
          return (
            <React.Fragment key={st.label}>
              <div
                className={`flex items-start gap-3 rounded-xl border px-4 py-3 transition-all ${
                  active
                    ? "border-sky-400/50 bg-sky-500/15 text-white"
                    : "border-white/10 bg-navy-900/50 text-slate-400"
                }`}
              >
                <div className={`mt-0.5 rounded-md p-1.5 ${active ? "bg-sky-400 text-navy-950" : "bg-white/10"}`}>
                  {idx === steps.length - 1 ? <Globe className="h-3.5 w-3.5" /> : <Search className="h-3.5 w-3.5" />}
                </div>
                <div>
                  <p className="text-xs font-bold">{st.label}</p>
                  <p className="text-xs opacity-85">{st.detail}</p>
                </div>
              </div>
              {idx < steps.length - 1 && (
                <div className="flex justify-center">
                  <ArrowDown className={`h-3.5 w-3.5 ${active ? "text-sky-400" : "text-slate-600"}`} />
                </div>
              )}
            </React.Fragment>
          );
        })}
      </div>

      <div className="mt-4 flex justify-end">
        <button
          type="button"
          onClick={run}
          className="bg-gold px-5 py-2 font-ui text-xs font-semibold text-slatebrand-950 hover:bg-ivory-50 transition-colors"
        >
          Resolve Domain Name
        </button>
      </div>
    </SimulationContainer>
  );
};
