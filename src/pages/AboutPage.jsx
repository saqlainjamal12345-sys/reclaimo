import React from 'react';
import {
  Target,
  Eye,
  Compass,
  Quote,
  Users,
  TrendingUp,
  ArrowRight,
  Sparkles,
} from 'lucide-react';
import { siteConfig } from '../data/siteConfig';
import { Link } from '../context/RouterContext';
import FinalCTASection from '../components/FinalCTASection';

export default function AboutPage() {
  const { about } = siteConfig;

  return (
    <div className="bg-[#07110D] text-[#F3F7F4]">
      {/* Hero Header — Keeps ONLY "Founded in 2023 in Dehradun", rest Pan-India */}
      <section className="relative overflow-hidden border-b border-[#25523C] bg-[#0B1912] py-16 text-white sm:py-20">
        <img
          src="/images/refinery-silhouette.png"
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute bottom-0 left-0 right-0 max-h-56 w-full object-cover opacity-10 invert"
        />
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <span className="inline-block rounded-full border border-[#FDCB04]/50 bg-[#10291D] px-3.5 py-1 text-xs font-bold uppercase tracking-widest text-[#FDCB04]">
            About Reclaimo Sustainable Energy
          </span>
          <h1 className="mt-4 max-w-3xl font-display text-3xl font-extrabold sm:text-5xl">
            Powering India&apos;s transition from kitchen waste to clean biodiesel
          </h1>
          <p className="mt-4 max-w-2xl text-base text-[#C2D1C8] sm:text-lg">
            Founded in {about.story.foundedYear} in {about.story.origin}, Reclaimo Sustainable
            Energy operates across India transforming spent commercial frying oil into IS 15607
            clean-burning biofuel while safeguarding public health and waterways nationwide.
          </p>
        </div>
      </section>

      {/* Company Story & Milestones */}
      <section className="border-b border-[#25523C] bg-[#07110D] py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid items-center gap-10 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <p className="text-xs font-bold uppercase tracking-widest text-[#5BB42D]">
                Our Company Story
              </p>
              <h2 className="mt-2 font-display text-3xl font-extrabold text-[#F3F7F4]">
                Built to eliminate unsafe oil reuse and clogged urban drains nationwide
              </h2>
              <p className="mt-4 text-base leading-relaxed text-[#C2D1C8]">
                {about.story.narrative}
              </p>
              <p className="mt-3 text-base leading-relaxed text-[#A4BCAE]">
                {about.secondaryIntro}
              </p>

              <div className="mt-8 space-y-4">
                {about.story.milestones.map((m) => (
                  <div
                    key={m.year}
                    className="flex gap-4 rounded-xl border border-[#25523C] bg-[#0E2018] p-4 transition hover:border-[#FDCB04]"
                  >
                    <span className="inline-flex h-10 shrink-0 items-center justify-center rounded-xl border border-[#FDCB04]/40 bg-[#07110D] px-3 font-display text-sm font-extrabold text-[#FDCB04]">
                      {m.year}
                    </span>
                    <div>
                      <h3 className="font-display text-base font-bold text-[#F3F7F4]">{m.title}</h3>
                      <p className="mt-0.5 text-sm text-[#C2D1C8]">{m.detail}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-6 lg:col-span-6">
              <div className="overflow-hidden rounded-2xl border-2 border-[#2A5C44] bg-[#0E2018] shadow-soft">
                <img
                  src="/images/reclaimo-plant-tanks.jpg"
                  alt="Reclaimo Sustainable Energy Storage & Biofuel Yard"
                  className="aspect-[16/10] w-full object-cover"
                />
              </div>

              {/* Founder Message */}
              <div className="rounded-2xl border-2 border-[#FDCB04]/50 bg-[#0B1912] p-7 text-white shadow-industrial">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-[#FDCB04]">
                    <Quote className="h-4 w-4" />
                    <span>Founder&apos;s Message</span>
                  </div>
                  <Link
                    to="/founders"
                    className="text-xs font-bold text-[#6CE64E] hover:text-[#FDCB04]"
                  >
                    Founder Page →
                  </Link>
                </div>
                <p className="mt-4 text-base italic leading-relaxed text-[#D6E2DB]">
                  &ldquo;{about.founderMessage.quote}&rdquo;
                </p>
                <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[#234C38] pt-4">
                  <div className="flex items-center gap-3">
                    <img
                      src={about.founderMessage.photo}
                      alt={about.founderMessage.name}
                      className="h-12 w-12 rounded-xl border border-[#FDCB04]/50 object-cover object-top"
                    />
                    <div>
                      <p className="font-display text-base font-bold text-[#FDCB04]">
                        {about.founderMessage.name}
                      </p>
                      <p className="text-xs text-[#8FA899]">{about.founderMessage.role}</p>
                    </div>
                  </div>
                  <span className="font-display text-xs font-semibold text-[#5BB42D]">
                    {about.founderMessage.signature}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Vision, Mission & Sustainability Goals */}
      <section className="border-b border-[#25523C] bg-[#0B1912] py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-6 md:grid-cols-2">
            <div className="rounded-2xl border border-[#25523C] bg-[#0E2018] p-8 shadow-soft">
              <div className="inline-flex h-12 w-12 items-center justify-center rounded-xl border border-[#FDCB04]/40 bg-[#07110D] text-[#FDCB04]">
                <Eye className="h-6 w-6" />
              </div>
              <h2 className="mt-4 font-display text-2xl font-extrabold text-[#F3F7F4]">
                {about.vision.title}
              </h2>
              <p className="mt-3 text-base leading-relaxed text-[#C2D1C8]">
                {about.vision.description}
              </p>
            </div>

            <div className="rounded-2xl border border-[#3A9D23]/60 bg-[#102B1C] p-8 shadow-soft">
              <div className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-[#3A9D23] text-white">
                <Compass className="h-6 w-6" />
              </div>
              <h2 className="mt-4 font-display text-2xl font-extrabold text-[#F3F7F4]">
                {about.mission.title}
              </h2>
              <p className="mt-3 text-base leading-relaxed text-[#D6E2DB]">
                {about.mission.description}
              </p>
            </div>
          </div>

          <div className="mt-12">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-[#FDCB04]">
              <Target className="h-4 w-4 text-[#5BB42D]" />
              <span>Sustainability Goals</span>
            </div>
            <h2 className="mt-2 font-display text-3xl font-extrabold text-[#F3F7F4]">
              Measurable 2028 Pan-India ESG Commitments
            </h2>

            <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {about.sustainabilityGoals.map((g) => (
                <div
                  key={g.title}
                  className="rounded-xl border border-[#25523C] bg-[#0E2018] p-5 transition hover:border-[#FDCB04]"
                >
                  <span className="inline-block rounded-full border border-[#FDCB04]/40 bg-[#1F1A07] px-3 py-1 text-xs font-bold text-[#FDCB04]">
                    {g.target}
                  </span>
                  <h3 className="mt-3 font-display text-base font-bold text-[#F3F7F4]">
                    {g.title}
                  </h3>
                  <p className="mt-1.5 text-sm text-[#C2D1C8]">{g.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* How Reclaimo Works Snapshot */}
      <section className="border-b border-[#25523C] bg-[#07110D] py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-[#5BB42D]">
                Closed-Loop Workflow
              </p>
              <h2 className="mt-1 font-display text-3xl font-extrabold text-[#F3F7F4]">
                How Reclaimo Sustainable Energy Works
              </h2>
            </div>
            <Link
              to="/how-it-works"
              className="inline-flex items-center gap-2 text-sm font-bold text-[#FDCB04] hover:underline"
            >
              <span>Inspect Detailed 6-Step Process</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {siteConfig.howItWorks.map((s) => (
              <div
                key={s.step}
                className="rounded-xl border border-[#25523C] bg-[#0E2018] p-5 transition hover:border-[#FDCB04]"
              >
                <span className="font-display text-xs font-extrabold text-[#FDCB04]">
                  STEP {s.step}
                </span>
                <h3 className="mt-1 font-display text-lg font-bold text-[#F3F7F4]">{s.title}</h3>
                <p className="mt-1 text-sm text-[#C2D1C8]">{s.subtitle}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Our Founding Team — Pan-India Leadership */}
      <section className="border-b border-[#25523C] bg-[#0B1912] py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#FDCB04]">
                <Users className="h-4 w-4 text-[#5BB42D]" />
                <span>Founding &amp; Executive Leadership</span>
              </div>
              <h2 className="mt-2 font-display text-3xl font-extrabold text-[#F3F7F4]">
                Meet the Team Leading Reclaimo Sustainable Energy
              </h2>
            </div>
            <Link
              to="/founders"
              className="inline-flex items-center gap-2 rounded-xl border border-[#FDCB04]/50 bg-[#07110D] px-4 py-2 text-xs font-bold text-[#FDCB04] hover:bg-[#FDCB04] hover:text-[#07110D]"
            >
              <span>Explore Founders &amp; Leadership Page</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {about.team.map((member) => (
              <div
                key={member.name}
                className="overflow-hidden rounded-2xl border border-[#25523C] bg-[#0E2018] transition hover:border-[#FDCB04]"
              >
                <div className="relative aspect-[4/4] w-full overflow-hidden border-b border-[#25523C] bg-[#07110D]">
                  <img
                    src={member.photo}
                    alt={`${member.name} — ${member.role}`}
                    className="h-full w-full object-cover object-top"
                  />
                  <span className="absolute right-3 top-3 rounded-full border border-[#3A9D23]/50 bg-[#07110D]/90 px-2.5 py-1 text-[11px] font-bold text-[#78D04B]">
                    {member.badge}
                  </span>
                </div>
                <div className="p-5">
                  <h3 className="font-display text-lg font-bold text-[#F3F7F4]">
                    {member.name}
                  </h3>
                  <p className="mt-0.5 text-xs font-bold text-[#FDCB04]">{member.role}</p>
                  <p className="mt-2 text-sm text-[#C2D1C8]">{member.area}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Future Plans */}
      <section className="border-b border-[#25523C] bg-[#0D2117] py-16 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-[#FDCB04]">
            <TrendingUp className="h-4 w-4" />
            <span>Future Plans</span>
          </div>
          <h2 className="mt-2 font-display text-3xl font-extrabold">
            Scaling smart circular bioenergy across every Indian state
          </h2>

          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {about.futurePlans.map((plan) => (
              <div
                key={plan.title}
                className="rounded-xl border border-[#25523C] bg-[#07110D] p-5 transition hover:border-[#FDCB04]"
              >
                <Sparkles className="h-5 w-5 text-[#FDCB04]" />
                <h3 className="mt-3 font-display text-base font-bold text-[#F3F7F4]">
                  {plan.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#C2D1C8]">{plan.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <FinalCTASection />
    </div>
  );
}
