import React, { useCallback, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Compass,
  ExternalLink,
  FolderKanban,
  GraduationCap,
  History,
  Image as ImageIcon,
  Layers,
  LayoutDashboard,
  LayoutTemplate,
  LogOut,
  Mail,
  Menu,
  Settings,
  X,
} from "lucide-react";
import { api } from "../api/client";
import { useAuth } from "../context/AuthContext";
import { useSite } from "../context/SiteContext";
import { useDocumentTitle } from "../hooks/useDocumentTitle";
import type { AdminOverview } from "../types";
import { BrandMark } from "../components/shared/BrandMark";
import { AboutTab } from "../components/admin/AboutTab";
import { ClassesTab } from "../components/admin/ClassesTab";
import { EnquiriesTab } from "../components/admin/EnquiriesTab";
import { FacultyTab } from "../components/admin/FacultyTab";
import { GalleryTab } from "../components/admin/GalleryTab";
import { HomepageTab } from "../components/admin/HomepageTab";
import { ImageSlotsTab } from "../components/admin/ImageSlotsTab";
import { MediaLibraryTab } from "../components/admin/MediaLibraryTab";
import { OverviewTab } from "../components/admin/OverviewTab";
import { ProjectsTab } from "../components/admin/ProjectsTab";
import { SettingsTab } from "../components/admin/SettingsTab";
import { VirtualExhibitionManagerTab } from "../components/admin/virtual/VirtualExhibitionManagerTab";
import { VirtualTourManagerTab } from "../components/admin/VirtualTourManagerTab";

const NAV_ITEMS = [
  { id: "overview", label: "Overview", icon: LayoutDashboard },
  { id: "tour", label: "Virtual Tour Manager", icon: Compass },
  { id: "virtual", label: "Exhibition Room Manager", icon: Layers },
  { id: "slots", label: "Image Slots Manager", icon: ImageIcon },
  { id: "media", label: "Global Media Library", icon: FolderKanban },
  { id: "projects", label: "Projects", icon: FolderKanban },
  { id: "classes", label: "Classes & Groups", icon: Layers },
  { id: "gallery", label: "Gallery", icon: ImageIcon },
  { id: "faculty", label: "Faculty", icon: GraduationCap },
  { id: "homepage", label: "Homepage & Content", icon: LayoutTemplate },
  { id: "timeline", label: "Legacy Timeline", icon: History },
  { id: "enquiries", label: "Enquiries", icon: Mail },
  { id: "settings", label: "Website Settings", icon: Settings },
];

