import React, { useState } from 'react';
import { CheckCircle2, ArrowRight, ShieldCheck, CalendarCheck } from 'lucide-react';
import { siteConfig } from '../data/siteConfig';
import { Link } from '../context/RouterContext';
import FinalCTASection from '../components/FinalCTASection';

export default function HowItWorksPage() {
  const [activeStep, setActiveStep] = useState(0);
  const steps = siteConfig.howItWorks;
  const current = steps[activeStep];

  return (
    <div className="bg-[#07110D] text-[#F3F7F4]">
      {/* Header */}
      <section className="relative overflow-hidden border-b border-[#25523C] bg-[#0B1912] py-16 text-white sm:py-20">
        <img
          src="/images/refinery-silhouette.png"
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute bottom-0 left-0 right-0 max-h-56 w-full object-cover opacity-10 invert"
        />
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <span className="inline-block rounded-full border border-[#FDCB04]/50 bg-[#10291D] px-3.5 py-1 text-xs font-bold uppercase tracking-widest text-[#FDCB04]">
            6-Step Circular Process
          </span>
          <h1 className="mt-4 max-w-3xl font-display text-3xl font-extrabold sm:text-5xl">
            How Reclaimo Sustainable Energy turns spent frying oil into clean fuel
          </h1>
          <p className="mt-4 max-w-2xl text-base text-[#C2D1C8] sm:text-lg">
            Every step is digitally logged from your kitchen dock anywhere in India to biodiesel refining and RUCO certificate issuance.
          </p>
        </div>
      </section>

      {/* Interactive Step Selector */}
      <section className="border-b border-[#25523C] bg-[#07110D] py-14 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-3 sm:grid-cols-3 lg:grid-cols-6">
            {steps.map((s, idx) => (
              <button
                key={s.step}
                type="button"
                onClick={() => setActiveStep(idx)}
                className={`rounded-xl border p-4 text-left transition ${
                  activeStep === idx
                    ? 'border-[#FDCB04] bg-[#142D21] text-white shadow-glow'
                    : 'border-[#25523C] bg-[#0E2018] text-[#D6E2DB] hover:border-[#5BB42D]'
                }`}
              >
                <span
                  className={`font-display text-xs font-extrabold ${
                    activeStep === idx ? 'text-[#FDCB04]' : 'text-[#5BB42D]'
                  }`}
                >
                  STEP {s.step}
                </span>
                <p className="mt-1 font-display text-sm font-bold leading-snug">{s.title}</p>
              </button>
            ))}
          </div>

          {/* Active Step Spotlight */}
          <div className="mt-8 grid items-center gap-8 rounded-2xl border-2 border-[#2A5C44] bg-[#0E2018] p-6 shadow-soft sm:p-10 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <div className="overflow-hidden rounded-xl border border-[#25523C]">
                <img
                  src={current.image}
                  alt={current.title}
                  className="aspect-[16/10] w-full object-cover"
                />
              </div>
            </div>

            <div className="lg:col-span-6">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#FDCB04]/40 bg-[#1F1A07] px-3 py-1 text-xs font-bold text-[#FDCB04]">
                Step {current.step} of 06 • {current.subtitle}
              </span>
              <h2 className="mt-3 font-display text-2xl font-extrabold text-[#F3F7F4] sm:text-3xl">
                {current.title}
              </h2>
              <p className="mt-3 text-base leading-relaxed text-[#C2D1C8]">
                {current.description}
              </p>

              <ul className="mt-5 space-y-2.5 border-t border-[#234C38] pt-5">
                {current.checklist.map((item) => (
                  <li key={item} className="flex items-center gap-2.5 text-sm font-medium text-[#D6E2DB]">
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-[#5BB42D]" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>

              <div className="mt-7 flex flex-wrap gap-3">
                <Link
                  to="/pickup"
                  className="inline-flex items-center gap-2 rounded-xl bg-[#FDCB04] px-5 py-3 text-sm font-bold text-[#07110D] hover:bg-[#E5B600]"
                >
                  <CalendarCheck className="h-4 w-4" />
                  <span>Schedule Step 02 Pickup</span>
                </Link>
                {activeStep < steps.length - 1 && (
                  <button
                    type="button"
                    onClick={() => setActiveStep((prev) => prev + 1)}
                    className="inline-flex items-center gap-2 rounded-xl border border-[#2A5C44] bg-[#07110D] px-5 py-3 text-sm font-bold text-[#F3F7F4] hover:border-[#FDCB04] hover:text-[#FDCB04]"
                  >
                    <span>Next Step</span>
                    <ArrowRight className="h-4 w-4" />
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Complete 6-Step Overview */}
          <div className="mt-14">
            <h2 className="font-display text-2xl font-extrabold text-[#F3F7F4]">
              Complete 6-Stage Operational Checklist
            </h2>
            <div className="mt-6 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {steps.map((s) => (
                <article
                  key={s.step}
                  className="rounded-xl border border-[#25523C] bg-[#0E2018] p-6 shadow-sm transition hover:border-[#FDCB04]"
                >
                  <div className="flex items-center justify-between">
                    <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-[#FDCB04]/40 bg-[#07110D] font-display text-sm font-extrabold text-[#FDCB04]">
                      {s.step}
                    </span>
                    <ShieldCheck className="h-5 w-5 text-[#5BB42D]" />
                  </div>
                  <h3 className="mt-4 font-display text-lg font-bold text-[#F3F7F4]">{s.title}</h3>
                  <p className="mt-1 text-xs font-bold text-[#5BB42D]">{s.subtitle}</p>
                  <p className="mt-2.5 text-sm leading-relaxed text-[#C2D1C8]">{s.description}</p>
                </article>
              ))}
            </div>
          </div>
        </div>
      </section>

      <FinalCTASection />
    </div>
  );
}
