import React, { useState } from "react";
import { Eye, Globe2, Images, Layers, Map, QrCode } from "lucide-react";
import { ClassSectionManager } from "./ClassSectionManager";
import { PanoramaManager } from "./PanoramaManager";
import { PhotoManager } from "./PhotoManager";
import { PublicationManager } from "./PublicationManager";
import { QRCodeManager } from "./QRCodeManager";
import { RoomLayoutEditor } from "./RoomLayoutEditor";

const SUB_TABS = [
  { id: "layout", label: "Room Layout Editor", icon: Map },
  { id: "sections", label: "Class Section Manager", icon: Layers },
  { id: "photos", label: "Photo & Video Manager", icon: Images },
  { id: "panoramas", label: "Panorama Manager", icon: Globe2 },
  { id: "qr", label: "QR Code Manager", icon: QrCode },
  { id: "publish", label: "Publication Manager", icon: Eye },
];

export const VirtualExhibitionManagerTab: React.FC = () => {
  const [subTab, setSubTab] = useState("layout");

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap gap-2 rounded-2xl border border-slate-200 bg-white p-2 shadow-sm">
        {SUB_TABS.map((t) => {
          const Icon = t.icon;
          const active = subTab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setSubTab(t.id)}
              className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition-colors ${
                active ? "bg-navy-900 text-white" : "text-slate-600 hover:bg-slate-100"
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              {t.label}
            </button>
          );
        })}
      </div>

      {subTab === "layout" && <RoomLayoutEditor />}
      {subTab === "sections" && <ClassSectionManager />}
      {subTab === "photos" && <PhotoManager />}
      {subTab === "panoramas" && <PanoramaManager />}
      {subTab === "qr" && <QRCodeManager />}
      {subTab === "publish" && <PublicationManager />}
    </div>
  );
};
