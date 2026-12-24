import React from 'react';
import { Award, ArrowRight, Quote, Recycle, Leaf, ShieldCheck, Users } from 'lucide-react';
import { siteConfig } from '../data/siteConfig';
import { Link } from '../context/RouterContext';
import FinalCTASection from '../components/FinalCTASection';

export default function FoundersPage() {
  const { founderMessage, team } = siteConfig.about;

  return (
    <div className="bg-[#07110D] text-[#F3F7F4]">
      {/* Hero */}
      <section className="relative overflow-hidden border-b border-[#25523C] bg-[#0B1912] py-16 text-white sm:py-20">
        <img
          src="/images/refinery-silhouette.png"
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute bottom-0 left-0 right-0 max-h-56 w-full object-cover opacity-10 invert"
        />
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <span className="inline-block rounded-full border border-[#FDCB04]/50 bg-[#10291D] px-3.5 py-1 text-xs font-bold uppercase tracking-widest text-[#FDCB04]">
            Founding Leadership • Reclaimo Sustainable Energy
          </span>
          <h1 className="mt-4 max-w-3xl font-display text-3xl font-extrabold sm:text-5xl">
            Meet Our Founders &amp; Executive Leadership Team
          </h1>
          <p className="mt-4 max-w-2xl text-base text-[#C2D1C8] sm:text-lg">
            Guided by procurement, supply chain, finance, operations, management, and commercial leaders driving Pan-India Used Cooking Oil collection into clean B100 biodiesel.
          </p>
        </div>
      </section>

      {/* Featured Founder & CEO Spotlight */}
      <section className="border-b border-[#25523C] bg-[#07110D] py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid items-center gap-10 rounded-3xl border-2 border-[#FDCB04]/50 bg-[#0E2018] p-6 shadow-industrial sm:p-10 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <div className="overflow-hidden rounded-2xl border-2 border-[#2A5C44] bg-[#07110D] shadow-soft">
                <img
                  src={founderMessage.photo || '/images/team/ravishankar-yadav.jpg'}
                  alt={`${founderMessage.name} — ${founderMessage.role}`}
                  className="aspect-[4/3] w-full object-cover object-center"
                />
              </div>
              <div className="mt-4 grid grid-cols-3 gap-2.5 text-center text-xs font-bold">
                <div className="rounded-xl border border-[#25523C] bg-[#07110D] px-3 py-2.5 text-[#6CE64E]">
                  <Recycle className="mx-auto mb-1 h-4 w-4" />
                  <span>Recycle UCO</span>
                </div>
                <div className="rounded-xl border border-[#25523C] bg-[#07110D] px-3 py-2.5 text-[#FDCB04]">
                  <ShieldCheck className="mx-auto mb-1 h-4 w-4" />
                  <span>Make Biodiesel</span>
                </div>
                <div className="rounded-xl border border-[#25523C] bg-[#07110D] px-3 py-2.5 text-[#6CE64E]">
                  <Leaf className="mx-auto mb-1 h-4 w-4" />
                  <span>Go Green</span>
                </div>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="inline-flex items-center gap-2 rounded-full border border-[#FDCB04]/50 bg-[#3A2E07] px-3.5 py-1 text-xs font-bold text-[#FDCB04]">
                <Award className="h-3.5 w-3.5" />
                <span>{founderMessage.award || 'Founder & CEO'}</span>
              </div>

              <h2 className="mt-4 font-display text-3xl font-extrabold text-white sm:text-4xl">
                {founderMessage.name}
              </h2>
              <p className="mt-1 text-sm font-bold text-[#FDCB04]">
                {founderMessage.role}
              </p>

              <div className="mt-6 rounded-2xl border border-[#25523C] bg-[#07110D] p-5">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-[#6CE64E]">
                  <Quote className="h-4 w-4" />
                  <span>Founder&apos;s Vision</span>
                </div>
                <p className="mt-3 text-base italic leading-relaxed text-[#D7E6DC]">
                  &ldquo;{founderMessage.quote}&rdquo;
                </p>
                <p className="mt-4 font-display text-sm font-bold text-[#FDCB04]">
                  {founderMessage.signature}
                </p>
              </div>

              <div className="mt-6 flex flex-wrap gap-3">
                <Link
                  to="/aggregators"
                  className="inline-flex items-center gap-2 rounded-xl bg-[#FDCB04] px-5 py-3 text-xs font-extrabold text-[#07110D] transition hover:bg-[#E5B600]"
                >
                  <span>Become a UCO Aggregator</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  to="/partners"
                  className="inline-flex items-center gap-2 rounded-xl border border-[#3A9D23] bg-[#102B1C] px-5 py-3 text-xs font-bold text-[#6CE64E] transition hover:bg-[#173B27]"
                >
                  <span>Partner Restaurants</span>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Complete 6-Member Founding & Executive Team Grid */}
      <section className="border-b border-[#25523C] bg-[#0B1912] py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-[#6CE64E]">
                <Users className="h-4 w-4" />
                <span>Core Founding &amp; Leadership Team</span>
              </div>
              <h2 className="mt-2 font-display text-3xl font-extrabold text-white">
                The Leaders Powering Reclaimo Sustainable Energy
              </h2>
            </div>
            <Link
              to="/careers"
              className="inline-flex items-center gap-1.5 text-sm font-bold text-[#FDCB04] hover:underline"
            >
              <span>Join Our Pan-India Team</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {team.map((member) => (
              <div
                key={member.name}
                className="group overflow-hidden rounded-2xl border border-[#25523C] bg-[#0E2018] shadow-soft transition hover:-translate-y-1 hover:border-[#FDCB04]"
              >
                <div className="relative aspect-[4/4] w-full overflow-hidden border-b border-[#25523C] bg-[#07110D]">
                  <img
                    src={member.photo}
                    alt={`${member.name} — ${member.role}`}
                    className="h-full w-full object-cover object-top transition duration-500 group-hover:scale-105"
                  />
                  <span className="absolute right-3 top-3 rounded-full border border-[#FDCB04]/50 bg-[#07110D]/90 px-3 py-1 text-[11px] font-bold text-[#FDCB04] backdrop-blur-sm">
                    {member.badge}
                  </span>
                </div>

                <div className="p-6">
                  <h3 className="font-display text-xl font-extrabold text-white">
                    {member.name}
                  </h3>
                  <p className="mt-1 text-xs font-bold uppercase tracking-wide text-[#FDCB04]">
                    {member.role}
                  </p>
                  <p className="mt-3 text-sm leading-relaxed text-[#C2D1C8]">
                    {member.area}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <FinalCTASection />
    </div>
  );
}
