import React from "react";

interface FeatureCardProps {
  title: string;
  description: string;
  index?: number;
  icon?: string;
}

export const FeatureCard: React.FC<FeatureCardProps> = ({
  title,
  description,
  index,
}) => (
  <article className="border-t border-slatebrand/20 pt-5">
    {index !== undefined && (
      <span className="font-mono text-[11px] text-terracotta">
        {String(index + 1).padStart(2, "0")}
      </span>
    )}
    <h3 className="mt-2 font-ui text-lg font-semibold text-slatebrand">{title}</h3>
    <p className="mt-2 text-sm leading-relaxed text-charcoal/75">{description}</p>
  </article>
);
