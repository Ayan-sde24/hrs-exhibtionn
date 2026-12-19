import React, { useEffect, useRef, useState } from "react";
import { ExternalLink, Loader2, Plus, Save, Trash2, UploadCloud } from "lucide-react";
import { api } from "../../api/client";
import { ImageUploader } from "../shared/ImageUploader";

interface Chapter {
  id?: number;
  chapter_number: number;
  slug: string;
  title: string;
  description: string;
  timestamp_seconds: number;
  thumbnail_url?: string | null;
  linked_route: string;
  display_order: number;
  is_published: boolean;
}

interface Tour {
  title: string;
  subtitle: string;
  description: string;
  video_url?: string | null;
  external_video_url?: string | null;
  poster_url?: string | null;
  subtitle_url?: string | null;
  is_published: boolean;
  is_draft: boolean;
  chapters: Chapter[];
  hotspots: Array<{ id: number; label: string; target_url: string; timestamp_seconds: number }>;
}

export const VirtualTourManagerTab: React.FC = () => {
  const [tour, setTour] = useState<Tour | null>(null);
  const [uploading, setUploading] = useState(false);
  const [msg, setMsg] = useState("");
  const [newCh, setNewCh] = useState({ chapter_number: 8, title: "", description: "", timestamp_seconds: 0, linked_route: "" });
  const videoInputRef = useRef<HTMLInputElement | null>(null);

  const load = async () => setTour(await api.get<Tour>("/api/admin/virtual-tour"));

  useEffect(() => {
    load();
  }, []);

  const uploadVideo = async (file?: File) => {
    if (!file || !tour) return;
    setUploading(true);
    setMsg("");
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await api.post<{ file_url: string }>("/api/admin/virtual-tour/upload-video", fd);
      setTour({ ...tour, video_url: res.file_url });
      setMsg("Walkthrough video uploaded. Click Save Tour Settings to publish.");
    } finally {
      setUploading(false);
    }
  };

  const saveTour = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!tour) return;
    await api.put("/api/admin/virtual-tour", {
      title: tour.title,
      subtitle: tour.subtitle,
      description: tour.description,
      video_url: tour.video_url || null,
      external_video_url: tour.external_video_url || null,
      poster_url: tour.poster_url || null,
      subtitle_url: tour.subtitle_url || null,
      is_published: tour.is_published,
      is_draft: tour.is_draft,
    });
    setMsg("Virtual Tour settings saved.");
    await load();
  };

  const addChapter = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCh.title.trim()) return;
    await api.post("/api/admin/virtual-tour/chapters", newCh);
    setNewCh({ chapter_number: (tour?.chapters.length || 0) + 2, title: "", description: "", timestamp_seconds: 0, linked_route: "" });
    await load();
  };

  const saveChapter = async (ch: Chapter) => {
    if (!ch.id) return;
    await api.put(`/api/admin/virtual-tour/chapters/${ch.id}`, ch);
    setMsg(`Chapter "${ch.title}" saved.`);
    await load();
  };

  if (!tour) return <p className="text-sm text-charcoal/65">Loading Virtual Tour Manager...</p>;

  return (
    <div className="space-y-6">
      <form onSubmit={saveTour} className="border border-ivory-300 bg-white p-6 space-y-4 text-sm">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-serif text-2xl text-slatebrand">Main Campus Walkthrough Video</h3>
          <a href="/virtual-tour" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 font-ui text-xs text-terracotta hover:underline">
            Preview /virtual-tour <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </div>

        <input value={tour.title} onChange={(e) => setTour({ ...tour, title: e.target.value })} placeholder="Heading" className="w-full border border-ivory-300 px-3 py-2" />
        <input value={tour.subtitle} onChange={(e) => setTour({ ...tour, subtitle: e.target.value })} placeholder="Subtitle" className="w-full border border-ivory-300 px-3 py-2" />
        <textarea rows={2} value={tour.description} onChange={(e) => setTour({ ...tour, description: e.target.value })} placeholder="Description" className="w-full border border-ivory-300 px-3 py-2" />

        <div className="space-y-2 border border-dashed border-ivory-300 bg-ivory-50 p-4">
          <p className="font-ui text-xs font-semibold text-slatebrand">Upload MP4 / WebM / MOV Walkthrough Video (max 80 MB)</p>
          <input ref={videoInputRef} type="file" accept="video/mp4,video/webm,video/quicktime" className="hidden" onChange={(e) => uploadVideo(e.target.files?.[0])} />
          <div className="flex flex-wrap items-center gap-3">
            <button type="button" disabled={uploading} onClick={() => videoInputRef.current?.click()} className="inline-flex items-center gap-2 bg-slatebrand px-4 py-2 text-xs font-medium text-ivory-50">
              {uploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <UploadCloud className="h-4 w-4" />}
              {uploading ? "Uploading..." : tour.video_url ? "Replace Walkthrough Video" : "Upload Walkthrough Video"}
            </button>
            {tour.video_url && <span className="font-mono text-[11px] text-sage-dark truncate max-w-xs">{tour.video_url}</span>}
          </div>
          <input value={tour.external_video_url || ""} onChange={(e) => setTour({ ...tour, external_video_url: e.target.value })} placeholder="Or paste hosted direct MP4 video URL (optional)" className="mt-2 w-full border border-ivory-300 bg-white px-3 py-2 text-xs font-mono" />
        </div>

        <ImageUploader label="Video Poster Image" folder="tour" value={tour.poster_url} onChange={(url) => setTour({ ...tour, poster_url: url })} />

        <div className="flex flex-wrap gap-5 text-xs font-semibold text-charcoal/80">
          <label className="flex items-center gap-2">
            <input type="checkbox" checked={tour.is_published} onChange={(e) => setTour({ ...tour, is_published: e.target.checked })} />
            Published
          </label>
          <label className="flex items-center gap-2">
            <input type="checkbox" checked={tour.is_draft} onChange={(e) => setTour({ ...tour, is_draft: e.target.checked })} />
            Draft Mode
          </label>
        </div>

        {msg && <p className="bg-sage-light px-3 py-2 text-xs text-sage-dark">{msg}</p>}

        <button type="submit" className="inline-flex items-center gap-2 bg-slatebrand px-5 py-2.5 text-xs font-medium text-ivory-50 hover:bg-terracotta">
          <Save className="h-4 w-4" /> Save Tour Settings
        </button>
      </form>

      {/* Chapters Editor */}
      <div className="border border-ivory-300 bg-white p-6 space-y-4">
        <h3 className="font-serif text-2xl text-slatebrand">Tour Chapters &amp; Timestamps</h3>
        <div className="space-y-4">
          {tour.chapters.map((ch, idx) => (
            <div key={ch.id} className="border border-ivory-300 bg-ivory-50 p-4 space-y-3 text-xs">
              <div className="grid gap-3 sm:grid-cols-12">
                <input type="number" value={ch.chapter_number} onChange={(e) => {
                  const next = [...tour.chapters]; next[idx] = { ...ch, chapter_number: Number(e.target.value) }; setTour({ ...tour, chapters: next });
                }} className="sm:col-span-1 border border-ivory-300 bg-white px-2 py-1.5" />
                <input value={ch.title} onChange={(e) => {
                  const next = [...tour.chapters]; next[idx] = { ...ch, title: e.target.value }; setTour({ ...tour, chapters: next });
                }} className="sm:col-span-4 border border-ivory-300 bg-white px-2.5 py-1.5 font-semibold" />
                <label className="sm:col-span-2 flex items-center gap-1">
                  Sec:
                  <input type="number" min={0} value={ch.timestamp_seconds} onChange={(e) => {
                    const next = [...tour.chapters]; next[idx] = { ...ch, timestamp_seconds: Number(e.target.value) }; setTour({ ...tour, chapters: next });
                  }} className="w-full border border-ivory-300 bg-white px-2 py-1.5 font-mono" />
                </label>
                <input value={ch.linked_route} onChange={(e) => {
                  const next = [...tour.chapters]; next[idx] = { ...ch, linked_route: e.target.value }; setTour({ ...tour, chapters: next });
                }} placeholder="/cs-department" className="sm:col-span-3 border border-ivory-300 bg-white px-2 py-1.5 font-mono" />
                <div className="sm:col-span-2 flex gap-1 justify-end">
                  <button type="button" onClick={() => saveChapter(ch)} className="bg-slatebrand px-2.5 py-1 text-ivory-50">Save</button>
                  <button type="button" onClick={async () => { await api.delete(`/api/admin/virtual-tour/chapters/${ch.id}`); await load(); }} className="p-1.5 text-terracotta hover:bg-terracotta-light">
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
              <ImageUploader label="Chapter Thumbnail" folder="tour" value={ch.thumbnail_url} onChange={(url) => {
                const next = [...tour.chapters]; next[idx] = { ...ch, thumbnail_url: url }; setTour({ ...tour, chapters: next });
              }} />
            </div>
          ))}
        </div>

        <form onSubmit={addChapter} className="grid gap-2 border-t border-ivory-300 pt-4 sm:grid-cols-12 text-xs">
          <input required value={newCh.title} onChange={(e) => setNewCh({ ...newCh, title: e.target.value })} placeholder="New chapter title" className="sm:col-span-4 border border-ivory-300 px-3 py-2" />
          <input value={newCh.description} onChange={(e) => setNewCh({ ...newCh, description: e.target.value })} placeholder="Description" className="sm:col-span-4 border border-ivory-300 px-3 py-2" />
          <input type="number" min={0} value={newCh.timestamp_seconds} onChange={(e) => setNewCh({ ...newCh, timestamp_seconds: Number(e.target.value) })} placeholder="Seconds" className="sm:col-span-2 border border-ivory-300 px-2 py-2 font-mono" />
          <button type="submit" className="sm:col-span-2 inline-flex items-center justify-center gap-1 bg-slatebrand text-ivory-50 py-2">
            <Plus className="h-3.5 w-3.5" /> Add
          </button>
        </form>
      </div>
    </div>
  );
};
