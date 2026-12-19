import React, { useRef, useState } from "react";
import { Loader2, Trash2, UploadCloud } from "lucide-react";
import { api, resolveMediaUrl } from "../../api/client";

interface ImageUploaderProps {
  value?: string | null;
  onChange: (url: string) => void;
  folder?: string;
  label?: string;
}

export const ImageUploader: React.FC<ImageUploaderProps> = ({
  value,
  onChange,
  folder = "general",
  label = "Upload Image",
}) => {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");

  const handleFile = async (file?: File) => {
    if (!file) return;
    setError("");
    setUploading(true);
    try {
      const url = await api.upload(file, folder);
      onChange(url);
    } catch (err: any) {
      setError(err.message || "Failed to upload image.");
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="space-y-2">
      {label && <label className="block text-xs font-semibold text-slate-700">{label}</label>}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        {value ? (
          <div className="relative h-24 w-36 shrink-0 overflow-hidden rounded-xl border border-slate-200 bg-slate-50">
            <img
              src={resolveMediaUrl(value)}
              alt="Uploaded preview"
              className="h-full w-full object-cover"
            />
            <button
              type="button"
              onClick={() => onChange("")}
              title="Remove image"
              className="absolute right-1.5 top-1.5 rounded-md bg-navy-950/75 p-1 text-white hover:bg-rose-600"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          </div>
        ) : null}

        <div className="flex-1 space-y-2">
          <input
            ref={inputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp,image/gif"
            className="hidden"
            onChange={(e) => handleFile(e.target.files?.[0])}
          />
          <button
            type="button"
            disabled={uploading}
            onClick={() => inputRef.current?.click()}
            className="inline-flex items-center gap-2 rounded-lg border border-dashed border-slate-300 bg-slate-50 px-4 py-2.5 text-sm font-medium text-slate-700 hover:border-accent-blue hover:bg-sky-50/60 hover:text-accent-blue transition-colors disabled:opacity-60"
          >
            {uploading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <UploadCloud className="h-4 w-4" />
            )}
            <span>{uploading ? "Uploading..." : value ? "Replace Photo" : "Choose Image File"}</span>
          </button>
          <p className="text-[11px] text-slate-500">JPEG, PNG, WebP or GIF up to 8 MB.</p>
          {error && <p className="text-xs font-medium text-rose-600">{error}</p>}
        </div>
      </div>
    </div>
  );
};
