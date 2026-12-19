import React, { useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { ArrowLeft, Menu, X } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { useSite } from "../../context/SiteContext";
import { BrandMark } from "./BrandMark";

export const Navbar: React.FC = () => {
  const { settings } = useSite();
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();

  const schoolName = settings.school_name || "Holy Rock School";
  const established = settings.school_established || "1982";

  const path = location.pathname;
  const isVirtualTour = path.startsWith("/virtual-tour");
  const isExhibition = path.startsWith("/exhibition");
  const isCsDept =
    !isVirtualTour &&
    !isExhibition &&
    (path.startsWith("/cs-department") || path.startsWith("/project"));

  const mainLinkClass = ({ isActive }: { isActive: boolean }) =>
    `font-ui text-[13px] font-medium tracking-[0.01em] pb-1 whitespace-nowrap transition-colors border-b ${
      isActive
        ? "text-slatebrand border-terracotta"
        : "text-charcoal/80 border-transparent hover:text-slatebrand hover:border-slatebrand/30"
    }`;

  const subLinkClass = (active: boolean, darkTheme: boolean) =>
    `whitespace-nowrap font-ui text-xs font-medium pb-0.5 border-b transition-colors shrink-0 ${
      darkTheme
        ? active
          ? "text-gold border-gold"
          : "text-ivory-200/80 border-transparent hover:text-ivory-50"
        : active
          ? "text-slatebrand border-terracotta"
          : "text-charcoal/75 border-transparent hover:text-slatebrand"
    }`;

  return (
    <header className="sticky top-0 z-50 border-b border-ivory-300 bg-ivory-50/95 backdrop-blur-sm">
      {/* Main Institutional Bar (7 public links + separate Admin link) */}
      <div className="mx-auto flex h-16 sm:h-[72px] max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-10">
        <Link
          to="/"
          className="flex items-center gap-3 shrink-0"
          onClick={() => setMobileOpen(false)}
        >
          <BrandMark logoUrl={settings.school_logo_url} size="md" />
          <div className="leading-tight">
            <span className="block font-serif text-base sm:text-lg font-medium tracking-tight text-slatebrand">
              {schoolName}
            </span>
            <span className="block font-mono text-[10px] uppercase tracking-[0.14em] text-charcoal/60">
              Burdwan · Est. {established}
            </span>
          </div>
        </Link>

        {/* Desktop Main Nav */}
        <nav className="hidden xl:flex items-center gap-6" aria-label="Main school navigation">
          <NavLink to="/" end className={mainLinkClass}>Home</NavLink>
          <NavLink
            to="/cs-department"
            className={({ isActive }) => mainLinkClass({ isActive: isActive || isCsDept })}
          >
            Computer Science Department
          </NavLink>
          <NavLink
            to="/exhibition"
            className={({ isActive }) => mainLinkClass({ isActive: isActive || isExhibition })}
          >
            Exhibition
          </NavLink>
          <NavLink
            to="/virtual-tour"
            className={({ isActive }) => mainLinkClass({ isActive: isActive || isVirtualTour })}
          >
            Virtual Tour
          </NavLink>
          <NavLink to="/gallery" className={mainLinkClass}>Gallery</NavLink>
          <NavLink to="/about" className={mainLinkClass}>About Us</NavLink>
          <NavLink to="/contact" className={mainLinkClass}>Contact</NavLink>
          <Link
            to="/admin/login"
            className="ml-2 border-l border-ivory-300 pl-4 font-mono text-[11px] uppercase tracking-[0.1em] text-charcoal/60 hover:text-terracotta"
          >
            Admin
          </Link>
        </nav>

        {/* Mobile/Tablet Menu Toggle */}
        <button
          type="button"
          onClick={() => setMobileOpen((v) => !v)}
          aria-label="Toggle navigation menu"
          aria-expanded={mobileOpen}
          className="xl:hidden inline-flex h-10 w-10 items-center justify-center border border-ivory-300 text-slatebrand"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Independent Secondary Nav 1: Computer Science Department ONLY */}
      {isCsDept && (
        <div className="border-t border-slatebrand-700 bg-slatebrand text-ivory-100">
          <div className="mx-auto flex h-11 max-w-7xl items-center gap-5 sm:gap-7 overflow-x-auto px-4 sm:px-6 lg:px-10">
            <Link
              to="/"
              className="inline-flex shrink-0 items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.12em] text-gold hover:text-ivory-50"
            >
              <ArrowLeft className="h-3 w-3" /> School Home
            </Link>
            <span className="h-4 w-px shrink-0 bg-ivory-50/20" />
            <Link to="/cs-department" className={subLinkClass(path === "/cs-department", true)}>
              Department Home
            </Link>
            <Link to="/cs-department/projects" className={subLinkClass(path === "/cs-department/projects", true)}>
              Projects
            </Link>
            <Link to="/cs-department/innovators" className={subLinkClass(path === "/cs-department/innovators", true)}>
              Student Innovators
            </Link>
            <Link to="/cs-department/gallery" className={subLinkClass(path === "/cs-department/gallery", true)}>
              Department Gallery
            </Link>
            <Link to="/cs-department/activities" className={subLinkClass(path === "/cs-department/activities", true)}>
              Activities
            </Link>
          </div>
        </div>
      )}

      {/* Independent Secondary Nav 2: General Exhibition ONLY */}
      {isExhibition && (
        <div className="border-t border-ivory-300 bg-ivory-200 text-slatebrand">
          <div className="mx-auto flex h-11 max-w-7xl items-center gap-5 sm:gap-7 overflow-x-auto px-4 sm:px-6 lg:px-10">
            <Link
              to="/"
              className="inline-flex shrink-0 items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.12em] text-terracotta hover:text-slatebrand"
            >
              <ArrowLeft className="h-3 w-3" /> School Home
            </Link>
            <span className="h-4 w-px shrink-0 bg-slatebrand/20" />
            <Link to="/exhibition" className={subLinkClass(path === "/exhibition", false)}>
              Exhibition Home
            </Link>
            <Link to="/exhibition#classes" className={subLinkClass(path.startsWith("/exhibition/class-"), false)}>
              Classes
            </Link>
            <Link to="/exhibition/subjects" className={subLinkClass(path === "/exhibition/subjects", false)}>
              Subjects
            </Link>
            <Link to="/exhibition/gallery" className={subLinkClass(path === "/exhibition/gallery", false)}>
              Exhibition Gallery
            </Link>
            <Link to="/exhibition/participants" className={subLinkClass(path === "/exhibition/participants", false)}>
              Participants
            </Link>
          </div>
        </div>
      )}

      {/* Independent Secondary Nav 3: Virtual Tour ONLY */}
      {isVirtualTour && (
        <div className="border-t border-sage/30 bg-sage-light text-slatebrand">
          <div className="mx-auto flex h-11 max-w-7xl items-center gap-5 sm:gap-6 overflow-x-auto px-4 sm:px-6 lg:px-10">
            <Link
              to="/"
              className="inline-flex shrink-0 items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.12em] text-sage-dark hover:text-slatebrand"
            >
              <ArrowLeft className="h-3 w-3" /> School Home
            </Link>
            <span className="h-4 w-px shrink-0 bg-slatebrand/20" />
            <a href="/virtual-tour#top" className={subLinkClass(true, false)}>Tour Home</a>
            <a href="/virtual-tour#school-entrance" className={subLinkClass(false, false)}>School Entrance</a>
            <a href="/virtual-tour#campus" className={subLinkClass(false, false)}>Campus</a>
            <a href="/virtual-tour#facilities" className={subLinkClass(false, false)}>Facilities</a>
            <a href="/virtual-tour#classrooms" className={subLinkClass(false, false)}>Classrooms</a>
            <a href="/virtual-tour#activity-areas" className={subLinkClass(false, false)}>Activity Areas</a>
            <Link to="/cs-department" className={subLinkClass(false, false)}>Computer Science Department</Link>
            <Link to="/cs-department/virtual-tour" className={subLinkClass(false, false)}>Exhibition Rooms</Link>
          </div>
        </div>
      )}

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.nav
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="xl:hidden overflow-hidden border-t border-ivory-300 bg-ivory-50"
            aria-label="Mobile navigation"
          >
            <div className="divide-y divide-ivory-200 px-5 py-2">
              {[
                { label: "Home", to: "/" },
                { label: "Computer Science Department", to: "/cs-department" },
                { label: "Exhibition", to: "/exhibition" },
                { label: "Virtual Tour", to: "/virtual-tour" },
                { label: "Gallery", to: "/gallery" },
                { label: "About Us", to: "/about" },
                { label: "Contact", to: "/contact" },
              ].map((item) => (
                <Link
                  key={item.to}
                  to={item.to}
                  onClick={() => setMobileOpen(false)}
                  className="block py-3.5 font-ui text-base font-medium text-slatebrand active:text-terracotta"
                >
                  {item.label}
                </Link>
              ))}
              <div className="py-3.5">
                <Link
                  to="/admin/login"
                  onClick={() => setMobileOpen(false)}
                  className="font-mono text-xs uppercase tracking-[0.12em] text-charcoal/70 hover:text-terracotta"
                >
                  Administration Login
                </Link>
              </div>
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
};
