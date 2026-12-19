import React from "react";
import { resolveMediaUrl } from "../../api/client";
import { MediaPlaceholder } from "./MediaPlaceholder";

export interface ImageSlotData {
  id: number;
  slot_key: string;
  page_scope: string;
  label: string;
  description: string;
  aspect_ratio: string;
  desktop_url?: string | null;
  mobile_url?: string | null;
  caption: string;
  alt_text: string;
  focal_position: string;
  is_visible: boolean;
}

interface ImageSlotFrameProps {
  slot?: ImageSlotData | null;
  fallbackLabel: string;
  fallbackSublabel?: string;
  aspectClass?: string;
  variant?: "school" | "code" | "network" | "security";
  showCaption?: boolean;
  className?: string;
}

export const ImageSlotFrame: React.FC<ImageSlotFrameProps> = ({
  slot,
  fallbackLabel,
  fallbackSublabel = "Manage via Admin > Image Slots",
  aspectClass = "aspect-[16/10]",
  variant = "school",
  showCaption = true,
  className = "",
}) => {
  if (slot && !slot.is_visible) return null;

  const hasImage = Boolean(slot?.desktop_url || slot?.mobile_url);
  const desktopSrc = resolveMediaUrl(slot?.desktop_url || slot?.mobile_url);
  const mobileSrc = resolveMediaUrl(slot?.mobile_url || slot?.desktop_url);
  const focal = slot?.focal_position || "center";

  if (!hasImage) {
    return (
      <MediaPlaceholder
        label={slot?.label || fallbackLabel}
        sublabel={fallbackSublabel}
        variant={variant}
        className={`${aspectClass} w-full ${className}`}
      />
    );
  }

  return (
    <figure className={`flex flex-col ${className}`}>
      <div className={`w-full overflow-hidden border border-ivory-300 bg-ivory-200 ${aspectClass}`}>
        <picture>
          {mobileSrc && <source media="(max-width: 640px)" srcSet={mobileSrc} />}
          <img
            src={desktopSrc}
            alt={slot?.alt_text || slot?.label || fallbackLabel}
            loading="lazy"
            style={{ objectPosition: focal }}
            className="h-full w-full object-cover"
          />
        </picture>
      </div>
      {showCaption && slot?.caption && (
        <figcaption className="mt-2 font-mono text-[10px] uppercase tracking-[0.1em] text-charcoal/60">
          {slot.caption}
        </figcaption>
      )}
    </figure>
  );
};
