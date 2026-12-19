import React from "react";

interface MediaPlaceholderProps {
  label?: string;
  sublabel?: string;
  variant?: "network" | "security" | "code" | "school" | "default";
  className?: string;
}

export const MediaPlaceholder: React.FC<MediaPlaceholderProps> = ({
  label = "Photograph awaiting archival upload",
  sublabel = "Upload verified school photography via Administration",
  variant = "default",
  className = "aspect-[16/10]",
}) => {
  const isDark = variant === "network" || variant === "security" || variant === "code";

  return (
    <div
      className={`relative flex flex-col items-center justify-center overflow-hidden px-6 py-8 text-center ${
        isDark
          ? "bg-slatebrand-900 text-ivory-200 border border-ivory-50/10"
          : "bg-ivory-200/75 text-charcoal border border-ivory-300"
      } ${className}`}
    >
      {/* Subtle architectural crosshairs */}
      <div
        className={`absolute inset-4 border ${
          isDark ? "border-gold/15" : "border-slatebrand/10"
        }`}
      />
      <div className="relative z-10 max-w-xs space-y-1.5">
        <p
          className={`font-serif text-base italic ${
            isDark ? "text-ivory-100" : "text-slatebrand"
          }`}
        >
          {label}
        </p>
        {sublabel && (
          <p
            className={`font-mono text-[10px] uppercase tracking-[0.1em] leading-relaxed ${
              isDark ? "text-ivory-200/55" : "text-charcoal/55"
            }`}
          >
            {sublabel}
          </p>
        )}
      </div>
    </div>
  );
};