export const AdminDashboardPage: React.FC = () => {
  const { admin, logout } = useAuth();
  const { settings, refresh: refreshSite } = useSite();
  const navigate = useNavigate();

  const [tab, setTab] = useState("overview");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [overview, setOverview] = useState<AdminOverview | null>(null);

  useDocumentTitle("Admin Dashboard – Holy Rock School CMS");

  const loadOverview = useCallback(async () => {
    try {
      setOverview(await api.get<AdminOverview>("/api/admin/overview"));
    } catch {
      // handled gracefully
    }
  }, []);

  useEffect(() => {
    loadOverview();
  }, [loadOverview]);

  const handleMutated = () => {
    loadOverview();
    refreshSite();
  };

  const handleLogout = () => {
    logout();
    navigate("/admin/login");
  };

  const currentLabel = NAV_ITEMS.find((i) => i.id === tab)?.label || "Dashboard";

  return (
    <div className="flex min-h-screen bg-ivory">
      {/* Sidebar Desktop */}
      <aside className="hidden lg:flex lg:w-64 lg:flex-col bg-slatebrand text-ivory-200 border-r border-slatebrand-700">
        <div className="flex h-16 items-center gap-3 border-b border-ivory-50/15 px-5">
          <BrandMark logoUrl={settings.school_logo_url} size="sm" dark />
          <div className="min-w-0 leading-tight">
            <p className="truncate font-serif text-base font-medium text-ivory-50">Administration</p>
            <p className="truncate font-mono text-[10px] uppercase tracking-[0.1em] text-gold">Holy Rock School</p>
          </div>
        </div>
        <nav className="flex-1 space-y-0.5 p-3">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`flex w-full items-center gap-3 px-3.5 py-2.5 font-ui text-[13px] font-medium transition-colors border-l-2 ${
                  active
                    ? "border-gold bg-slatebrand-900 text-ivory-50"
                    : "border-transparent text-ivory-200/75 hover:bg-slatebrand-900/50 hover:text-ivory-50"
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>
        <div className="border-t border-white/10 p-3 space-y-1">
          <Link
            to="/"
            className="flex w-full items-center gap-3 rounded-xl px-3.5 py-2 text-xs font-medium text-slate-300 hover:bg-white/10 hover:text-white"
          >
            <ExternalLink className="h-4 w-4" />
            View Public Site
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center gap-3 rounded-xl px-3.5 py-2 text-xs font-medium text-rose-300 hover:bg-rose-500/15"
          >
            <LogOut className="h-4 w-4" />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Mobile Sidebar Drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="fixed inset-0 bg-navy-950/70" onClick={() => setSidebarOpen(false)} />
          <aside className="relative z-10 flex w-72 flex-col bg-navy-950 text-slate-200 p-4">
            <div className="mb-4 flex items-center justify-between">
              <span className="font-display text-base font-bold text-white">HRS Admin CMS</span>
              <button type="button" onClick={() => setSidebarOpen(false)} className="rounded-lg p-1.5 text-slate-400">
                <X className="h-5 w-5" />
              </button>
            </div>
            <nav className="flex-1 space-y-1">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setTab(item.id);
                      setSidebarOpen(false);
                    }}
                    className={`flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium ${
                      tab === item.id ? "bg-accent-blue text-white" : "text-slate-300 hover:bg-white/10"
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                    {item.label}
                  </button>
                );
              })}
            </nav>
            <button
              type="button"
              onClick={handleLogout}
              className="mt-4 flex items-center gap-2 rounded-xl bg-rose-500/15 px-3.5 py-2.5 text-sm font-semibold text-rose-300"
            >
              <LogOut className="h-4 w-4" /> Sign Out
            </button>
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex flex-1 flex-col min-w-0">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-slate-200 bg-white px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open admin menu"
              className="lg:hidden rounded-lg border border-slate-200 p-2 text-slate-700"
            >
              <Menu className="h-5 w-5" />
            </button>
            <h1 className="font-display text-lg font-bold text-navy-900 sm:text-xl">
              {currentLabel}
            </h1>
          </div>
          <div className="flex items-center gap-3">
            <div className="hidden sm:block text-right leading-tight">
              <p className="text-xs font-bold text-navy-900">{admin?.full_name}</p>
              <p className="text-[11px] text-slate-500">{admin?.email}</p>
            </div>
            <Link
              to="/exhibition"
              target="_blank"
              className="hidden sm:inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              Exhibition
              <ExternalLink className="h-3.5 w-3.5" />
            </Link>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          {tab === "overview" && <OverviewTab overview={overview} onNavigate={setTab} />}
          {tab === "tour" && <VirtualTourManagerTab />}
          {tab === "virtual" && <VirtualExhibitionManagerTab />}
          {tab === "slots" && <ImageSlotsTab />}
          {tab === "media" && <MediaLibraryTab />}
          {tab === "projects" && <ProjectsTab onMutated={handleMutated} />}
          {tab === "classes" && <ClassesTab onMutated={handleMutated} />}
          {tab === "gallery" && <GalleryTab onMutated={handleMutated} />}
          {tab === "faculty" && <FacultyTab onMutated={handleMutated} />}
          {tab === "homepage" && <HomepageTab />}
          {tab === "timeline" && <AboutTab />}
          {tab === "enquiries" && <EnquiriesTab onMutated={handleMutated} />}
          {tab === "settings" && <SettingsTab onMutated={handleMutated} />}
        </main>
      </div>
    </div>
  );
};
