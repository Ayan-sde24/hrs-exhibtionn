import React, { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { QRCodeSVG } from "qrcode.react";
import { Check, Copy, QrCode, X } from "lucide-react";

interface QRCodeModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  url: string;
}

export const QRCodeModal: React.FC<QRCodeModalProps> = ({ open, onClose, title, url }) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard blocked
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-navy-950/75 backdrop-blur-sm"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="relative z-10 w-full max-w-sm rounded-2xl bg-white p-6 text-center shadow-2xl border border-slate-200"
          >
            <button
              type="button"
              onClick={onClose}
              aria-label="Close QR modal"
              className="absolute right-4 top-4 rounded-lg p-1 text-slate-400 hover:bg-slate-100"
            >
              <X className="h-4 w-4" />
            </button>
            <div className="mx-auto mb-3 inline-flex h-10 w-10 items-center justify-center rounded-xl bg-sky-50 text-accent-blue">
              <QrCode className="h-5 w-5" />
            </div>
            <h3 className="font-display text-lg font-bold text-navy-900">Share Project QR</h3>
            <p className="mt-1 text-xs text-slate-500">{title}</p>

            <div className="mx-auto my-5 inline-flex rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
              <QRCodeSVG value={url} size={184} level="M" includeMargin />
            </div>

            <div className="flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 p-2 text-left">
              <input
                type="text"
                readOnly
                value={url}
                className="min-w-0 flex-1 bg-transparent text-xs font-mono text-slate-700 outline-none"
              />
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex shrink-0 items-center gap-1 rounded-md bg-navy-900 px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-navy-800"
              >
                {copied ? <Check className="h-3.5 w-3.5 text-emerald-300" /> : <Copy className="h-3.5 w-3.5" />}
                {copied ? "Copied" : "Copy"}
              </button>
            </div>
            <p className="mt-3 text-[11px] text-slate-500">
              Scan this code at the exhibition booth to open this project page directly on mobile.
            </p>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
