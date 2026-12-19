import React from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { resolveMediaUrl } from "../../api/client";
import type { ClassSummary } from "../../types";
import { MediaPlaceholder } from "./MediaPlaceholder";

export const ClassCard: React.FC<{ cls: ClassSummary }> = ({ cls }) => (
  <Link
    to={`/exhibition/${cls.slug}`}
    className="group flex h-full flex-col border border-ivory-300 bg-white transition-colors hover:border-slatebrand/50"
  >
    <div className="relative aspect-[16/10] overflow-hidden bg-ivory-200">
      {cls.representative_image ? (
        <img
          src={resolveMediaUrl(cls.representative_image)}
          alt={cls.name}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
        />
      ) : (
        <MediaPlaceholder
          label={cls.name}
          sublabel="Exhibition Room Section"
          variant="school"
          className="h-full w-full border-0"
        />
      )}
    </div>

    <div className="flex flex-1 flex-col p-6">
      <div className="flex items-center justify-between gap-2 font-mono text-[10px] uppercase tracking-[0.12em] text-terracotta">
        <span>{cls.short_label || cls.name}</span>
        <span className="text-charcoal/55">
          {cls.group_count} {cls.group_count === 1 ? "Group" : "Groups"} · {cls.project_count}{" "}
          {cls.project_count === 1 ? "Project" : "Projects"}
        </span>
      </div>
      <h3 className="mt-2.5 font-serif text-2xl font-normal text-slatebrand group-hover:text-terracotta transition-colors">
        {cls.name}
      </h3>
      <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-charcoal/75">
        {cls.description}
      </p>

      <div className="mt-auto pt-5 flex items-center justify-between border-t border-ivory-200 text-xs font-ui font-medium text-slatebrand">
        <span>View Projects</span>
        <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
      </div>
    </div>
  </Link>
);
