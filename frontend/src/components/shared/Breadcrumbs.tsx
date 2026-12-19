import React from "react";
import { Link } from "react-router-dom";

export interface Crumb {
  label: string;
  to?: string;
}

export const Breadcrumbs: React.FC<{ items: Crumb[]; dark?: boolean }> = ({
  items,
  dark = false,
}) => (
  <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-2 font-mono text-[11px] uppercase tracking-[0.08em]">
    {items.map((item, idx) => (
      <React.Fragment key={`${item.label}-${idx}`}>
        {idx > 0 && (
          <span className={dark ? "text-ivory-200/35" : "text-charcoal/35"}>/</span>
        )}
        {item.to ? (
          <Link
            to={item.to}
            className={`transition-colors ${
              dark
                ? "text-ivory-200/75 hover:text-gold"
                : "text-charcoal/65 hover:text-terracotta"
            }`}
          >
            {item.label}
          </Link>
        ) : (
          <span className={dark ? "text-gold" : "text-slatebrand font-medium"}>
            {item.label}
          </span>
        )}
      </React.Fragment>
    ))}
  </nav>
);
