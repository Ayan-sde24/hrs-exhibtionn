import React, { useEffect, useState } from "react";
import { Save } from "lucide-react";
import { api } from "../../api/client";
import type { WebsiteSetting } from "../../types";
import { ImageUploader } from "../shared/ImageUploader";

export const SettingsTab: React.FC<{ onMutated: () => void }> = ({ onMutated }) => {
  const [settings, setSettings] = useState<WebsiteSetting[]>([]);
  const [values, setValues] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState("");

  useEffect(() => {
    api.get<WebsiteSetting[]>("/api/admin/settings").then((rows) => {
      setSettings(rows);
      const map: Record<string, string> = {};
      rows.forEach((r) => (map[r.key] = r.value));
      setValues(map);
    });
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSavedMsg("");
    try {
      await api.put("/api/admin/settings", { settings: values });
      setSavedMsg("Website settings saved and live across the portal.");
      onMutated();
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSave} className="max-w-4xl rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-5 text-sm">
      <div>
        <h3 className="font-display text-lg font-bold text-navy-900">Website &amp; Branding Settings</h3>
        <p className="text-xs text-slate-500">
          Upload the official Holy Rock School logo and configure verified contact information.
        </p>
      </div>

      <ImageUploader
        label="Official Holy Rock School Logo"
        folder="branding"
        value={values.school_logo_url || ""}
        onChange={(url) => setValues((prev) => ({ ...prev, school_logo_url: url }))}
      />

      <div className="grid gap-4 sm:grid-cols-2">
        {settings
          .filter((s) => s.key !== "school_logo_url")
          .map((s) => (
            <div key={s.key} className={s.key.includes("address") || s.key.includes("seo") || s.key.includes("maps") ? "sm:col-span-2" : ""}>
              <label className="mb-1 block text-xs font-semibold text-slate-700">{s.label || s.key}</label>
              <input
                type="text"
                value={values[s.key] ?? ""}
                onChange={(e) => setValues((prev) => ({ ...prev, [s.key]: e.target.value }))}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-accent-blue"
              />
            </div>
          ))}
      </div>

      {savedMsg && <p className="rounded-lg bg-emerald-50 px-3 py-2 text-xs text-emerald-700">{savedMsg}</p>}

      <button type="submit" disabled={saving} className="inline-flex items-center gap-2 rounded-xl bg-navy-900 px-5 py-2.5 text-sm font-bold text-white hover:bg-navy-800 disabled:opacity-50">
        <Save className="h-4 w-4" />
        {saving ? "Saving..." : "Save Settings"}
      </button>
    </form>
  );
};
