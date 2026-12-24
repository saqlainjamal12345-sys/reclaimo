import React, { useState } from 'react';
import {
  Droplets,
  Truck,
  Factory,
  Recycle,
  ShieldCheck,
  Lightbulb,
  Check,
  Globe2,
  ArrowRight,
  CreditCard,
} from 'lucide-react';
import { siteConfig } from '../data/siteConfig';
import { Link } from '../context/RouterContext';
import FinalCTASection from '../components/FinalCTASection';
import RazorpayModal from '../components/RazorpayModal';

const serviceIcons = [Droplets, Truck, Factory, Recycle, ShieldCheck, Lightbulb];

export default function ServicesPage() {
  const { services } = siteConfig;
  const [rzpOpen, setRzpOpen] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState(null);

  const openRazorpayAudit = (title, amount) => {
    setSelectedPlan({ title, amount });
    setRzpOpen(true);
  };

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
            6 Specialized B2B Services • Pan-India
          </span>
          <h1 className="mt-4 max-w-3xl font-display text-3xl font-extrabold sm:text-5xl">
            {services.heading}
          </h1>
          <p className="mt-4 max-w-2xl text-base text-[#C2D1C8] sm:text-lg">
            {services.subheading}
          </p>
        </div>
      </section>

      {/* Main 6 Services Grid */}
      <section className="border-b border-[#25523C] bg-[#07110D] py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
            {services.items.map((svc, idx) => {
              const Icon = serviceIcons[idx] || Droplets;
              return (
                <article
                  key={svc.id}
                  className="flex flex-col overflow-hidden rounded-2xl border border-[#25523C] bg-[#0E2018] shadow-soft transition hover:border-[#FDCB04]"
                >
                  <div className="relative h-48 overflow-hidden bg-[#07110D]">
                    <img
                      src={svc.image}
                      alt={svc.title}
                      className="h-full w-full object-cover transition duration-300 hover:scale-105"
                    />
                    <span className="absolute right-3 top-3 rounded-full border border-[#FDCB04]/50 bg-[#07110D]/90 px-3 py-1 text-[11px] font-bold text-[#FDCB04]">
                      {svc.badge}
                    </span>
                  </div>

                  <div className="flex flex-1 flex-col justify-between p-6">
                    <div>
                      <div className="flex items-center gap-3">
                        <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#3A9D23] text-white">
                          <Icon className="h-5 w-5" />
                        </div>
                        <h2 className="font-display text-lg font-bold text-[#F3F7F4]">
                          {idx + 1}. {svc.title}
                        </h2>
                      </div>
                      <p className="mt-3 text-sm leading-relaxed text-[#C2D1C8]">{svc.summary}</p>
                      <ul className="mt-4 space-y-2 border-t border-[#234C38] pt-4">
                        {svc.points.map((pt) => (
                          <li key={pt} className="flex items-start gap-2 text-xs text-[#D6E2DB]">
                            <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#5BB42D]" />
                            <span>{pt}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="mt-6 flex items-center justify-between border-t border-[#234C38] pt-4">
                      <Link
                        to="/pickup"
                        className="inline-flex items-center gap-1 text-xs font-bold text-[#FDCB04] hover:text-[#78D04B]"
                      >
                        <span>Request Service</span>
                        <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                      {svc.id === 'sustainability-consulting' && (
                        <button
                          type="button"
                          onClick={() => openRazorpayAudit('RUCO Staff Workshop & Audit Kit', 1499)}
                          className="inline-flex items-center gap-1 rounded-lg bg-[#FDCB04] px-2.5 py-1 text-[11px] font-bold text-[#07110D]"
                        >
                          <CreditCard className="h-3 w-3" />
                          <span>Book Audit Kit</span>
                        </button>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* Process Flow Visual Strip */}
      <section className="border-b border-[#25523C] bg-[#0B1912] py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <p className="text-xs font-bold uppercase tracking-widest text-[#5BB42D]">
              Visual Process Flow
            </p>
            <h2 className="mt-2 font-display text-3xl font-extrabold text-[#F3F7F4]">
              From Kitchen Fryer to Clean B100 Fuel
            </h2>
          </div>

          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                step: '01',
                title: 'Sealed Kitchen Drum',
                img: '/images/hero-kitchen.jpg',
                desc: 'Safe storage in stainless food-grade containers.',
              },
              {
                step: '02',
                title: 'Digital TPC & Weight Test',
                img: '/images/oil-testing-field.jpg',
                desc: 'On-site polar compound & moisture verification.',
              },
              {
                step: '03',
                title: 'GPS Fleet Collection',
                img: '/images/uco-collection-van.jpg',
                desc: 'Clean drum swap & digital chain-of-custody slip.',
              },
              {
                step: '04',
                title: 'Bio-Refinery Tank Farm',
                img: '/images/reclaimo-plant-tanks.jpg',
                desc: 'Converted into clean IS 15607 biodiesel fuel.',
              },
            ].map((item) => (
              <div
                key={item.step}
                className="overflow-hidden rounded-xl border border-[#25523C] bg-[#0E2018] shadow-sm transition hover:border-[#FDCB04]"
              >
                <img src={item.img} alt={item.title} className="h-44 w-full object-cover" />
                <div className="p-4">
                  <span className="font-display text-xs font-extrabold text-[#FDCB04]">
                    STAGE {item.step}
                  </span>
                  <h3 className="mt-1 font-display text-base font-bold text-[#F3F7F4]">
                    {item.title}
                  </h3>
                  <p className="mt-1 text-xs text-[#C2D1C8]">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Service Benefits + All States Availability Pan-India */}
      <section className="border-b border-[#25523C] bg-[#07110D] py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-12 lg:grid-cols-12">
            {/* Benefits */}
            <div className="lg:col-span-5">
              <p className="text-xs font-bold uppercase tracking-widest text-[#FDCB04]">
                Service Benefits
              </p>
              <h2 className="mt-2 font-display text-3xl font-extrabold text-[#F3F7F4]">
                Why Indian kitchens switch to Reclaimo
              </h2>
              <div className="mt-6 space-y-4">
                {services.benefits.map((b) => (
                  <div
                    key={b.title}
                    className="rounded-xl border border-[#25523C] bg-[#0E2018] p-5 transition hover:border-[#FDCB04]"
                  >
                    <h3 className="font-display text-base font-bold text-[#F3F7F4]">{b.title}</h3>
                    <p className="mt-1 text-sm text-[#C2D1C8]">{b.desc}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* All States Availability Pan-India */}
            <div className="lg:col-span-7">
              <div className="rounded-2xl border-2 border-[#2A5C44] bg-[#0B1912] p-6 text-white sm:p-8">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-[#FDCB04]">
                  <Globe2 className="h-4 w-4 text-[#5BB42D]" />
                  <span>Pan-India Presence</span>
                </div>
                <h2 className="mt-2 font-display text-2xl font-extrabold sm:text-3xl">
                  All-States Pickup Availability Across India
                </h2>
                <p className="mt-2 text-sm text-[#C2D1C8]">
                  Scheduled and bulk UCO collection routes operating across all 28 Indian States &amp; 8 Union Territories:
                </p>

                <div className="mt-6 space-y-4">
                  {services.pickupAreas.map((zone) => (
                    <div
                      key={zone.zone}
                      className="rounded-xl border border-[#25523C] bg-[#10241B] p-4"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <h3 className="font-display text-base font-bold text-[#FDCB04]">
                          {zone.zone}
                        </h3>
                        <span className="rounded-full border border-[#3A9D23]/60 bg-[#0A1C13] px-3 py-0.5 text-xs font-bold text-[#78D04B]">
                          {zone.frequency}
                        </span>
                      </div>
                      <div className="mt-2.5 flex flex-wrap gap-2">
                        {zone.areas.map((area) => (
                          <span
                            key={area}
                            className="rounded-lg border border-[#234C38] bg-[#07110D] px-2.5 py-1 text-xs text-[#D6E2DB]"
                          >
                            {area}
                          </span>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <FinalCTASection />

      <RazorpayModal
        isOpen={Boolean(rzpOpen)}
        onClose={() => setRzpOpen(false)}
        amount={selectedPlan?.amount || 1499}
        title={selectedPlan?.title}
        subtitle="Compliance & Staff Training Add-on"
        mode="payment"
      />
    </div>
  );
}
