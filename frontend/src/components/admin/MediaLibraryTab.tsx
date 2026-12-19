import React, { useEffect, useRef, useState } from "react";
import { Loader2, Trash2, UploadCloud } from "lucide-react";
import { api, resolveMediaUrl } from "../../api/client";
import { ConfirmationModal } from "../shared/ConfirmationModal";

interface Asset {
  id: number;
  title: string;
  file_url: string;
  thumbnail_url?: string;
  media_type: string;
  scope: string;
  category: string;
  caption: string;
  alt_text: string;
  focal_position: string;
  is_published: boolean;
}

export const MediaLibraryTab: React.FC = () => {
  const [assets, setAssets] = useState<Asset[]>([]);
  const [scope, setScope] = useState("all");
  const [search, setSearch] = useState("");
  const [uploadScope, setUploadScope] = useState("school");
  const [uploadCategory, setUploadCategory] = useState("general");
  const [altText, setAltText] = useState("");
  const [caption, setCaption] = useState("");
  const [uploading, setUploading] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Asset | null>(null);
  const fileRef = useRef<HTMLInputElement | null>(null);

  const load = async () => {
    const params = new URLSearchParams();
    if (scope !== "all") params.set("scope", scope);
    if (search.trim()) params.set("search", search.trim());
    setAssets(await api.get<Asset[]>(`/api/admin/media-library?${params.toString()}`));
  };

  useEffect(() => {
    load();
  }, [scope]);

  const handleUpload = async (files: FileList | null) => {
    if (!files || !files.length) return;
    setUploading(true);
    try {
      for (const f of Array.from(files)) {
        const fd = new FormData();
        fd.append("file", f);
        fd.append("scope", uploadScope);
        fd.append("category", uploadCategory);
        fd.append("caption", caption.trim());
        fd.append("alt_text", altText.trim());
        await api.post("/api/admin/media-library/upload", fd);
      }
      setCaption("");
      setAltText("");
      await load();
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  };

  return (
    <div className="space-y-6">
      <div className="border border-ivory-300 bg-white p-5 space-y-4">
        <h3 className="font-serif text-xl text-slatebrand">Global Media Library</h3>
        <p className="text-xs text-charcoal/70">
          Upload reusable images or videos once. Use scope <code>cs_dept</code> for the isolated Computer Science Department Gallery.
        </p>
        <div className="grid gap-3 sm:grid-cols-4 text-xs">
          <select value={uploadScope} onChange={(e) => setUploadScope(e.target.value)} className="border border-ivory-300 bg-white px-3 py-2">
            <option value="school">Scope: General School</option>
            <option value="cs_dept">Scope: Computer Science Dept</option>
            <option value="exhibition">Scope: General Exhibition</option>
            <option value="virtual_tour">Scope: Virtual Tour</option>
          </select>
          <input value={uploadCategory} onChange={(e) => setUploadCategory(e.target.value)} placeholder="Category (e.g. campus)" className="border border-ivory-300 px-3 py-2" />
          <input value={altText} onChange={(e) => setAltText(e.target.value)} placeholder="Alt text" className="border border-ivory-300 px-3 py-2" />
          <input value={caption} onChange={(e) => setCaption(e.target.value)} placeholder="Caption" className="border border-ivory-300 px-3 py-2" />
        </div>

        <input ref={fileRef} type="file" multiple accept="image/jpeg,image/png,image/webp,image/gif,video/mp4,video/webm,video/quicktime" className="hidden" onChange={(e) => handleUpload(e.target.files)} />
        <button
          type="button"
          disabled={uploading}
          onClick={() => fileRef.current?.click()}
          className="inline-flex items-center gap-2 bg-slatebrand px-5 py-2.5 font-ui text-xs font-medium text-ivory-50 hover:bg-terracotta disabled:opacity-50"
        >
          {uploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <UploadCloud className="h-4 w-4" />}
          {uploading ? "Uploading..." : "Upload Images or Videos"}
        </button>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <select value={scope} onChange={(e) => setScope(e.target.value)} className="border border-ivory-300 bg-white px-3 py-2 text-xs">
          <option value="all">All Scopes</option>
          <option value="school">General School</option>
          <option value="cs_dept">Computer Science Dept</option>
          <option value="exhibition">Exhibition</option>
          <option value="virtual_tour">Virtual Tour</option>
        </select>
        <input value={search} onChange={(e) => setSearch(e.target.value)} onKeyDown={(e) => e.key === "Enter" && load()} placeholder="Search title or caption..." className="flex-1 min-w-[200px] border border-ivory-300 bg-white px-3 py-2 text-xs" />
        <button type="button" onClick={load} className="bg-slatebrand px-4 py-2 text-xs font-medium text-ivory-50">Filter</button>
      </div>

      {assets.length === 0 ? (
        <p className="border border-dashed border-ivory-300 bg-white p-10 text-center text-sm text-charcoal/65">
          No media assets uploaded yet.
        </p>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {assets.map((a) => (
            <div key={a.id} className="border border-ivory-300 bg-white overflow-hidden">
              {a.media_type === "video" ? (
                <video src={resolveMediaUrl(a.file_url)} className="aspect-[4/3] w-full bg-black object-cover" controls preload="metadata" />
              ) : (
                <img src={resolveMediaUrl(a.thumbnail_url || a.file_url)} alt={a.alt_text || a.title} className="aspect-[4/3] w-full object-cover" />
              )}
              <div className="p-3 flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="font-mono text-[10px] uppercase tracking-[0.1em] text-terracotta">{a.scope} · {a.media_type}</p>
                  <p className="truncate font-serif text-sm text-slatebrand">{a.title}</p>
                  <button
                    type="button"
                    onClick={() => navigator.clipboard?.writeText(a.file_url)}
                    className="mt-1 font-mono text-[10px] text-charcoal/55 hover:text-slatebrand underline"
                  >
                    Copy URL
                  </button>
                </div>
                <button type="button" onClick={() => setDeleteTarget(a)} className="p-1.5 text-terracotta hover:bg-terracotta-light">
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <ConfirmationModal
        open={!!deleteTarget}
        title="Delete Media Asset"
        message={`Delete "${deleteTarget?.title}" permanently?`}
        onConfirm={async () => {
          if (!deleteTarget) return;
          await api.delete(`/api/admin/media-library/${deleteTarget.id}`);
          setDeleteTarget(null);
          await load();
        }}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
};
