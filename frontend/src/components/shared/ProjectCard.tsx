import React from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { resolveMediaUrl } from "../../api/client";
import type { ProjectSummary } from "../../types";
import { MediaPlaceholder } from "./MediaPlaceholder";

export const ProjectCard: React.FC<{ project: ProjectSummary; showClass?: boolean; dark?: boolean }> = ({
  project,
  showClass = false,
  dark = false,
}) => (
  <Link
    to={`/project/${project.slug}`}
    className={`group flex h-full flex-col border transition-colors ${
      dark
        ? "border-ivory-50/15 bg-slatebrand-900 hover:border-gold/60"
        : "border-ivory-300 bg-white hover:border-slatebrand/60"
    }`}
  >
    <div className="relative aspect-[16/10] overflow-hidden">
      {project.cover_image ? (
        <img
          src={resolveMediaUrl(project.cover_image)}
          alt={project.title}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
        />
      ) : (
        <MediaPlaceholder
          label={project.group_name}
          sublabel={project.category}
          variant={dark ? "code" : "school"}
          className="h-full w-full border-0"
        />
      )}
    </div>

    <div className="flex flex-1 flex-col p-6">
      <div className={`flex flex-wrap items-center gap-x-2.5 gap-y-1 font-mono text-[10px] uppercase tracking-[0.12em] ${dark ? "text-gold" : "text-terracotta"}`}>
        <span>{project.group_code}</span>
        {showClass && (
          <>
            <span className="opacity-40">/</span>
            <span className={dark ? "text-ivory-200/65" : "text-charcoal/55"}>{project.class_name}</span>
          </>
        )}
        <span className="opacity-40">/</span>
        <span className={dark ? "text-ivory-200/65" : "text-sage"}>{project.category}</span>
      </div>

      <h3 className={`mt-2.5 font-serif text-xl font-normal leading-snug transition-colors ${
        dark ? "text-ivory-50 group-hover:text-gold" : "text-slatebrand group-hover:text-terracotta"
      }`}>
        {project.title}
      </h3>
      {project.subtitle && (
        <p className={`mt-1 text-xs font-ui ${dark ? "text-ivory-200/65" : "text-charcoal/60"}`}>
          {project.subtitle}
        </p>
      )}
      <p className={`mt-3 line-clamp-2 text-sm leading-relaxed ${dark ? "text-ivory-200/75" : "text-charcoal/75"}`}>
        {project.summary}
      </p>

      {project.team_names.length > 0 && (
        <p className={`mt-3 truncate font-mono text-[11px] ${dark ? "text-ivory-200/55" : "text-charcoal/55"}`}>
          Team: {project.team_names.join(", ")}
        </p>
      )}

      <div className={`mt-auto pt-4 flex items-center justify-between border-t text-xs font-ui font-medium ${
        dark ? "border-ivory-50/10 text-ivory-100" : "border-ivory-200 text-slatebrand"
      }`}>
        <span>
          {project.simulation_keys.length > 0 ? "Includes interactive model" : `${project.chart_count} charts`}
        </span>
        <span className="inline-flex items-center gap-1">
          Examine
          <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
        </span>
      </div>
    </div>
  </Link>
);
