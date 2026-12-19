import React, { useEffect, useState } from "react";
import { api } from "../api/client";
import { useDocumentTitle } from "../hooks/useDocumentTitle";
import type { GalleryCategory, GalleryImage } from "../types";
import { Breadcrumbs } from "../components/shared/Breadcrumbs";
import { EmptyState } from "../components/shared/EmptyState";
import { GalleryGrid } from "../components/shared/GalleryGrid";
import { ImageLightbox } from "../components/shared/ImageLightbox";
import { PageLoader } from "../components/shared/LoadingSkeleton";

export const GalleryPage: React.FC = () => {
  const [categories, setCategories] = useState<GalleryCategory[]>([]);
  const [images, setImages] = useState<GalleryImage[]>([]);
  const [activeCat, setActiveCat] = useState("all");
  const [loading, setLoading] = useState(true);
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);

  useDocumentTitle(
    "Gallery | Holy Rock School, Burdwan",
    "Official campus, classroom, sports, cultural and exhibition photography from Holy Rock School."
  );

  useEffect(() => {
    Promise.all([
      api.get<GalleryCategory[]>("/api/public/gallery/categories"),
      api.get<GalleryImage[]>("/api/public/gallery/images"),
    ])
      .then(([cats, imgs]) => {
        setCategories(cats);
        setImages(imgs);
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <PageLoader />;

  const filtered =
    activeCat === "all"
      ? images
      : images.filter((img) => img.category_slug === activeCat);

  const lightboxItems = filtered.map((img) => ({
    url: img.image_url,
    title: img.title,
    caption: img.caption || img.category_name || "",
  }));

  return (
    <div className="bg-ivory min-h-screen">
      <section className="border-b border-ivory-300 bg-white py-14 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-10">
          <Breadcrumbs items={[{ label: "Home", to: "/" }, { label: "Gallery" }]} />
          <p className="kicker mt-6 text-terracotta">Photographic Archive</p>
          <h1 className="mt-2 font-serif text-4xl font-normal text-slatebrand sm:text-5xl">
            School &amp; Exhibition Gallery
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-charcoal/75">
            An editorial collection of verified photographs supplied by Holy Rock School across
            campus life, athletics, cultural programmes and student exhibitions.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-10">
        <div className="mb-10 flex flex-wrap gap-x-6 gap-y-3 border-b border-ivory-300 pb-3">
          <button
            type="button"
            onClick={() => setActiveCat("all")}
            className={`font-ui text-xs font-medium pb-1.5 -mb-3.5 border-b-2 transition-colors ${
              activeCat === "all"
                ? "border-terracotta text-slatebrand"
                : "border-transparent text-charcoal/60 hover:text-slatebrand"
            }`}
          >
            All ({images.length})
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setActiveCat(cat.slug)}
              className={`font-ui text-xs font-medium pb-1.5 -mb-3.5 border-b-2 transition-colors ${
                activeCat === cat.slug
                  ? "border-terracotta text-slatebrand"
                  : "border-transparent text-charcoal/60 hover:text-slatebrand"
              }`}
            >
              {cat.name}
              {cat.image_count > 0 ? ` (${cat.image_count})` : ""}
            </button>
          ))}
        </div>

        {filtered.length === 0 ? (
          <EmptyState
            title="No photographs in this archive section yet"
            description="Only authentic photographs uploaded by Holy Rock School administrators are published here. Add photographs through Administration > Gallery."
          />
        ) : (
          <GalleryGrid images={filtered} onSelect={setLightboxIdx} />
        )}
      </section>

      <ImageLightbox
        items={lightboxItems}
        index={lightboxIdx}
        onClose={() => setLightboxIdx(null)}
        onNavigate={setLightboxIdx}
      />
    </div>
  );
};
