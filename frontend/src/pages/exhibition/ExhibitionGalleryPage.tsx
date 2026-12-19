import React, { useEffect, useState } from "react";
import { api } from "../../api/client";
import { useDocumentTitle } from "../../hooks/useDocumentTitle";
import type { GalleryImage } from "../../types";
import { Breadcrumbs } from "../../components/shared/Breadcrumbs";
import { EmptyState } from "../../components/shared/EmptyState";
import { GalleryGrid } from "../../components/shared/GalleryGrid";
import { ImageLightbox } from "../../components/shared/ImageLightbox";
import { PageLoader } from "../../components/shared/LoadingSkeleton";

export const ExhibitionGalleryPage: React.FC = () => {
  const [images, setImages] = useState<GalleryImage[]>([]);
  const [loading, setLoading] = useState(true);
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);

  useDocumentTitle("Exhibition Gallery | Holy Rock School");

  useEffect(() => {
    api
      .get<GalleryImage[]>("/api/public/gallery/images")
      .then((rows) =>
        setImages(
          rows.filter(
            (i) =>
              i.category_slug === "science-exhibition" ||
              i.category_slug === "computer-exhibition"
          )
        )
      )
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <PageLoader />;

  return (
    <div className="min-h-screen bg-ivory">
      <section className="border-b border-ivory-300 bg-white py-12 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-10">
          <Breadcrumbs items={[{ label: "Home", to: "/" }, { label: "Exhibition", to: "/exhibition" }, { label: "Exhibition Gallery" }]} />
          <p className="kicker mt-5 text-terracotta">Exhibition Archive</p>
          <h1 className="mt-2 font-serif text-3xl font-normal text-slatebrand sm:text-5xl">Exhibition Gallery</h1>
        </div>
      </section>
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-10">
        {images.length === 0 ? (
          <EmptyState
            title="No exhibition photographs uploaded yet"
            description="Upload photos under 'Science Exhibition' or 'Computer Exhibition' in Administration > Gallery."
          />
        ) : (
          <GalleryGrid images={images} onSelect={setLightboxIdx} />
        )}
      </section>
      <ImageLightbox
        items={images.map((i) => ({ url: i.image_url, title: i.title, caption: i.caption }))}
        index={lightboxIdx}
        onClose={() => setLightboxIdx(null)}
        onNavigate={setLightboxIdx}
      />
    </div>
  );
};
