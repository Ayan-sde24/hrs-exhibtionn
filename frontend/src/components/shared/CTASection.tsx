import React from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";

interface CTASectionProps {
  title: string;
  subtitle?: string;
  primaryText?: string;
  primaryLink?: string;
  secondaryText?: string;
  secondaryLink?: string;
}

export const CTASection: React.FC<CTASectionProps> = ({
  title,
  subtitle,
  primaryText = "Explore Student Projects",
  primaryLink = "/exhibition",
  secondaryText,
  secondaryLink,
}) => (
  <section className="border-t border-ivory-300 bg-ivory-200/55 py-20 sm:py-24">
    <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-10">
      <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
        <div className="max-w-2xl">
          <p className="kicker mb-3 text-terracotta">Invitation</p>
          <h2 className="font-serif text-3xl font-normal leading-[1.15] text-slatebrand sm:text-4xl lg:text-[2.75rem]">
            {title}
          </h2>
          {subtitle && (
            <p className="mt-4 text-base leading-relaxed text-charcoal/75 sm:text-lg">
              {subtitle}
            </p>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-4 shrink-0">
          <Link
            to={primaryLink}
            className="inline-flex items-center gap-2.5 bg-slatebrand px-6 py-3.5 font-ui text-sm font-medium text-ivory-50 hover:bg-terracotta transition-colors"
          >
            {primaryText}
            <ArrowRight className="h-4 w-4" />
          </Link>
          {secondaryText && secondaryLink && (
            <Link
              to={secondaryLink}
              className="border-b border-slatebrand pb-1 font-ui text-sm font-medium text-slatebrand hover:border-terracotta hover:text-terracotta transition-colors"
            >
              {secondaryText}
            </Link>
          )}
        </div>
      </div>
    </div>
  </section>
);
