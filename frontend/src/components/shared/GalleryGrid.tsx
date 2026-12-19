import React from "react";
import { resolveMediaUrl } from "../../api/client";
import type { GalleryImage } from "../../types";

interface GalleryGridProps {
  images: GalleryImage[];
  onSelect: (index: number) => void;
}

export const GalleryGrid: React.FC<GalleryGridProps> = ({ images, onSelect }) => (
  <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-12">
    {images.map((img, idx) => {
      // Editorial asymmetric rhythm: feature plate spans 8 cols every 5th image
      const isFeature = idx % 5 === 0;
      const isTall = idx % 5 === 1;
      const spanClass = isFeature
        ? "sm:col-span-2 lg:col-span-8"
        : isTall
          ? "lg:col-span-4"
          : "lg:col-span-4";
      const ratioClass = isFeature
        ? "aspect-[16/9]"
        : isTall
          ? "aspect-[4/5] sm:aspect-[16/10] lg:aspect-[4/3]"
          : "aspect-[4/3]";

      return (
        <button
          key={img.id}
          type="button"
          onClick={() => onSelect(idx)}
          className={`group text-left flex flex-col focus:outline-none ${spanClass}`}
        >
          <div className={`w-full overflow-hidden bg-ivory-200 border border-ivory-300 ${ratioClass}`}>
            <img
              src={resolveMediaUrl(img.image_url)}
              alt={img.title || img.caption || "Holy Rock School photograph"}
              loading="lazy"
              className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
            />
          </div>
          {(img.title || img.caption || img.category_name) && (
            <div className="mt-2.5 flex flex-col gap-0.5 border-b border-ivory-300 pb-2.5">
              {img.category_name && (
                <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-terracotta">
                  {img.category_name}
                </span>
              )}
              {img.title && (
                <p className="font-serif text-base text-slatebrand group-hover:text-terracotta transition-colors">
                  {img.title}
                </p>
              )}
              {img.caption && (
                <p className="text-xs leading-relaxed text-charcoal/70 line-clamp-2">
                  {img.caption}
                </p>
              )}
            </div>
          )}
        </button>
      );
    })}
  </div>
);
