import React from "react";
import { RotateCcw } from "lucide-react";

interface SimulationContainerProps {
  title: string;
  description?: string;
  badge?: string;
  onReset?: () => void;
  children: React.ReactNode;
  explanation?: string;
}

export const SimulationContainer: React.FC<SimulationContainerProps> = ({
  title,
  description,
  badge = "Interactive Model",
  onReset,
  children,
  explanation,
}) => (
  <div className="overflow-hidden border border-slatebrand-700 bg-slatebrand-950 text-ivory-100">
    <div className="flex flex-col gap-3 border-b border-ivory-50/15 bg-slatebrand px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-gold">
          {badge}
        </p>
        <h3 className="mt-1 font-serif text-xl font-normal text-ivory-50">{title}</h3>
        {description && <p className="mt-0.5 text-xs text-ivory-200/75">{description}</p>}
      </div>
      {onReset && (
        <button
          type="button"
          onClick={onReset}
          className="inline-flex shrink-0 items-center justify-center gap-1.5 border border-ivory-50/25 px-3.5 py-2 font-mono text-[11px] uppercase tracking-[0.08em] text-ivory-100 hover:border-gold hover:text-gold transition-colors"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Reset
        </button>
      )}
    </div>

    <div className="p-4 sm:p-6">{children}</div>

    {explanation && (
      <div className="border-t border-ivory-50/15 bg-slatebrand-900 px-5 py-3.5 text-xs leading-relaxed text-ivory-200/85">
        <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-gold mr-2">
          Observation:
        </span>
        {explanation}
      </div>
    )}
  </div>
);
