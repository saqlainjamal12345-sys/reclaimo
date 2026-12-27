import React, { useEffect, useState } from 'react';
import {
  Briefcase,
  MapPin,
  Clock,
  CheckCircle2,
  Send,
  Upload,
  Sparkles,
  Users,
} from 'lucide-react';
import { siteConfig } from '../data/siteConfig';
import { useReclaimo } from '../context/ReclaimoContext';
import FinalCTASection from '../components/FinalCTASection';
import HeroBackdrop from '../components/HeroBackdrop';

export default function CareersPage() {
  const { careers } = siteConfig;
  const { publicData, submitCareerApplication } = useReclaimo();
  const liveOpenings = Array.isArray(publicData.careerOpenings)
    ? publicData.careerOpenings
    : careers.openings;

  const [selectedDept, setSelectedDept] = useState('All');
  const [form, setForm] = useState({
    fullName: '',
    email: '',
    phone: '',
    cityState: 'Pan-India',
    roleTitle: liveOpenings[0]?.title || 'General Talent Pool (Pan-India)',
    experience: '1–3 Years',
    portfolioUrl: '',
    resumeName: '',
    coverNote: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [submittedApp, setSubmittedApp] = useState(null);

  useEffect(() => {
    if (liveOpenings.length > 0 && !liveOpenings.some((j) => j.title === form.roleTitle)) {
      if (form.roleTitle !== 'General Talent Pool (Pan-India)') {
        setForm((prev) => ({ ...prev, roleTitle: liveOpenings[0].title }));
      }
    }
  }, [liveOpenings, form.roleTitle]);

  const departments = ['All', ...new Set(liveOpenings.map((j) => j.department))];
  const filteredJobs =
    selectedDept === 'All'
      ? liveOpenings
      : liveOpenings.filter((j) => j.department === selectedDept);

  const handleApplyClick = (jobTitle) => {
    setForm((prev) => ({ ...prev, roleTitle: jobTitle }));
    const el = document.getElementById('career-apply-form');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.fullName.trim() || !form.email.trim() || !form.phone.trim()) return;
    setSubmitting(true);
    try {
      const res = await submitCareerApplication(form);
      setSubmittedApp(res);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-[#07110D] text-[#F3F7F4]">
      {/* Hero Header */}
      <section className="relative overflow-hidden border-b border-[#25523C] bg-[#0B1912] py-16 sm:py-20">
        <HeroBackdrop />
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <span className="inline-flex items-center gap-2 rounded-full border border-[#FDCB04]/50 bg-[#10291D] px-3.5 py-1 text-xs font-bold uppercase tracking-widest text-[#FDCB04]">
            <Briefcase className="h-3.5 w-3.5 text-[#5BB42D]" />
            <span>{careers.eyebrow}</span>
          </span>
          <h1 className="mt-4 max-w-3xl font-display text-3xl font-extrabold sm:text-5xl">
            {careers.heading}
          </h1>
          <p className="mt-4 max-w-2xl text-base text-[#C2D1C8] sm:text-lg">
            {careers.subheading}
          </p>
        </div>
      </section>

      {/* Culture & Perks */}
      <section className="border-b border-[#25523C] bg-[#07110D] py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-[#5BB42D]">
            <Users className="h-4 w-4" />
            <span>Life at Reclaimo Sustainable Energy</span>
          </div>
          <h2 className="mt-2 font-display text-2xl font-extrabold text-[#F3F7F4] sm:text-3xl">
            Why Build Your Career With Us
          </h2>

          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {careers.perks.map((perk) => (
              <div
                key={perk.title}
                className="rounded-xl border border-[#25523C] bg-[#0E2018] p-5 transition hover:border-[#FDCB04]"
              >
                <Sparkles className="h-5 w-5 text-[#FDCB04]" />
                <h3 className="mt-3 font-display text-base font-bold text-[#F3F7F4]">
                  {perk.title}
                </h3>
                <p className="mt-1.5 text-sm text-[#C2D1C8]">{perk.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Open Roles Across Pan-India */}
      <section className="border-b border-[#25523C] bg-[#0B1912] py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-[#FDCB04]">
                Open Positions (Pan-India)
              </p>
              <h2 className="mt-1 font-display text-3xl font-extrabold text-[#F3F7F4]">
                Current Openings ({filteredJobs.length})
              </h2>
            </div>

            <div className="flex flex-wrap gap-2">
              {departments.map((d) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => setSelectedDept(d)}
                  className={`rounded-xl px-3.5 py-2 text-xs font-bold transition ${
                    selectedDept === d
                      ? 'bg-[#FDCB04] text-[#07110D]'
                      : 'border border-[#25523C] bg-[#0E2018] text-[#D6E2DB] hover:border-[#FDCB04]'
                  }`}
                >
                  {d}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {filteredJobs.length === 0 ? (
              <div className="col-span-full rounded-2xl border border-[#25523C] bg-[#0E2018] p-8 text-center text-sm text-[#B8CEC0]">
                All openings in this department are currently filled — you can still apply via the General Talent Pool form below!
              </div>
            ) : (
              filteredJobs.map((job) => (
                <article
                  key={job.id}
                  className="flex flex-col justify-between rounded-2xl border border-[#25523C] bg-[#10241B] p-6 shadow-soft transition hover:border-[#FDCB04]"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="rounded-full border border-[#3A9D23]/60 bg-[#0A1C13] px-2.5 py-0.5 font-bold text-[#78D04B]">
                        {job.department}
                      </span>
                      <span className="font-mono text-[#8FA899]">{job.id}</span>
                    </div>
                    <h3 className="mt-4 font-display text-lg font-bold text-[#F3F7F4]">
                      {job.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-[#C2D1C8]">{job.summary}</p>
                  </div>

                  <div className="mt-5 space-y-3 border-t border-[#234C38] pt-4 text-xs">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-[#A4BCAE]">
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="h-3.5 w-3.5 text-[#FDCB04]" />
                        {job.location}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Clock className="h-3.5 w-3.5 text-[#5BB42D]" />
                        {job.type} • {job.experience}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleApplyClick(job.title)}
                      className="w-full rounded-xl bg-[#FDCB04] py-2.5 text-xs font-extrabold text-[#07110D] transition hover:bg-[#E5B600]"
                    >
                      Apply for This Role →
                    </button>
                  </div>
                </article>
              ))
            )}
          </div>
        </div>
      </section>

      {/* Application Form */}
      <section id="career-apply-form" className="bg-[#07110D] py-16 sm:py-20">
        <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
          <div className="rounded-2xl border-2 border-[#2A5C44] bg-[#0E2018] p-6 shadow-industrial sm:p-10">
            <p className="text-xs font-bold uppercase tracking-widest text-[#FDCB04]">
              Candidate Application
            </p>
            <h2 className="mt-1 font-display text-2xl font-extrabold text-[#F3F7F4] sm:text-3xl">
              Apply to Join Reclaimo Sustainable Energy
            </h2>
            <p className="mt-2 text-sm text-[#C2D1C8]">
              Your application goes directly to our hiring desk &amp; syncs to our Career_Applications registry.
            </p>

            {submittedApp ? (
              <div className="mt-6 rounded-xl border border-[#3A9D23] bg-[#102B1C] p-6 text-center">
                <CheckCircle2 className="mx-auto h-12 w-12 text-[#5BB42D]" />
                <h3 className="mt-3 font-display text-xl font-bold text-[#F3F7F4]">
                  Application Received ({submittedApp.id})
                </h3>
                <p className="mt-2 text-sm text-[#C2D1C8]">
                  Thank you, <strong>{submittedApp.fullName}</strong>. Our HR team will review your profile for{' '}
                  <strong>{submittedApp.roleTitle}</strong> and contact you on{' '}
                  <strong>{submittedApp.phone}</strong>.
                </p>
                <button
                  type="button"
                  onClick={() => setSubmittedApp(null)}
                  className="mt-5 rounded-xl bg-[#FDCB04] px-5 py-2.5 text-xs font-extrabold text-[#07110D]"
                >
                  Apply for Another Role
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="mt-6 space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1.5 block text-xs font-bold text-[#D6E2DB]">
                      Full Name *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="Your Full Name"
                      value={form.fullName}
                      onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                      className="w-full rounded-xl border border-[#25523C] bg-[#07110D] px-3.5 py-2.5 text-sm text-[#F3F7F4] outline-none focus:border-[#FDCB04]"
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs font-bold text-[#D6E2DB]">
                      Email Address *
                    </label>
                    <input
                      type="email"
                      required
                      placeholder="you@email.com"
                      value={form.email}
                      onChange={(e) => setForm({ ...form, email: e.target.value })}
                      className="w-full rounded-xl border border-[#25523C] bg-[#07110D] px-3.5 py-2.5 text-sm text-[#F3F7F4] outline-none focus:border-[#FDCB04]"
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs font-bold text-[#D6E2DB]">
                      Mobile Number *
                    </label>
                    <input
                      type="tel"
                      required
                      placeholder="+91 98XXX XXXXX"
                      value={form.phone}
                      onChange={(e) => setForm({ ...form, phone: e.target.value })}
                      className="w-full rounded-xl border border-[#25523C] bg-[#07110D] px-3.5 py-2.5 text-sm text-[#F3F7F4] outline-none focus:border-[#FDCB04]"
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs font-bold text-[#D6E2DB]">
                      Preferred City / State *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Varanasi, Delhi NCR, Mumbai, Pan-India"
                      value={form.cityState}
                      onChange={(e) => setForm({ ...form, cityState: e.target.value })}
                      className="w-full rounded-xl border border-[#25523C] bg-[#07110D] px-3.5 py-2.5 text-sm text-[#F3F7F4] outline-none focus:border-[#FDCB04]"
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs font-bold text-[#D6E2DB]">
                      Role Applying For *
                    </label>
                    <select
                      value={form.roleTitle}
                      onChange={(e) => setForm({ ...form, roleTitle: e.target.value })}
                      className="w-full rounded-xl border border-[#25523C] bg-[#07110D] px-3.5 py-2.5 text-sm text-[#F3F7F4] outline-none focus:border-[#FDCB04]"
                    >
                      {liveOpenings.map((job) => (
                        <option key={job.id} value={job.title}>
                          {job.title}
                        </option>
                      ))}
                      <option value="General Talent Pool (Pan-India)">
                        General Talent Pool (Pan-India)
                      </option>
                    </select>
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs font-bold text-[#D6E2DB]">
                      Years of Experience
                    </label>
                    <select
                      value={form.experience}
                      onChange={(e) => setForm({ ...form, experience: e.target.value })}
                      className="w-full rounded-xl border border-[#25523C] bg-[#07110D] px-3.5 py-2.5 text-sm text-[#F3F7F4] outline-none focus:border-[#FDCB04]"
                    >
                      <option>Fresher / 0–1 Year</option>
                      <option>1–3 Years</option>
                      <option>3–5 Years</option>
                      <option>5+ Years</option>
                    </select>
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1.5 block text-xs font-bold text-[#D6E2DB]">
                      LinkedIn / Portfolio URL (Optional)
                    </label>
                    <input
                      type="url"
                      placeholder="https://linkedin.com/in/..."
                      value={form.portfolioUrl}
                      onChange={(e) => setForm({ ...form, portfolioUrl: e.target.value })}
                      className="w-full rounded-xl border border-[#25523C] bg-[#07110D] px-3.5 py-2.5 text-sm text-[#F3F7F4] outline-none focus:border-[#FDCB04]"
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs font-bold text-[#D6E2DB]">
                      Attach Resume (PDF/DOC)
                    </label>
                    <label className="flex cursor-pointer items-center gap-2 rounded-xl border border-[#25523C] bg-[#07110D] px-3.5 py-2.5 text-xs text-[#C2D1C8] hover:border-[#FDCB04]">
                      <Upload className="h-4 w-4 text-[#FDCB04]" />
                      <span className="truncate">
                        {form.resumeName || 'Choose Resume File...'}
                      </span>
                      <input
                        type="file"
                        accept=".pdf,.doc,.docx"
                        onChange={(e) =>
                          setForm({
                            ...form,
                            resumeName: e.target.files?.[0]?.name || '',
                          })
                        }
                        className="hidden"
                      />
                    </label>
                  </div>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-bold text-[#D6E2DB]">
                    Why do you want to join Reclaimo Sustainable Energy?
                  </label>
                  <textarea
                    rows="3"
                    placeholder="Briefly share your relevant experience..."
                    value={form.coverNote}
                    onChange={(e) => setForm({ ...form, coverNote: e.target.value })}
                    className="w-full rounded-xl border border-[#25523C] bg-[#07110D] p-3.5 text-sm text-[#F3F7F4] outline-none focus:border-[#FDCB04]"
                  />
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#FDCB04] py-3.5 text-sm font-extrabold text-[#07110D] transition hover:bg-[#E5B600] disabled:opacity-60"
                >
                  <Send className="h-4 w-4" />
                  <span>{submitting ? 'Submitting Application...' : 'Submit Career Application'}</span>
                </button>
              </form>
            )}
          </div>
        </div>
      </section>

      <FinalCTASection />
    </div>
  );
}
