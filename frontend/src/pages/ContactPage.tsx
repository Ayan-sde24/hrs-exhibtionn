import React, { useState } from "react";
import { CheckCircle2 } from "lucide-react";
import { api } from "../api/client";
import { useSite } from "../context/SiteContext";
import { useDocumentTitle } from "../hooks/useDocumentTitle";
import { Breadcrumbs } from "../components/shared/Breadcrumbs";

const ENQUIRY_TYPES = [
  "Admission Enquiry",
  "Exhibition Enquiry",
  "Academic Enquiry",
  "General Enquiry",
  "Other",
];

export const ContactPage: React.FC = () => {
  const { settings } = useSite();
  const [form, setForm] = useState({
    visitor_name: "",
    email: "",
    phone: "",
    subject: "",
    enquiry_type: "Exhibition Enquiry",
    message: "",
    website_url: "",
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [submitted, setSubmitted] = useState(false);

  useDocumentTitle(
    `Contact | ${settings.school_name || "Holy Rock School"}`,
    "Send an admission, exhibition, academic or general enquiry to Holy Rock School, Burdwan."
  );

  const email = settings.contact_email || "";
  const phone = settings.contact_phone || "";
  const address = settings.contact_address || "Holy Rock School, Burdwan, West Bengal, India";
  const website = settings.official_website || "https://holyrockschool.org/";
  const mapsUrl = settings.google_maps_embed_url || "";

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (!form.visitor_name.trim() || !form.email.trim() || !form.subject.trim() || !form.message.trim()) {
      setError("Please complete all required fields.");
      return;
    }
    setSubmitting(true);
    try {
      await api.post("/api/public/enquiries", form);
      setSubmitted(true);
      setForm({
        visitor_name: "",
        email: "",
        phone: "",
        subject: "",
        enquiry_type: "Exhibition Enquiry",
        message: "",
        website_url: "",
      });
    } catch (err: any) {
      setError(err.message || "Unable to submit enquiry. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-ivory min-h-screen">
      <section className="border-b border-ivory-300 bg-white py-14 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-10">
          <Breadcrumbs items={[{ label: "Home", to: "/" }, { label: "Contact" }]} />
          <p className="kicker mt-6 text-terracotta">Correspondence</p>
          <h1 className="mt-2 font-serif text-4xl font-normal text-slatebrand sm:text-5xl">
            Contact the School
          </h1>
          <p className="mt-4 max-w-2xl text-base text-charcoal/75">
            Enquiries regarding admissions, academic programmes, or the annual exhibition may be
            submitted directly below.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-10">
        <div className="grid gap-14 lg:grid-cols-12">
          <div className="space-y-8 lg:col-span-4">
            <div className="space-y-6 border-t border-slatebrand/25 pt-6">
              <div>
                <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-terracotta">Address</p>
                <p className="mt-1.5 text-sm leading-relaxed text-slatebrand">{address}</p>
              </div>
              <div>
                <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-terracotta">Telephone</p>
                {phone ? (
                  <a href={`tel:${phone}`} className="mt-1.5 block text-sm text-slatebrand hover:text-terracotta">
                    {phone}
                  </a>
                ) : (
                  <p className="mt-1.5 text-xs italic text-charcoal/55">
                    Configurable via Administration Settings.
                  </p>
                )}
              </div>
              <div>
                <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-terracotta">Official Email</p>
                {email ? (
                  <div className="mt-1.5 space-y-2">
                    <p className="text-sm text-slatebrand">{email}</p>
                    <a
                      href={`mailto:${email}`}
                      className="inline-block border-b border-slatebrand pb-0.5 text-xs font-medium text-slatebrand hover:border-terracotta hover:text-terracotta"
                    >
                      Write directly via email
                    </a>
                  </div>
                ) : (
                  <p className="mt-1.5 text-xs italic text-charcoal/55">
                    Verified official email not yet configured.
                  </p>
                )}
              </div>
              <div>
                <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-terracotta">Website</p>
                <a
                  href={website}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-1.5 block border-b border-ivory-300 pb-0.5 text-sm text-slatebrand hover:text-terracotta w-fit"
                >
                  {website}
                </a>
              </div>
            </div>

            {mapsUrl ? (
              <div className="overflow-hidden border border-ivory-300 aspect-[4/3]">
                <iframe
                  title="Holy Rock School location map"
                  src={mapsUrl}
                  className="h-full w-full border-0"
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                />
              </div>
            ) : (
              <div className="border border-dashed border-ivory-300 bg-ivory-200/50 p-6 text-center text-xs text-charcoal/60">
                Map embed URL may be configured in Administration Settings.
              </div>
            )}
          </div>

          <div className="lg:col-span-8">
            <div className="border border-ivory-300 bg-white p-6 sm:p-10">
              <h2 className="font-serif text-3xl font-normal text-slatebrand">Enquiry Form</h2>
              <p className="mt-2 text-sm text-charcoal/70">
                Messages are stored securely for review by the school administration.
              </p>

              {submitted ? (
                <div className="mt-8 border border-sage/40 bg-sage-light/60 p-8 text-center">
                  <CheckCircle2 className="mx-auto h-8 w-8 text-sage-dark" />
                  <h3 className="mt-3 font-serif text-2xl text-slatebrand">Enquiry Received</h3>
                  <p className="mt-2 text-sm text-charcoal/75">
                    Thank you for writing to Holy Rock School. Your message has been recorded.
                  </p>
                  <button
                    type="button"
                    onClick={() => setSubmitted(false)}
                    className="mt-6 border-b border-slatebrand pb-0.5 font-ui text-xs font-medium text-slatebrand hover:text-terracotta"
                  >
                    Submit another enquiry
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="mt-8 space-y-6">
                  <input
                    type="text"
                    name="website_url"
                    tabIndex={-1}
                    autoComplete="off"
                    value={form.website_url}
                    onChange={(e) => setForm({ ...form, website_url: e.target.value })}
                    className="hidden"
                  />

                  <div className="grid gap-6 sm:grid-cols-2">
                    <label className="block">
                      <span className="font-mono text-[10px] uppercase tracking-[0.1em] text-charcoal/65">
                        Parent / Visitor Name *
                      </span>
                      <input
                        type="text"
                        required
                        value={form.visitor_name}
                        onChange={(e) => setForm({ ...form, visitor_name: e.target.value })}
                        className="mt-1.5 w-full border-b border-slatebrand/35 bg-transparent py-2 text-sm text-slatebrand outline-none focus:border-terracotta"
                      />
                    </label>
                    <label className="block">
                      <span className="font-mono text-[10px] uppercase tracking-[0.1em] text-charcoal/65">
                        Email Address *
                      </span>
                      <input
                        type="email"
                        required
                        value={form.email}
                        onChange={(e) => setForm({ ...form, email: e.target.value })}
                        className="mt-1.5 w-full border-b border-slatebrand/35 bg-transparent py-2 text-sm text-slatebrand outline-none focus:border-terracotta"
                      />
                    </label>
                  </div>

                  <div className="grid gap-6 sm:grid-cols-2">
                    <label className="block">
                      <span className="font-mono text-[10px] uppercase tracking-[0.1em] text-charcoal/65">
                        Telephone
                      </span>
                      <input
                        type="tel"
                        value={form.phone}
                        onChange={(e) => setForm({ ...form, phone: e.target.value })}
                        className="mt-1.5 w-full border-b border-slatebrand/35 bg-transparent py-2 text-sm text-slatebrand outline-none focus:border-terracotta"
                      />
                    </label>
                    <label className="block">
                      <span className="font-mono text-[10px] uppercase tracking-[0.1em] text-charcoal/65">
                        Enquiry Category *
                      </span>
                      <select
                        value={form.enquiry_type}
                        onChange={(e) => setForm({ ...form, enquiry_type: e.target.value })}
                        className="mt-1.5 w-full border-b border-slatebrand/35 bg-transparent py-2 text-sm text-slatebrand outline-none focus:border-terracotta"
                      >
                        {ENQUIRY_TYPES.map((t) => (
                          <option key={t} value={t}>{t}</option>
                        ))}
                      </select>
                    </label>
                  </div>

                  <label className="block">
                    <span className="font-mono text-[10px] uppercase tracking-[0.1em] text-charcoal/65">
                      Subject *
                    </span>
                    <input
                      type="text"
                      required
                      value={form.subject}
                      onChange={(e) => setForm({ ...form, subject: e.target.value })}
                      className="mt-1.5 w-full border-b border-slatebrand/35 bg-transparent py-2 text-sm text-slatebrand outline-none focus:border-terracotta"
                    />
                  </label>

                  <label className="block">
                    <span className="font-mono text-[10px] uppercase tracking-[0.1em] text-charcoal/65">
                      Message *
                    </span>
                    <textarea
                      required
                      rows={5}
                      minLength={5}
                      value={form.message}
                      onChange={(e) => setForm({ ...form, message: e.target.value })}
                      className="mt-1.5 w-full border border-slatebrand/25 bg-ivory-50 p-3 text-sm text-slatebrand outline-none focus:border-terracotta"
                    />
                  </label>

                  {error && (
                    <p className="border-l-2 border-terracotta bg-terracotta-light px-4 py-2 text-xs text-terracotta-dark">
                      {error}
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={submitting}
                    className="bg-slatebrand px-8 py-3.5 font-ui text-sm font-medium text-ivory-50 hover:bg-terracotta transition-colors disabled:opacity-50"
                  >
                    {submitting ? "Sending..." : "Submit Enquiry"}
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
