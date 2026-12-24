import React from 'react';
import { CalendarCheck, Handshake, PhoneCall, ShieldCheck } from 'lucide-react';
import { Link } from '../context/RouterContext';
import { siteConfig } from '../data/siteConfig';

export default function FinalCTASection() {
  return (
    <section className="relative overflow-hidden border-t border-[#25523C] bg-[#07110D] py-16 text-white sm:py-20">
      {/* Refinery Silhouette Backdrop */}
      <img
        src="/images/refinery-silhouette.png"
        alt=""
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 left-0 right-0 max-h-60 w-full object-cover object-bottom opacity-10 invert"
      />
      <div className="industrial-stripe absolute left-0 top-0 h-1.5 w-full" aria-hidden="true" />

      <div className="relative mx-auto max-w-5xl px-4 text-center sm:px-6 lg:px-8">
        <span className="inline-flex items-center gap-2 rounded-full border border-[#FDCB04]/45 bg-[#3A2E07] px-4 py-1.5 text-xs font-bold uppercase tracking-widest text-[#FDCB04]">
          Reclaimo Sustainable Energy • Pan-India Circular Mission
        </span>

        <h2 className="mt-5 font-display text-3xl font-extrabold tracking-tight text-white sm:text-4xl lg:text-5xl">
          {siteConfig.finalCta.heading}
        </h2>

        <p className="mx-auto mt-4 max-w-2xl text-base text-[#C4D6CA]">
          {siteConfig.finalCta.subheading}
        </p>

        <div className="mt-9 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <Link
            to="/partners"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#3A9D23] px-5 py-3.5 text-sm font-bold text-white shadow-sm transition hover:bg-[#2E7E1B]"
          >
            <Handshake className="h-4 w-4" />
            <span>Become a Partner</span>
          </Link>

          <Link
            to="/pickup"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#FDCB04] px-5 py-3.5 text-sm font-bold text-[#07110D] shadow-sm transition hover:bg-[#E5B600]"
          >
            <CalendarCheck className="h-4 w-4" />
            <span>Schedule Pickup</span>
          </Link>

          <Link
            to="/contact"
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#25523C] bg-[#0D1E16] px-5 py-3.5 text-sm font-bold text-[#EAF2EC] transition hover:border-[#FDCB04] hover:text-[#FDCB04]"
          >
            <PhoneCall className="h-4 w-4" />
            <span>Contact Us</span>
          </Link>

          <Link
            to="/verify"
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#3A9D23]/60 bg-[#0E2D1A] px-5 py-3.5 text-sm font-bold text-[#AED6B6] transition hover:border-[#3A9D23] hover:text-white"
          >
            <ShieldCheck className="h-4 w-4 text-[#5CE041]" />
            <span>Verify Certificate</span>
          </Link>
        </div>
      </div>
    </section>
  );
}
