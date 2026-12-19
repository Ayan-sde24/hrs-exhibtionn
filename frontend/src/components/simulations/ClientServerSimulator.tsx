import React, { useState } from "react";
import { ArrowLeft, ArrowRight, Globe, Lock, Mail, Server, Unlock, Upload } from "lucide-react";
import { SimulationContainer } from "./SimulationContainer";

type ProtocolKey = "HTTP" | "HTTPS" | "FTP" | "SMTP";

const PROTOCOLS: Record<
  ProtocolKey,
  {
    port: number;
    encrypted: boolean;
    req: string;
    res: string;
    wireSample: string;
    explain: string;
  }
> = {
  HTTP: {
    port: 80,
    encrypted: false,
    req: "GET /index.html HTTP/1.1",
    res: "200 OK (text/html)",
    wireSample: "GET /login?user=student (PLAINTEXT — readable on wire)",
    explain: "HTTP transfers web pages over port 80 without encryption. Avoid entering passwords on plain HTTP sites.",
  },
  HTTPS: {
    port: 443,
    encrypted: true,
    req: "TLS Handshake → GET /portal HTTP/2",
    res: "200 OK (Encrypted via SSL/TLS)",
    wireSample: "9f8c 42a1 e7b3 09d4 ... (Encrypted TLS ciphertext)",
    explain: "HTTPS wraps HTTP inside SSL/TLS on port 443 so eavesdroppers only see encrypted bytes.",
  },
  FTP: {
    port: 21,
    encrypted: false,
    req: "STOR exhibition-chart.pdf",
    res: "226 Transfer Complete",
    wireSample: "Binary/ASCII file stream over TCP data channel",
    explain: "FTP transfers files between client and server computers using separate control (21) and data channels.",
  },
  SMTP: {
    port: 25,
    encrypted: true,
    req: "MAIL FROM → RCPT TO → DATA",
    res: "250 OK: Message queued",
    wireSample: "Outgoing email headers & body routed to mail server",
    explain: "SMTP is the standard protocol used by mail clients and servers to send outgoing emails.",
  },
};

export const ClientServerSimulator: React.FC<{ title?: string; description?: string }> = ({
  title,
  description,
}) => {
  const [proto, setProto] = useState<ProtocolKey>("HTTPS");
  const [step, setStep] = useState(0); // 0 idle, 1 req, 2 processing, 3 res
  const info = PROTOCOLS[proto];

  const runExchange = () => {
    setStep(1);
    setTimeout(() => setStep(2), 700);
    setTimeout(() => setStep(3), 1400);
  };

  const reset = () => {
    setProto("HTTPS");
    setStep(0);
  };

  return (
    <SimulationContainer
      title={title || "Interactive Client-Server Request-Response"}
      description={description || "Compare HTTP, HTTPS (SSL/TLS), FTP, and SMTP communication flows."}
      badge="Web Protocols"
      onReset={reset}
      explanation={info.explain}
    >
      <div className="mb-5 flex flex-wrap gap-2">
        {(Object.keys(PROTOCOLS) as ProtocolKey[]).map((p) => (
          <button
            key={p}
            type="button"
            onClick={() => {
              setProto(p);
              setStep(0);
            }}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-bold transition-colors ${
              proto === p
                ? "bg-accent-cyan text-navy-950"
                : "bg-white/5 text-slate-300 hover:bg-white/10"
            }`}
          >
            {p === "FTP" ? <Upload className="h-3.5 w-3.5" /> : p === "SMTP" ? <Mail className="h-3.5 w-3.5" /> : <Globe className="h-3.5 w-3.5" />}
            {p}
            <span className="opacity-70 font-mono">:{PROTOCOLS[p].port}</span>
          </button>
        ))}
      </div>

      <div className="grid gap-4 rounded-xl border border-white/10 bg-navy-900/80 p-5 sm:grid-cols-3 sm:items-center">
        <div className="rounded-xl border border-sky-400/30 bg-navy-950 p-4 text-center">
          <Globe className="mx-auto h-8 w-8 text-sky-300" />
          <p className="mt-2 font-display text-sm font-bold text-white">Client / Browser</p>
          <p className="mt-1 text-[11px] font-mono text-slate-400">{step >= 1 ? info.req : "Ready to request"}</p>
        </div>

        <div className="space-y-3 text-center">
          <div className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-bold ${
            info.encrypted ? "bg-emerald-500/20 text-emerald-300" : "bg-amber-500/20 text-amber-300"
          }`}>
            {info.encrypted ? <Lock className="h-3 w-3" /> : <Unlock className="h-3 w-3" />}
            {info.encrypted ? "Encrypted Channel" : "Unencrypted Plaintext"}
          </div>
          <div className="flex flex-col items-center gap-1.5">
            <div className={`flex items-center gap-1.5 text-xs font-semibold ${step >= 1 ? "text-sky-300" : "text-slate-500"}`}>
              <span>Request</span>
              <ArrowRight className="h-4 w-4" />
            </div>
            <div className="w-full rounded-lg border border-white/10 bg-navy-950 px-2.5 py-2 font-mono text-[10px] text-slate-300">
              {info.wireSample}
            </div>
            <div className={`flex items-center gap-1.5 text-xs font-semibold ${step >= 3 ? "text-emerald-300" : "text-slate-500"}`}>
              <ArrowLeft className="h-4 w-4" />
              <span>{step >= 3 ? info.res : "Waiting for response"}</span>
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-indigo-400/30 bg-navy-950 p-4 text-center">
          <Server className={`mx-auto h-8 w-8 ${step === 2 ? "text-amber-300 animate-pulse" : "text-indigo-300"}`} />
          <p className="mt-2 font-display text-sm font-bold text-white">Remote Server</p>
          <p className="mt-1 text-[11px] font-mono text-slate-400">
            {step === 0 && `Listening on port ${info.port}`}
            {step === 1 && "Receiving packet..."}
            {step === 2 && "Processing request..."}
            {step === 3 && info.res}
          </p>
        </div>
      </div>

      <div className="mt-4 flex justify-end">
        <button
          type="button"
          onClick={runExchange}
          className="bg-gold px-5 py-2 font-ui text-xs font-semibold text-slatebrand-950 hover:bg-ivory-50 transition-colors"
        >
          Send {proto} Request
        </button>
      </div>
    </SimulationContainer>
  );
};
