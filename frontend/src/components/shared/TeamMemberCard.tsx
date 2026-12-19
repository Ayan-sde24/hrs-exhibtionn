import React from "react";
import type { TeamMember } from "../../types";

export const TeamMemberCard: React.FC<{ member: TeamMember }> = ({ member }) => (
  <div className="border-t border-slatebrand/20 py-3.5 flex items-baseline justify-between gap-3">
    <p className="font-serif text-base text-slatebrand">{member.name}</p>
    <p className="font-mono text-[10px] uppercase tracking-[0.1em] text-charcoal/55 shrink-0">
      {member.role || "Student Contributor"}
    </p>
  </div>
);
