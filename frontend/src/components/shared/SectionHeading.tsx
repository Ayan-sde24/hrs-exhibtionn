import React from "react";

interface SectionHeadingProps {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  align?: "left" | "center";
  dark?: boolean;
}

export const SectionHeading: React.FC<SectionHeadingProps> = ({
  eyebrow,
  title,
  subtitle,
  align = "left",
  dark = false,
}) => {
  return (
    <div className={align === "center" ? "mx-auto max-w-2xl text-center" : "max-w-2xl"}>
      {eyebrow && (
        <p
          className={`kicker mb-3 flex items-center gap-3 ${
            align === "center" ? "justify-center" : ""
          } ${dark ? "text-gold" : "text-terracotta"}`}
        >
          <span className={`h-px w-6 ${dark ? "bg-gold/60" : "bg-terracotta/60"}`} />
          {eyebrow}
        </p>
      )}
      <h2
        className={`font-serif text-3xl font-normal leading-[1.15] tracking-tight sm:text-4xl lg:text-[2.65rem] ${
          dark ? "text-ivory-50" : "text-slatebrand"
        }`}
      >
        {title}
      </h2>
      {subtitle && (
        <p
          className={`mt-4 text-base leading-relaxed sm:text-[17px] ${
            dark ? "text-ivory-200/80" : "text-charcoal/75"
          }`}
        >
          {subtitle}
        </p>
      )}
    </div>
  );
};
