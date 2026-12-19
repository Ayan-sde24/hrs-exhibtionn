import React, { useEffect, useState } from "react";
import { api, resolveMediaUrl } from "../../api/client";
import { useDocumentTitle } from "../../hooks/useDocumentTitle";
import { Breadcrumbs } from "../../components/shared/Breadcrumbs";
import { ImageLightbox } from "../../components/shared/ImageLightbox";
import { PageLoader } from "../../components/shared/LoadingSkeleton";
import { MediaPlaceholder } from "../../components/shared/MediaPlaceholder";

interface Asset {
  id: number;
  title: string;
  caption: string;
  alt_text: string;
  file_url: string;
  thumbnail_url?: string;
  media_type: string;
}

export const CSGalleryPage: React.FC = () => {
  const [items, setItems] = useState<Asset[]>([]);
  const [loading, setLoading] = useState(true);
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);

  useDocumentTitle("Department Gallery | Computer Science Department");

  useEffect(() => {
    api.get<Asset[]>("/api/public/cs-department/gallery").then(setItems).finally(() => setLoading(false));
  }, []);

  if (loading) return <PageLoader />;
  const photos = items.filter((m) => m.media_type === "image");

  return (
    <div className="min-h-screen bg-slatebrand-950 text-ivory-100">
      <section className="border-b border-ivory-50/15 bg-slatebrand py-12 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-10">
          <Breadcrumbs items={[{ label: "Home", to: "/" }, { label: "Computer Science Department", to: "/cs-department" }, { label: "Department Gallery" }]} dark />
          <p className="kicker mt-5 text-gold">Isolated Department Archive</p>
          <h1 className="mt-2 font-serif text-3xl font-normal text-ivory-50 sm:text-5xl">Department Gallery</h1>
          <p className="mt-3 max-w-2xl text-sm text-ivory-200/75">
            Maintained separately from the general school gallery. Upload photos with scope "cs_dept" in the Global Media Library.
          </p>
        </div>
      </section>
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-10">
        {items.length === 0 ? (
          <MediaPlaceholder label="Computer Science Department Photographs" sublabel="Upload images scoped to Computer Science Department in Media Library" variant="code" className="aspect-[21/8]" />
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((m) => {
              if (m.media_type === "video") {
                return (
                  <div key={m.id} className="border border-ivory-50/15 bg-slatebrand-900">
                    <video controls preload="metadata" src={resolveMediaUrl(m.file_url)} className="aspect-video w-full" />
                    <p className="p-3 font-serif text-base text-ivory-50">{m.title}</p>
                  </div>
                );
              }
              const i = photos.findIndex((p) => p.id === m.id);
              return (
                <button key={m.id} type="button" onClick={() => setLightboxIdx(i)} className="group text-left border border-ivory-50/15 bg-slatebrand-900">
                  <img src={resolveMediaUrl(m.thumbnail_url || m.file_url)} alt={m.alt_text || m.title} loading="lazy" className="aspect-[4/3] w-full object-cover" />
                  <div className="p-4">
                    <p className="font-serif text-lg text-ivory-50 group-hover:text-gold">{m.title}</p>
                    {m.caption && <p className="mt-1 text-xs text-ivory-200/70">{m.caption}</p>}
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </section>
      <ImageLightbox
        items={photos.map((p) => ({ url: p.file_url, title: p.title, caption: p.caption }))}
        index={lightboxIdx}
        onClose={() => setLightboxIdx(null)}
        onNavigate={setLightboxIdx}
      />
    </div>
  );
};
