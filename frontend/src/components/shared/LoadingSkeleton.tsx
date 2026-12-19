import React from "react";

export const LoadingSkeleton: React.FC<{ rows?: number; className?: string }> = ({
  rows = 3,
  className = "",
}) => (
  <div className={`space-y-4 ${className}`} role="status" aria-label="Loading content">
    {Array.from({ length: rows }).map((_, i) => (
      <div
        key={i}
        className="h-24 w-full animate-pulse rounded-2xl bg-slate-200/70"
      />
    ))}
  </div>
);

export const PageLoader: React.FC = () => (
  <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
    <div className="h-10 w-64 animate-pulse rounded-lg bg-slate-200/80 mb-6" />
    <div className="h-5 w-96 max-w-full animate-pulse rounded bg-slate-200/60 mb-10" />
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {[1, 2, 3].map((k) => (
        <div key={k} className="h-64 animate-pulse rounded-2xl bg-slate-200/70" />
      ))}
    </div>
  </div>
);
