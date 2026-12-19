import React, { useEffect, useState } from "react";
import { api } from "../api/client";
import { useSite } from "../context/SiteContext";
import { useDocumentTitle } from "../hooks/useDocumentTitle";
import type { FacultyMember, HomepageSection, TimelineItem } from "../types";
import { Breadcrumbs } from "../components/shared/Breadcrumbs";
import { CTASection } from "../components/shared/CTASection";
import { EmptyState } from "../components/shared/EmptyState";
import { FacultyCard } from "../components/shared/FacultyCard";
import { FeatureCard } from "../components/shared/FeatureCard";
import { ImageSlotFrame, type ImageSlotData } from "../components/shared/ImageSlotFrame";
import { SectionHeading } from "../components/shared/SectionHeading";

export const AboutPage: React.FC = () => {
  const { settings } = useSite();
  const [sections, setSections] = useState<Record<string, HomepageSection>>({});
  const [timeline, setTimeline] = useState<TimelineItem[]>([]);
  const [faculty, setFaculty] = useState<FacultyMember[]>([]);
  const [slots, setSlots] = useState<Record<string, ImageSlotData>>({});

  useDocumentTitle(
    `About Us | ${settings.school_name || "Holy Rock School"}, Burdwan`,
    "History, vision, mission, faculty and educational philosophy of Holy Rock School, established in 1982."
  );

  useEffect(() => {
    Promise.all([
      api.get<HomepageSection[]>("/api/public/homepage").catch(() => []),
      api.get<TimelineItem[]>("/api/public/timeline").catch(() => []),
      api.get<FacultyMember[]>("/api/public/faculty").catch(() => []),
      api.get<{ by_key: Record<string, ImageSlotData> }>("/api/public/image-slots?page_scope=about").catch(() => ({ by_key: {} })),
    ]).then(([secs, tl, fac, slotRes]) => {
      const map: Record<string, HomepageSection> = {};
      secs.forEach((s) => (map[s.section_key] = s));
      setSections(map);
      setTimeline(tl);
      setFaculty(fac);
      setSlots(slotRes.by_key || {});
    });
  }, []);

  const vision = sections.about_vision;
  const philosophy = sections.about_philosophy;
  const whyChoose = sections.why_choose;

  return (
    <div className="bg-ivory">
      <section className="border-b border-ivory-300 bg-white py-14 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-10">
          <Breadcrumbs items={[{ label: "Home", to: "/" }, { label: "About Us" }]} />
          <p className="kicker mt-6 text-terracotta">
            Established {settings.school_established || "1982"} · {settings.school_board || "ICSE / ISC (CISCE)"}
          </p>
          <h1 className="mt-2 font-serif text-4xl font-normal text-slatebrand sm:text-5xl">
            About {settings.school_name || "Holy Rock School"}
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-[1.7] text-charcoal/75">
            {settings.school_location || "Burdwan, West Bengal, India"}. An educational institution
            built upon academic clarity, character, and hands-on enquiry.
          </p>
          {settings.official_website && (
            <a
              href={settings.official_website}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-5 inline-block border-b border-slatebrand pb-0.5 font-ui text-xs font-medium text-slatebrand hover:border-terracotta hover:text-terracotta"
            >
              Official website: {settings.official_website}
            </a>
          )}
        </div>
      </section>

      {/* About Us Editorial Photography Slots (6 predefined slots) */}
      <section className="mx-auto max-w-7xl px-4 pt-12 sm:px-6 lg:px-10">
        <div className="grid gap-6 md:grid-cols-12">
          <div className="md:col-span-6">
            <ImageSlotFrame slot={slots.about_history} fallbackLabel="Institutional History Photograph" aspectClass="aspect-[16/10]" />
          </div>
          <div className="md:col-span-6">
            <ImageSlotFrame slot={slots.about_campus} fallbackLabel="School Campus Photograph" aspectClass="aspect-[16/10]" />
          </div>
          <div className="md:col-span-4">
            <ImageSlotFrame slot={slots.about_building} fallbackLabel="School Building Photograph" aspectClass="aspect-[4/3]" />
          </div>
          <div className="md:col-span-4">
            <ImageSlotFrame slot={slots.about_classroom} fallbackLabel="Classroom Photograph" aspectClass="aspect-[4/3]" />
          </div>
          <div className="md:col-span-4">
            <ImageSlotFrame slot={slots.about_student_activity} fallbackLabel="Student Activity Photograph" aspectClass="aspect-[4/3]" />
          </div>
          <div className="md:col-span-12">
            <ImageSlotFrame slot={slots.about_event} fallbackLabel="School Event Photograph" aspectClass="aspect-[16/9]" />
          </div>
        </div>
      </section>

      {/* Legacy Timeline */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-24 lg:px-10">
        <div className="grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <SectionHeading
              eyebrow="Institutional Heritage"
              title="Our Legacy"
              subtitle="Verified milestones maintained directly by school administrators."
            />
          </div>
          <div className="lg:col-span-8 divide-y divide-ivory-300 border-t border-b border-ivory-300">
            {timeline.map((item) => (
              <div key={item.id} className="grid gap-3 py-6 sm:grid-cols-12 sm:gap-6">
                <div className="sm:col-span-3">
                  <span className="font-serif text-2xl text-terracotta">{item.period_label}</span>
                </div>
                <div className="sm:col-span-9">
                  <h3 className="font-ui text-base font-semibold text-slatebrand">{item.title}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-charcoal/75">{item.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Vision & Mission */}
      <section className="border-y border-ivory-300 bg-white py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-10">
          <SectionHeading
            eyebrow="Vision &amp; Mission"
            title={vision?.title || "Guiding Principles"}
            subtitle={vision?.body || vision?.subtitle}
          />
          <div className="mt-12 grid gap-x-10 gap-y-8 sm:grid-cols-2 lg:grid-cols-4">
            {(vision?.items || []).map((item: any, idx: number) => (
              <FeatureCard key={idx} index={idx} title={item.title} description={item.description} />
            ))}
          </div>
        </div>
      </section>

      {/* Faculty */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-24 lg:px-10">
        <SectionHeading
          eyebrow="Educators"
          title="Faculty &amp; Staff"
          subtitle="Verified teacher profiles are published directly through the Administration portal."
        />
        <div className="mt-10">
          {faculty.length === 0 ? (
            <EmptyState
              title="Faculty directory awaiting verified entries"
              description="No fabricated staff details are displayed. Add faculty names, portraits, designations, and biographies in Administration > Faculty."
            />
          ) : (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {faculty.map((member) => (
                <FacultyCard key={member.id} member={member} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Why Choose */}
      <section className="border-y border-ivory-300 bg-ivory-200/50 py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-10">
          <SectionHeading
            eyebrow="Key Commitments"
            title={whyChoose?.title || "Why Choose Holy Rock School"}
            subtitle={whyChoose?.subtitle}
          />
          <div className="mt-12 grid gap-x-10 gap-y-8 sm:grid-cols-2 lg:grid-cols-4">
            {(whyChoose?.items || []).map((p: any, i: number) => (
              <FeatureCard key={i} index={i} title={p.title} description={p.description} />
            ))}
          </div>
        </div>
      </section>

      {/* Educational Philosophy */}
      <section className="mx-auto max-w-4xl px-4 py-20 text-center sm:px-6">
        <p className="kicker text-sage">Educational Philosophy</p>
        <h2 className="mt-3 font-serif text-3xl font-normal text-slatebrand sm:text-4xl">
          {philosophy?.title || "Learning Through Understanding"}
        </h2>
        <p className="mt-5 font-serif text-lg italic leading-relaxed text-charcoal/80">
          {philosophy?.body}
        </p>
      </section>

      <CTASection
        title="Visit the Digital Exhibition"
        subtitle="Explore working models, explanatory charts and interactive demonstrations created by our students."
      />
    </div>
  );
};
