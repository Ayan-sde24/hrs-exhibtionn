import React from "react";
import { resolveMediaUrl } from "../../api/client";

interface BrandMarkProps {
  logoUrl?: string;
  size?: "sm" | "md" | "lg";
  dark?: boolean;
}

export const BrandMark: React.FC<BrandMarkProps> = ({ logoUrl, size = "md", dark = false }) => {
  const dims =
    size === "sm" ? "h-8 w-8 text-[11px]" : size === "lg" ? "h-12 w-12 text-base" : "h-10 w-10 text-xs";

  if (logoUrl) {
    return (
      <img
        src={resolveMediaUrl(logoUrl)}
        alt="Holy Rock School official emblem"
        className={`${dims} object-contain ${dark ? "bg-ivory-50 p-0.5" : "bg-transparent"}`}
      />
    );
  }

  return (
    <div
      title="Upload the official Holy Rock School logo in Admin Settings"
      className={`${dims} flex shrink-0 items-center justify-center border font-serif font-semibold tracking-[0.08em] select-none ${
        dark
          ? "border-gold/50 bg-slatebrand-900 text-gold"
          : "border-slatebrand/25 bg-slatebrand text-ivory-50"
      }`}
    >
      HR
    </div>
  );
};
