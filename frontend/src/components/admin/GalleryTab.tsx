import React, { useEffect, useRef, useState } from "react";
import { Loader2, Plus, Trash2, UploadCloud } from "lucide-react";
import { api, resolveMediaUrl } from "../../api/client";
import type { GalleryCategory, GalleryImage } from "../../types";
import { ConfirmationModal } from "../shared/ConfirmationModal";

export const GalleryTab: React.FC<{ onMutated: () => void }> = ({ onMutated }) => {
  const [categories, setCategories] = useState<GalleryCategory[]>([]);
  const [images, setImages] = useState<GalleryImage[]>([]);
  const [categoryId, setCategoryId] = useState<number | "">("");
  const [caption, setCaption] = useState("");
  const [title, setTitle] = useState("");
  const [newCat, setNewCat] = useState("");
  const [uploading, setUploading] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<GalleryImage | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  const load = async () => {
    const [c, i] = await Promise.all([
      api.get<GalleryCategory[]>("/api/admin/gallery/categories"),
      api.get<GalleryImage[]>("/api/admin/gallery/images"),
    ]);
    setCategories(c);
    setImages(i);
    if (c.length && categoryId === "") setCategoryId(c[0].id);
  };

  useEffect(() => {
    load();
  }, []);

  const handleMultiUpload = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setUploading(true);
    try {
      const urls = await api.uploadMultiple(Array.from(files), "gallery");
      for (const url of urls) {
        await api.post("/api/admin/gallery/images", {
          category_id: categoryId === "" ? null : Number(categoryId),
          title: title.trim(),
          caption: caption.trim(),
          image_url: url,
          is_published: true,
        });
      }
      setTitle("");
      setCaption("");
      await load();
      onMutated();
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  };

  const addCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCat.trim()) return;
    await api.post("/api/admin/gallery/categories", { name: newCat.trim() });
    setNewCat("");
    await load();
  };

  return (
    <div className="space-y-6">
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-4">
          <h3 className="font-display text-base font-bold text-navy-900">Upload Gallery Photographs</h3>
          <div className="grid gap-3 sm:grid-cols-3 text-sm">
            <select
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value ? Number(e.target.value) : "")}
              className="rounded-lg border border-slate-300 bg-white px-3 py-2"
            >
              {categories.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
            <input
              placeholder="Title (optional)"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="rounded-lg border border-slate-300 px-3 py-2"
            />
            <input
              placeholder="Caption (optional)"
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
              className="rounded-lg border border-slate-300 px-3 py-2"
            />
          </div>

          <input
            ref={inputRef}
            type="file"
            multiple
            accept="image/jpeg,image/png,image/webp,image/gif"
            onChange={(e) => handleMultiUpload(e.target.files)}
            className="hidden"
          />
          <button
            type="button"
            disabled={uploading}
            onClick={() => inputRef.current?.click()}
            className="inline-flex items-center gap-2 rounded-xl bg-navy-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-navy-800 disabled:opacity-60"
          >
            {uploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <UploadCloud className="h-4 w-4" />}
            {uploading ? "Uploading..." : "Select & Upload One or More Photos"}
          </button>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-3">
          <h3 className="font-display text-base font-bold text-navy-900">Add Category</h3>
          <form onSubmit={addCategory} className="flex gap-2">
            <input
              placeholder="Category name"
              value={newCat}
              onChange={(e) => setNewCat(e.target.value)}
              className="min-w-0 flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
            <button type="submit" className="rounded-lg bg-accent-blue px-3 py-2 text-white">
              <Plus className="h-4 w-4" />
            </button>
          </form>
          <p className="text-xs text-slate-500">{categories.length} gallery categories active.</p>
        </div>
      </div>

      {images.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-12 text-center text-sm text-slate-500">
          No gallery photographs uploaded yet. Use the uploader above to publish real school photos.
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {images.map((img) => (
            <div key={img.id} className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
              <img
                src={resolveMediaUrl(img.image_url)}
                alt={img.title || img.caption || "Gallery"}
                className="aspect-[4/3] w-full object-cover"
              />
              <div className="p-3 flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="truncate text-xs font-bold text-navy-900">{img.title || "Untitled Photo"}</p>
                  <p className="truncate text-[11px] text-accent-blue">{img.category_name || "Uncategorized"}</p>
                  {img.caption && <p className="truncate text-[11px] text-slate-500">{img.caption}</p>}
                </div>
                <button
                  type="button"
                  onClick={() => setDeleteTarget(img)}
                  className="shrink-0 rounded-lg p-1.5 text-rose-600 hover:bg-rose-50"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <ConfirmationModal
        open={!!deleteTarget}
        title="Delete Gallery Image"
        message="Remove this photograph from the public gallery permanently?"
        onConfirm={async () => {
          if (!deleteTarget) return;
          await api.delete(`/api/admin/gallery/images/${deleteTarget.id}`);
          setDeleteTarget(null);
          await load();
          onMutated();
        }}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
};
