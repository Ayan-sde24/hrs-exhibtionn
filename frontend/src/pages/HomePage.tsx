import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { api, resolveMediaUrl } from "../api/client";
import { useSite } from "../context/SiteContext";
import { useDocumentTitle } from "../hooks/useDocumentTitle";
import type { FacultyMember, HomepageSection, TimelineItem } from "../types";
import { FacultyCard } from "../components/shared/FacultyCard";
import { FeatureCard } from "../components/shared/FeatureCard";
import { ImageSlotFrame, type ImageSlotData } from "../components/shared/ImageSlotFrame";
import { SectionHeading } from "../components/shared/SectionHeading";

export const HomePage: React.FC = () => {
  const { settings, classes } = useSite();
  const [sections, setSections] = useState<Record<string, HomepageSection>>({});
  const [timeline, setTimeline] = useState<TimelineItem[]>([]);
  const [faculty, setFaculty] = useState<FacultyMember[]>([]);
  const [slots, setSlots] = useState<Record<string, ImageSlotData>>({});

  useDocumentTitle(
    `${settings.school_name || "Holy Rock School"}, Burdwan | Established ${settings.school_established || "1982"}`,
    "Holy Rock School, Burdwan, West Bengal. ICSE and ISC (CISCE) education founded in 1982."
  );

  useEffect(() => {
    Promise.all([
      api.get<HomepageSection[]>("/api/public/homepage").catch(() => []),
      api.get<TimelineItem[]>("/api/public/timeline").catch(() => []),
      api.get<FacultyMember[]>("/api/public/faculty").catch(() => []),
      api.get<{ by_key: Record<string, ImageSlotData> }>("/api/public/image-slots?page_scope=homepage").catch(() => ({ by_key: {} })),
    ]).then(([secList, tl, fac, slotRes]) => {
      const map: Record<string, HomepageSection> = {};
      secList.forEach((s) => {
        map[s.section_key] = s;
      });
      setSections(map);
      setTimeline(tl);
      setFaculty(fac);
      setSlots(slotRes.by_key || {});
    });
  }, []);

  const hero = sections.hero;
  const welcome = sections.welcome;
  const whyChoose = sections.why_choose;
  const curriculum = sections.curriculum;
  const cocurricular = sections.cocurricular;
  const philosophy = sections.about_philosophy;
  const schoolName = settings.school_name || "Holy Rock School";
  const established = settings.school_established || "1982";

  return (
    <div className="bg-ivory text-charcoal">
      {/* HERO: Full-width editorial left-aligned composition */}
      <section className="relative overflow-hidden bg-slatebrand text-ivory-50">
        {(slots.home_hero?.desktop_url || hero?.image_url) && (
          <img
            src={resolveMediaUrl(slots.home_hero?.desktop_url || hero?.image_url)}
            alt={slots.home_hero?.alt_text || schoolName}
            style={{ objectPosition: slots.home_hero?.focal_position || "center" }}
            className="absolute inset-0 h-full w-full object-cover opacity-40"
          />
        )}
        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(90deg, rgba(16,27,35,0.92) 0%, rgba(24,42,54,0.78) 55%, rgba(24,42,54,0.45) 100%)",
          }}
        />

        <div className="relative mx-auto max-w-7xl px-4 py-24 sm:px-6 sm:py-32 lg:px-10 lg:py-40">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="max-w-3xl"
          >
            <p className="kicker text-gold">
              {settings.school_location || "Burdwan, West Bengal"} · Est. {established}
            </p>
            <h1 className="mt-6 font-serif text-4xl font-normal leading-[1.08] tracking-tight sm:text-6xl lg:text-[4.25rem]">
              Education is more than what we learn.{" "}
              <em className="italic text-gold">It is what we become.</em>
            </h1>
            <p className="mt-7 max-w-xl text-base leading-[1.7] text-ivory-100/85 sm:text-lg">
              At {schoolName}, we believe education should develop knowledge, confidence,
              creativity and the ability to think independently.
            </p>

            <div className="mt-10 flex flex-wrap items-center gap-7">
              <Link
                to="/exhibition"
                className="inline-flex items-center gap-2.5 bg-terracotta px-6 py-3.5 font-ui text-sm font-medium text-ivory-50 hover:bg-terracotta-dark transition-colors"
              >
                Explore the Exhibition
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/about"
                className="border-b border-ivory-50/50 pb-1 font-ui text-sm font-medium text-ivory-100 hover:border-gold hover:text-gold transition-colors"
              >
                Discover Our School
              </Link>
            </div>
          </motion.div>
        </div>

        {/* Quiet bottom archival caption */}
        <div className="relative border-t border-ivory-50/15 bg-slatebrand-950/60">
          <div className="mx-auto flex max-w-7xl flex-col gap-2 px-4 py-3.5 font-mono text-[10px] uppercase tracking-[0.12em] text-ivory-200/70 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-10">
            <span>{settings.school_board || "ICSE / ISC (CISCE)"} Curriculum</span>
            <span>
              {settings.exhibition_dates || "Annual Science & Computer Exhibition 2026"}
            </span>
          </div>
        </div>
      </section>

      {/* A. SCHOOL INTRODUCTION */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 sm:py-28 lg:px-10">
        <div className="grid items-start gap-12 lg:grid-cols-12">
          <div className="lg:col-span-5 space-y-6">
            <SectionHeading
              eyebrow="School Introduction"
              title={welcome?.title || "A Tradition of Thoughtful Learning"}
            />
            <p className="text-base leading-[1.75] text-charcoal/80">
              {welcome?.body ||
                "Founded in 1982 in Burdwan, West Bengal, Holy Rock School serves families seeking a disciplined, compassionate education under the ICSE and ISC framework."}
            </p>
            <div className="grid grid-cols-2 gap-6 border-t border-ivory-300 pt-6">
              <div>
                <p className="font-serif text-3xl text-slatebrand">{established}</p>
                <p className="mt-1 font-mono text-[10px] uppercase tracking-[0.12em] text-charcoal/55">
                  Year Founded
                </p>
              </div>
              <div>
                <p className="font-serif text-3xl text-slatebrand">ICSE / ISC</p>
                <p className="mt-1 font-mono text-[10px] uppercase tracking-[0.12em] text-charcoal/55">
                  CISCE Board
                </p>
              </div>
            </div>
            <Link
              to="/about"
              className="inline-flex items-center gap-2 border-b border-slatebrand pb-1 font-ui text-sm font-medium text-slatebrand hover:border-terracotta hover:text-terracotta transition-colors"
            >
              Read our institutional profile
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="lg:col-span-7 grid gap-5 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <ImageSlotFrame
                slot={slots.home_school_building}
                fallbackLabel="School Building Photograph"
                aspectClass="aspect-[16/10]"
              />
            </div>
            <ImageSlotFrame
              slot={slots.home_campus}
              fallbackLabel="Campus Photograph"
              aspectClass="aspect-[16/10]"
            />
            <ImageSlotFrame
              slot={slots.home_classroom}
              fallbackLabel="Classroom Photograph"
              aspectClass="aspect-[4/3]"
            />
          </div>
        </div>
      </section>

      {/* B. EDUCATIONAL PHILOSOPHY (Minimal editorial pull-quote band) */}
      <section className="border-y border-ivory-300 bg-white py-20 sm:py-24">
        <div className="mx-auto max-w-4xl px-4 text-center sm:px-6">
          <p className="kicker text-sage">Educational Philosophy</p>
          <blockquote className="mt-6 font-serif text-2xl font-normal italic leading-[1.45] text-slatebrand sm:text-3xl lg:text-[2.2rem]">
            "{philosophy?.body ||
              "Students retain knowledge best when they build, explain, observe and question concepts firsthand rather than memorising printed pages."}"
          </blockquote>
          <p className="mt-6 font-mono text-[11px] uppercase tracking-[0.14em] text-charcoal/55">
            {schoolName}, Burdwan
          </p>
        </div>
      </section>

      {/* C. INSTITUTIONAL LEGACY SINCE 1982 (Editorial horizontal ledger) */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 sm:py-28 lg:px-10">
        <div className="grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <SectionHeading
              eyebrow="Institutional Legacy"
              title="Since 1982"
              subtitle="Confirmed foundations and editable institutional milestones maintained by the school administration."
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
                  <p className="mt-1.5 text-sm leading-relaxed text-charcoal/75">
                    {item.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* D. CURRICULUM (Clean typographic columns) */}
      <section className="border-y border-ivory-300 bg-ivory-200/45 py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-10">
          <SectionHeading
            eyebrow="Academic Structure"
            title={curriculum?.title || "Our Curriculum"}
            subtitle={curriculum?.subtitle}
          />
          <div className="mt-14 grid gap-x-10 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
            {(curriculum?.items || []).map((stage: any, idx: number) => (
              <article key={idx} className="border-t border-slatebrand/25 pt-5">
                <span className="font-mono text-[11px] text-sage">
                  Stage {String(idx + 1).padStart(2, "0")}
                </span>
                <h3 className="mt-2 font-serif text-2xl font-normal text-slatebrand">
                  {stage.stage}
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-charcoal/75">
                  {stage.description}
                </p>
                {Array.isArray(stage.highlights) && stage.highlights.length > 0 && (
                  <p className="mt-4 font-mono text-[11px] text-charcoal/60">
                    {stage.highlights.join(" · ")}
                  </p>
                )}
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* E. CO-CURRICULAR ACTIVITIES & CAMPUS LIFE */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 sm:py-28 lg:px-10">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <SectionHeading
            eyebrow="Campus &amp; School Life"
            title="Beyond the Classroom"
            subtitle="Athletics, music, cultural gatherings, exhibitions, and student leadership."
          />
          <Link
            to="/gallery"
            className="shrink-0 border-b border-slatebrand pb-1 font-ui text-sm font-medium text-slatebrand hover:border-terracotta hover:text-terracotta transition-colors"
          >
            View school gallery
          </Link>
        </div>

        <div className="mt-12 grid gap-6 md:grid-cols-12">
          <div className="md:col-span-7">
            <ImageSlotFrame slot={slots.home_sports} fallbackLabel="Sports Photograph" aspectClass="aspect-[16/10]" />
          </div>
          <div className="md:col-span-5">
            <ImageSlotFrame slot={slots.home_cultural} fallbackLabel="Cultural Activity Photograph" aspectClass="aspect-[4/3]" />
          </div>
          <div className="md:col-span-4">
            <ImageSlotFrame slot={slots.home_student_learning} fallbackLabel="Student Learning Photograph" aspectClass="aspect-[4/3]" />
          </div>
          <div className="md:col-span-4">
            <ImageSlotFrame slot={slots.home_celebration} fallbackLabel="School Celebration Photograph" aspectClass="aspect-[4/3]" />
          </div>
          <div className="md:col-span-4">
            <ImageSlotFrame slot={slots.home_faculty} fallbackLabel="Faculty Photograph" aspectClass="aspect-[4/3]" />
          </div>
        </div>
      </section>

      {/* F. WHY CHOOSE HOLY ROCK SCHOOL (Numbered editorial index) */}
      <section className="border-t border-ivory-300 bg-white py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-10">
          <SectionHeading
            eyebrow="Institutional Commitments"
            title={whyChoose?.title || "Foundations of School Life"}
            subtitle={whyChoose?.subtitle}
          />
          <div className="mt-12 grid gap-x-10 gap-y-8 sm:grid-cols-2 lg:grid-cols-4">
            {(whyChoose?.items || []).map((pillar: any, idx: number) => (
              <FeatureCard
                key={idx}
                index={idx}
                title={pillar.title}
                description={pillar.description}
              />
            ))}
          </div>
        </div>
      </section>

      {/* G. COMPUTER SCIENCE DEPARTMENT INTRO (Dark technical editorial contrast) */}
      <section className="bg-slatebrand text-ivory-50 py-20 sm:py-28">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-10">
          <div className="grid items-center gap-12 lg:grid-cols-12">
            <div className="lg:col-span-6 space-y-5">
              <p className="kicker text-gold">Academic Department</p>
              <h2 className="font-serif text-3xl font-normal leading-[1.15] sm:text-5xl">
                Computer Science Department
              </h2>
              <p className="text-base leading-[1.75] text-ivory-200/80">
                Examine working network topologies, digital logic circuits, Java fundamentals,
                cybersecurity sorting systems, artificial neural networks, and pathfinding
                algorithms prepared across Classes 8, 9 and XI.
              </p>
              <div className="flex flex-wrap gap-6 pt-3">
                <Link
                  to="/cs-department"
                  className="inline-flex items-center gap-2 bg-gold px-6 py-3 font-ui text-sm font-medium text-slatebrand-950 hover:bg-ivory-50 transition-colors"
                >
                  Enter Department
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  to="/cs-department/virtual-tour"
                  className="border-b border-ivory-200/50 pb-1 font-ui text-sm font-medium text-ivory-100 hover:border-gold hover:text-gold transition-colors"
                >
                  Open Virtual Room Tour
                </Link>
              </div>
            </div>

            <div className="lg:col-span-6 space-y-6">
              <ImageSlotFrame
                slot={slots.home_cs_department}
                fallbackLabel="Computer Science Department Photograph"
                aspectClass="aspect-[16/10]"
                variant="code"
              />
              <div className="divide-y divide-ivory-50/15 border-t border-b border-ivory-50/15">
                {classes.map((cls) => (
                  <Link
                    key={cls.id}
                    to={`/cs-department/${cls.slug}/section-1`}
                    className="group flex items-center justify-between py-4 transition-colors hover:pl-2"
                  >
                    <div>
                      <p className="font-serif text-xl text-ivory-50 group-hover:text-gold transition-colors">
                        {cls.name}
                      </p>
                      <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-ivory-200/55">
                        {cls.group_count} {cls.group_count === 1 ? "Group" : "Groups"} · Section 1 &amp; Section 2
                      </p>
                    </div>
                    <ArrowRight className="h-4 w-4 text-gold opacity-70 group-hover:opacity-100" />
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* H. GENERAL EXHIBITION INTRODUCTION (Digital Museum feel) */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 sm:py-28 lg:px-10">
        <div className="grid items-center gap-12 lg:grid-cols-12">
          <div className="lg:col-span-6 order-2 lg:order-1">
            <ImageSlotFrame
              slot={slots.home_exhibition}
              fallbackLabel="Exhibition Photograph"
              aspectClass="aspect-[16/10]"
              variant="school"
            />
          </div>
          <div className="lg:col-span-6 order-1 lg:order-2 space-y-5">
            <SectionHeading
              eyebrow="Digital Museum"
              title="The School Exhibition"
              subtitle="Browse student working models, explanatory charts, team rosters and interactive demonstrations organized by class and physical display section."
            />
            <div className="pt-2">
              <Link
                to="/exhibition"
                className="inline-flex items-center gap-2 border border-slatebrand px-6 py-3 font-ui text-sm font-medium text-slatebrand hover:bg-slatebrand hover:text-ivory-50 transition-colors"
              >
                Browse Exhibition Catalogue
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* I. FACULTY */}
      {faculty.length > 0 && (
        <section className="border-t border-ivory-300 bg-white py-20 sm:py-24">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-10">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
              <SectionHeading
                eyebrow="Faculty"
                title="Educators &amp; Mentors"
                subtitle="Profiles maintained directly by the school administration."
              />
              <Link to="/about" className="border-b border-slatebrand pb-1 text-sm font-medium text-slatebrand">
                All faculty
              </Link>
            </div>
            <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {faculty.slice(0, 4).map((m) => (
                <FacultyCard key={m.id} member={m} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* J. CONTACT & ADMISSION ENQUIRY */}
      <section className="border-t border-ivory-300 bg-ivory-200/60 py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-10">
          <div className="grid gap-10 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-7">
              <p className="kicker text-terracotta">Admissions &amp; Enquiries</p>
              <h2 className="mt-3 font-serif text-3xl font-normal leading-[1.15] text-slatebrand sm:text-5xl">
                We welcome enquiries from parents, educators and visitors.
              </h2>
              <p className="mt-4 max-w-xl text-base leading-relaxed text-charcoal/75">
                Reach the school office regarding admissions, academic information, or the
                Computer Science and Science Exhibition.
              </p>
            </div>
            <div className="lg:col-span-5 flex flex-wrap gap-4 lg:justify-end">
              <Link
                to="/contact"
                className="inline-flex items-center gap-2 bg-slatebrand px-7 py-3.5 font-ui text-sm font-medium text-ivory-50 hover:bg-terracotta transition-colors"
              >
                Make an Enquiry
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
