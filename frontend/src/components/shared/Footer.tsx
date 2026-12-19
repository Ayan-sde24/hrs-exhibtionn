import React from "react";
import { Link } from "react-router-dom";
import { useSite } from "../../context/SiteContext";
import { BrandMark } from "./BrandMark";

export const Footer: React.FC = () => {
  const { settings, classes } = useSite();
  const schoolName = settings.school_name || "Holy Rock School";
  const location = settings.school_location || "Burdwan, West Bengal, India";
  const established = settings.school_established || "1982";
  const board = settings.school_board || "ICSE / ISC (CISCE)";
  const officialWebsite = settings.official_website || "https://holyrockschool.org/";
  const email = settings.contact_email;
  const phone = settings.contact_phone;

  return (
    <footer className="bg-slatebrand text-ivory-200 border-t border-slatebrand-700">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-10">
        <div className="grid gap-12 md:grid-cols-2 lg:grid-cols-12">
          <div className="lg:col-span-5 space-y-5">
            <div className="flex items-center gap-3.5">
              <BrandMark logoUrl={settings.school_logo_url} size="md" dark />
              <div>
                <h3 className="font-serif text-xl font-medium text-ivory-50">{schoolName}</h3>
                <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-gold">
                  Est. {established} · {board}
                </p>
              </div>
            </div>
            <p className="max-w-sm text-sm leading-relaxed text-ivory-200/75">
              {location}. Committed to academic clarity, character, and thoughtful enquiry across
              the ICSE and ISC educational framework.
            </p>
            <a
              href={officialWebsite}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-block border-b border-gold/60 pb-0.5 font-ui text-xs font-medium tracking-wide text-gold hover:border-ivory-50 hover:text-ivory-50 transition-colors"
            >
              Visit holyrockschool.org
            </a>
          </div>

          <div className="lg:col-span-2">
            <h4 className="mb-4 font-mono text-[10px] uppercase tracking-[0.14em] text-ivory-200/55">
              School
            </h4>
            <ul className="space-y-2.5 text-sm text-ivory-100/85">
              <li><Link to="/" className="hover:text-gold transition-colors">Home</Link></li>
              <li><Link to="/virtual-tour" className="hover:text-gold transition-colors">Virtual Tour</Link></li>
              <li><Link to="/about" className="hover:text-gold transition-colors">About Us</Link></li>
              <li><Link to="/gallery" className="hover:text-gold transition-colors">Gallery</Link></li>
              <li><Link to="/contact" className="hover:text-gold transition-colors">Contact</Link></li>
              <li><Link to="/admin/login" className="hover:text-gold transition-colors">Admin Login</Link></li>
            </ul>
          </div>

          <div className="lg:col-span-2">
            <h4 className="mb-4 font-mono text-[10px] uppercase tracking-[0.14em] text-ivory-200/55">
              Departments
            </h4>
            <ul className="space-y-2.5 text-sm text-ivory-100/85">
              <li><Link to="/cs-department" className="hover:text-gold transition-colors">Computer Science</Link></li>
              <li><Link to="/cs-department/virtual-tour" className="hover:text-gold transition-colors">Virtual Room Tour</Link></li>
              <li><Link to="/exhibition" className="hover:text-gold transition-colors">Exhibition Directory</Link></li>
              {classes.slice(0, 3).map((c) => (
                <li key={c.id}>
                  <Link to={`/exhibition/${c.slug}`} className="hover:text-gold transition-colors">
                    {c.short_label || c.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-3">
            <h4 className="mb-4 font-mono text-[10px] uppercase tracking-[0.14em] text-ivory-200/55">
              Correspondence
            </h4>
            <div className="space-y-2.5 text-sm text-ivory-100/80">
              <p>{location}</p>
              {phone ? (
                <p>
                  <a href={`tel:${phone}`} className="hover:text-gold transition-colors">
                    {phone}
                  </a>
                </p>
              ) : (
                <p className="text-xs italic text-ivory-200/50">
                  Telephone configurable in Administration Settings.
                </p>
              )}
              {email ? (
                <p>
                  <a href={`mailto:${email}`} className="hover:text-gold transition-colors">
                    {email}
                  </a>
                </p>
              ) : (
                <p className="text-xs italic text-ivory-200/50">
                  Official email configurable in Administration Settings.
                </p>
              )}
            </div>
          </div>
        </div>

        <div className="mt-14 flex flex-col gap-3 border-t border-ivory-50/15 pt-6 font-mono text-[11px] text-ivory-200/55 sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {new Date().getFullYear()} {schoolName}, Burdwan. All rights reserved.
          </p>
          <p>ICSE / ISC (CISCE) · Digital Exhibition 2026</p>
        </div>
      </div>
    </footer>
  );
};
