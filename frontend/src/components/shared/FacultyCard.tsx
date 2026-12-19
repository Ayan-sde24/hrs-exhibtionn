import React from "react";
import { resolveMediaUrl } from "../../api/client";
import type { FacultyMember } from "../../types";
import { MediaPlaceholder } from "./MediaPlaceholder";

export const FacultyCard: React.FC<{ member: FacultyMember }> = ({ member }) => (
  <article className="flex flex-col border border-ivory-300 bg-white">
    <div className="aspect-[4/5] w-full overflow-hidden bg-ivory-200">
      {member.photo_url ? (
        <img
          src={resolveMediaUrl(member.photo_url)}
          alt={member.name}
          loading="lazy"
          className="h-full w-full object-cover object-top"
        />
      ) : (
        <MediaPlaceholder
          label="Portrait"
          sublabel="Editable in Administration"
          variant="school"
          className="h-full w-full border-0"
        />
      )}
    </div>
    <div className="p-6">
      {member.designation && (
        <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-terracotta">
          {member.designation}
        </p>
      )}
      <h3 className="mt-1.5 font-serif text-xl font-normal text-slatebrand">{member.name}</h3>
      <div className="mt-2.5 space-y-0.5 text-xs text-charcoal/70">
        {member.department && <p>{member.department}</p>}
        {member.subject && <p>{member.subject}</p>}
        {member.qualification && <p>{member.qualification}</p>}
        {member.experience && <p>{member.experience}</p>}
      </div>
      {member.biography && (
        <p className="mt-3 text-sm leading-relaxed text-charcoal/75">{member.biography}</p>
      )}
    </div>
  </article>
);
