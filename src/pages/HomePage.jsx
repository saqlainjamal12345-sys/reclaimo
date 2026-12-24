import React, { useEffect, useRef, useState } from 'react';
import {
  Phone,
  CalendarCheck,
  ShieldCheck,
  CheckCircle2,
  ArrowUpRight,
  Eye,
  Compass,
  Droplets,
  Factory,
  Recycle,
  Handshake,
  Check,
  ArrowRight,
  FileCheck2,
  Leaf,
  Clock,
  ShieldAlert,
  Award,
  Utensils,
  CloudCog,
  Calculator,
  Quote,
  MapPin,
  MessageCircle,
  ExternalLink,
  Globe2,
} from 'lucide-react';
import { Link, useRouter } from '../context/RouterContext';
import { useReclaimo } from '../context/ReclaimoContext';
import { siteConfig } from '../data/siteConfig';
import FinalCTASection from '../components/FinalCTASection';
import CertificatePreviewModal from '../components/CertificatePreviewModal';

function AnimatedNumber({ target, suffix = '', active }) {
  const [val, setVal] = useState(0);

  useEffect(() => {
    if (!active) return;
    let raf;
    const duration = 1250;
    const start = performance.now();
    const step = (now) => {
      const p = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - p, 3);
      setVal(Math.round(eased * target));
      if (p < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [target, active]);

  return (
    <span className="tabular-nums">
      {val.toLocaleString('en-IN')}
      {suffix}
    </span>
  );
}

const homeServiceIcons = [Droplets, Factory, Recycle, Handshake];
const pillarIconMap = {
  compliance: FileCheck2,
  'eco-friendly': Leaf,
  'timely-pickup': Clock,
  'proper-disposal': ShieldAlert,
  'certificate-support': Award,
};

export default function HomePage() {
  const { navigate } = useRouter();
  const { authUser, kitchenData, siteSettings, publicData, submitPublicPickup } = useReclaimo();
  const isKitchenLoggedIn = authUser?.role === 'kitchen' && Boolean(kitchenData.kitchen);
  const impactRef = useRef(null);
  const [impactVisible, setImpactVisible] = useState(false);
  const [monthlyLiters, setMonthlyLiters] = useState(250);
  const [previewCert, setPreviewCert] = useState(null);
  const [openFaq, setOpenFaq] = useState(0);

  const phoneDisplay = siteSettings.phoneDisplay || siteConfig.contact.phoneDisplay;
  const phoneHref = `tel:${siteSettings.phoneTel || '+919876543210'}`;
  const waHref = `https://wa.me/${siteSettings.whatsappNumber || '919876543210'}?text=Hello%20Reclaimo%20Sustainable%20Energy%20Team`;
  const liveAddress = siteSettings.officeAddress || siteConfig.contact.officeAddress;

  // Quick Home Contact CTA Pickup Form state (for logged-in kitchens)
  const [quickForm, setQuickForm] = useState({
    restaurantName: '',
    ownerName: '',
    mobile: '',
    address: '',
    quantity: '60',
    preferredDate: new Date(Date.now() + 86400000 * 2).toISOString().slice(0, 10),
  });
  const [quickSubmitted, setQuickSubmitted] = useState(null);

  useEffect(() => {
    if (kitchenData.kitchen) {
      setQuickForm((prev) => ({
        ...prev,
        restaurantName: prev.restaurantName || kitchenData.kitchen.name || '',
        ownerName: prev.ownerName || kitchenData.kitchen.ownerName || '',
        mobile: prev.mobile || kitchenData.kitchen.contact || '',
        address: prev.address || kitchenData.kitchen.location || '',
      }));
    }
  }, [kitchenData.kitchen]);

  const handleQuickSubmit = async (e) => {
    e.preventDefault();
    if (!quickForm.restaurantName.trim() || !quickForm.mobile.trim() || !quickForm.address.trim()) {
      return;
    }
    const created = await submitPublicPickup(quickForm);
    setQuickSubmitted(created);
  };

  useEffect(() => {
    const el = impactRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setImpactVisible(true);
      return;
    }
    const obs = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setImpactVisible(true);
          obs.disconnect();
        }
      },
      { threshold: 0.2 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  const homeServices = [
    siteConfig.services.items[0],
    siteConfig.services.items[2],
    siteConfig.services.items[3],
    {
      id: 'partnership-program',
      title: 'Restaurant Partnership Program',
      badge: 'Pan-India Partner Perks',
      summary:
        'Structured B2B partnerships for Pan-India restaurants, sweet shops, hotels, caterers, and cloud kitchens with complimentary sealed drums and a live Kitchen Dashboard.',
      points: [
        'Transparent digital weighing & verified batch settlements',
        'Dedicated Kitchen Portal & monthly RUCO audit kits',
        'Front-counter Green Partner badge for your guests',
      ],
    },
  ];

  const faqItems = [
    {
      q: 'How does Reclaimo Sustainable Energy partner with restaurants and commercial kitchens Pan-India?',
      a: 'We onboard commercial kitchens, sweet houses, hotels, and cloud kitchens across India with complimentary 20L, 50L, or 200L food-grade sealed drums, punctual scheduled pickups, digital weighing receipts, and complete FSSAI RUCO documentation inside your Kitchen Dashboard.',
    },
    {
      q: 'Is Reclaimo Sustainable Energy authorized under FSSAI RUCO guidelines for Restaurant Oil Pickup?',
      a: 'Yes. Reclaimo Sustainable Energy is an FSSAI RUCO aligned aggregator providing official UCO Collection Certificates, Pickup Acknowledgements, and QR-verifiable Recycling Compliance Certificates for regulatory audits.',
    },
    {
      q: 'Which states and cities across India does Reclaimo Sustainable Energy cover?',
      a: 'We operate Pan-India across all 28 states and 8 union territories—serving Varanasi, Dehradun, Delhi NCR, Lucknow, Jaipur, Mumbai, Pune, Bengaluru, Hyderabad, Ahmedabad, Kolkata, Chennai, and major hospitality corridors.',
    },
    {
      q: 'How does Reclaimo Sustainable Energy process collected waste cooking oil?',
      a: 'All collected UCO undergoes multi-stage filtration, vacuum dewatering, and transesterification at authorized bio-refineries to produce clean IS 15607 B100 biodiesel—cutting lifecycle CO₂e emissions by up to 84%.',
    },
  ];

  return (
    <div className="bg-[#07110D] text-[#F3F7F4]">
      {/* 1. HERO BANNER — Reclaimo Logo Dark Emerald + Gold + Black Aesthetic */}
      <section className="relative overflow-hidden border-b border-[#25523C] bg-gradient-to-br from-[#060E0A] via-[#0B1C14] to-[#0E261A] text-white">
        <img
          src="/images/refinery-silhouette.png"
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute bottom-0 left-0 right-0 w-full max-h-72 object-cover object-bottom opacity-[0.08] invert"
        />
        <div
          className="pointer-events-none absolute -right-28 -top-28 h-96 w-96 rounded-full bg-[#3A9D23]/25 blur-3xl"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -left-24 bottom-0 h-80 w-80 rounded-full bg-[#FDCB04]/15 blur-3xl"
          aria-hidden="true"
        />

        <div className="relative mx-auto grid max-w-7xl items-center gap-10 px-4 py-12 sm:px-6 sm:py-16 lg:grid-cols-12 lg:gap-12 lg:px-8 lg:py-20">
          <div className="animate-fade-up lg:col-span-6">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#FDCB04]/45 bg-[#10291D] px-3.5 py-1.5 text-xs font-bold tracking-wide text-[#FDCB04]">
              <ShieldCheck className="h-4 w-4 text-[#5BB42D]" />
              <span>{siteConfig.hero.eyebrow}</span>
            </div>

            <p className="mt-4 font-display text-xs font-extrabold uppercase tracking-widest text-[#78D04B] sm:text-sm">
              RECLAIMO SUSTAINABLE ENERGY • {siteConfig.hero.tagline}
            </p>

            <h1 className="mt-2 font-display text-3xl font-extrabold tracking-tight text-[#F3F7F4] sm:text-5xl lg:text-[3.05rem] lg:leading-[1.12]">
              {siteConfig.hero.headline}
            </h1>

            <p className="mt-4 max-w-xl text-base leading-relaxed text-[#C2D1C8] sm:text-lg">
              {siteConfig.hero.subtitle}
            </p>

            <div className="mt-7 flex flex-col gap-3.5 sm:flex-row sm:items-center">
              <button
                type="button"
                onClick={() => navigate('/pickup')}
                className="inline-flex items-center justify-center gap-2.5 rounded-xl bg-[#FDCB04] px-6 py-3.5 text-base font-extrabold text-[#07110D] shadow-glow transition hover:bg-[#E5B600]"
              >
                <CalendarCheck className="h-5 w-5" />
                <span>{siteConfig.hero.pickupCtaLabel}</span>
                <ArrowUpRight className="h-4 w-4" />
              </button>

              <a
                href={phoneHref}
                className="inline-flex items-center justify-center gap-2.5 rounded-xl border-2 border-[#3A9D23] bg-[#0F261B] px-6 py-3.5 text-base font-bold text-[#F3F7F4] transition hover:border-[#FDCB04] hover:bg-[#163828]"
              >
                <Phone className="h-5 w-5 text-[#FDCB04]" />
                <span>Call {phoneDisplay}</span>
              </a>
            </div>

            <ul className="mt-8 grid gap-2.5 border-t border-[#234C38] pt-6 sm:grid-cols-3">
              {siteConfig.hero.highlights.map((item) => (
                <li key={item} className="flex items-start gap-2 text-xs font-medium text-[#D6E2DB]">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#5BB42D]" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-6">
            <div className="relative overflow-hidden rounded-2xl border-2 border-[#2A5C44] bg-[#0D1E16] shadow-glow">
              <div className="grid grid-cols-1 sm:grid-cols-12">
                <div className="sm:col-span-7">
                  <img
                    src="/images/reclaimo-plant-tanks.jpg"
                    alt="Reclaimo Sustainable Energy Industrial Biodiesel Storage Tanks"
                    className="h-64 w-full object-cover sm:h-80"
                  />
                </div>
                <div className="hidden sm:block sm:col-span-5 border-l border-[#234C38]">
                  <img
                    src="/images/hero-kitchen.jpg"
                    alt="Commercial Kitchen Partner with Sealed Reclaimo UCO Drum"
                    className="h-80 w-full object-cover"
                  />
                </div>
              </div>

              <div className="grid gap-px border-t border-[#25523C] bg-[#25523C] sm:grid-cols-2">
                {siteConfig.hero.floatingMetrics.map((m) => (
                  <div key={m.label} className="bg-[#08130E] px-5 py-4">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-[#FDCB04]">
                      {m.label}
                    </p>
                    <p className="mt-0.5 font-display text-lg font-extrabold text-[#F3F7F4]">
                      {m.value}
                    </p>
                    <p className="text-xs text-[#8FA899]">{m.sub}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
        <div className="industrial-stripe h-1.5 w-full" aria-hidden="true" />
      </section>

      {/* 2. ABOUT RECLAIMO SUSTAINABLE ENERGY — Dark Pine Surface + Emerald/Gold Borders */}
      <section className="border-b border-[#25523C] bg-[#0B1912] py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid items-center gap-10 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <div className="overflow-hidden rounded-2xl border-2 border-[#2A5C44] bg-[#10241B] shadow-soft transition hover:border-[#FDCB04]/70">
                <img
                  src="/images/uco-collection-van.jpg"
                  alt="Reclaimo Sustainable Energy Pan-India UCO collection crew weighing sealed drums"
                  className="aspect-[4/3] w-full object-cover"
                />
                <div className="border-t border-[#25523C] bg-[#07110D] px-5 py-4">
                  <p className="text-xs font-bold uppercase tracking-wider text-[#FDCB04]">
                    Pan-India Traceable Collection Fleet
                  </p>
                  <p className="mt-1 text-xs text-[#C2D1C8]">
                    Calibrated digital weighing, sanitized stainless drums, and zero drain dumping across India.
                  </p>
                </div>
              </div>
            </div>

            <div className="lg:col-span-7">
              <p className="text-xs font-bold uppercase tracking-widest text-[#FDCB04]">
                {siteConfig.about.eyebrow}
              </p>
              <h2 className="mt-2 font-display text-3xl font-extrabold tracking-tight text-[#F3F7F4] sm:text-4xl">
                {siteConfig.about.heading}
              </h2>
              <p className="mt-4 text-base leading-relaxed text-[#C2D1C8]">
                {siteConfig.about.introduction}
              </p>
              <p className="mt-3 text-base leading-relaxed text-[#A4BCAE]">
                {siteConfig.about.secondaryIntro}
              </p>

              <div className="mt-7 grid gap-4 sm:grid-cols-2">
                <div className="rounded-xl border border-[#2A5C44] bg-[#10241B] p-5 transition hover:border-[#FDCB04]">
                  <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[#FDCB04]/40 bg-[#07110D] text-[#FDCB04]">
                    <Eye className="h-5 w-5" />
                  </div>
                  <h3 className="mt-3 font-display text-lg font-bold text-[#F3F7F4]">
                    {siteConfig.about.vision.title}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#C2D1C8]">
                    {siteConfig.about.vision.description}
                  </p>
                </div>

                <div className="rounded-xl border border-[#3A9D23]/60 bg-[#122D1F] p-5 transition hover:border-[#FDCB04]">
                  <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#3A9D23] text-white">
                    <Compass className="h-5 w-5" />
                  </div>
                  <h3 className="mt-3 font-display text-lg font-bold text-[#F3F7F4]">
                    {siteConfig.about.mission.title}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#D6E2DB]">
                    {siteConfig.about.mission.description}
                  </p>
                </div>
              </div>

              <div className="mt-6">
                <Link
                  to="/about"
                  className="inline-flex items-center gap-2 text-sm font-bold text-[#FDCB04] hover:text-[#78D04B]"
                >
                  <span>Explore Reclaimo Sustainable Energy’s Story &amp; Team</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. OUR SERVICES — Modern Dark Industrial Cards with Gold Top Highlights */}
      <section className="border-b border-[#25523C] bg-[#07110D] py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div className="max-w-2xl">
              <p className="text-xs font-bold uppercase tracking-widest text-[#5BB42D]">
                Our Services
              </p>
              <h2 className="mt-2 font-display text-3xl font-extrabold tracking-tight text-[#F3F7F4] sm:text-4xl">
                End-to-end UCO recovery &amp; biodiesel value chain Pan-India
              </h2>
            </div>
            <Link
              to="/services"
              className="inline-flex items-center gap-2 self-start rounded-xl border border-[#FDCB04]/60 bg-[#10241B] px-4 py-2.5 text-sm font-bold text-[#FDCB04] transition hover:bg-[#FDCB04] hover:text-[#07110D]"
            >
              <span>All 6 Services &amp; All-States Availability</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-2">
            {homeServices.map((svc, idx) => {
              const Icon = homeServiceIcons[idx] || Droplets;
              return (
                <article
                  key={svc.id}
                  className="group relative flex flex-col justify-between overflow-hidden rounded-xl border border-[#25523C] border-t-4 border-t-[#3A9D23] bg-[#0E2018] p-7 shadow-soft transition hover:-translate-y-0.5 hover:border-[#FDCB04] hover:border-t-[#FDCB04]"
                >
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <div className="inline-flex h-12 w-12 items-center justify-center rounded-xl border border-[#FDCB04]/30 bg-[#07110D] text-[#FDCB04]">
                        <Icon className="h-6 w-6" />
                      </div>
                      <span className="rounded-full border border-[#FDCB04]/40 bg-[#1F1A07] px-3 py-1 text-xs font-bold text-[#FDCB04]">
                        {svc.badge}
                      </span>
                    </div>

                    <h3 className="mt-5 font-display text-xl font-bold text-[#F3F7F4]">
                      {svc.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-[#C2D1C8]">{svc.summary}</p>

                    <ul className="mt-5 space-y-2 border-t border-[#234C38] pt-4">
                      {svc.points.map((pt) => (
                        <li key={pt} className="flex items-start gap-2 text-sm text-[#D6E2DB]">
                          <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#5BB42D]" />
                          <span>{pt}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="mt-6">
                    <Link
                      to="/pickup"
                      className="inline-flex items-center gap-1.5 text-sm font-bold text-[#FDCB04] hover:text-[#78D04B]"
                    >
                      <span>Schedule {svc.title}</span>
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* 4. WHY CHOOSE RECLAIMO SUSTAINABLE ENERGY */}
      <section className="relative overflow-hidden border-b border-[#25523C] bg-[#0D2117] py-16 text-white sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div className="max-w-2xl">
              <p className="text-xs font-bold uppercase tracking-widest text-[#FDCB04]">
                {siteConfig.whyChoose.eyebrow}
              </p>
              <h2 className="mt-2 font-display text-3xl font-extrabold tracking-tight text-[#F3F7F4] sm:text-4xl">
                {siteConfig.whyChoose.heading}
              </h2>
              <p className="mt-3 text-base text-[#C2D1C8]">
                {siteConfig.whyChoose.subheading}
              </p>
            </div>

            <button
              type="button"
              onClick={() =>
                setPreviewCert((publicData.certificates && publicData.certificates[0]) || null)
              }
              className="inline-flex shrink-0 items-center gap-2 self-start rounded-xl bg-[#FDCB04] px-4 py-2.5 text-sm font-bold text-[#07110D] shadow-sm transition hover:bg-[#E5B600]"
            >
              <Award className="h-4 w-4" />
              <span>Preview RUCO Certificate</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {siteConfig.whyChoose.pillars.map((pillar, i) => {
              const Icon = pillarIconMap[pillar.id] || ShieldAlert;
              const wide = i === 4;
              return (
                <article
                  key={pillar.id}
                  className={`flex flex-col justify-between rounded-xl border p-6 transition ${
                    wide
                      ? 'border-[#FDCB04]/60 bg-[#07110D] md:col-span-2'
                      : 'border-[#25523C] bg-[#091610] hover:border-[#5BB42D]'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-3">
                      <div className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-[#3A9D23]/40 bg-[#122D1F] text-[#FDCB04]">
                        <Icon className="h-5 w-5" />
                      </div>
                      <span className="rounded-full border border-[#3A9D23]/50 bg-[#102B1C] px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[#AED6B6]">
                        {pillar.highlight}
                      </span>
                    </div>

                    <h3 className="mt-4 font-display text-xl font-bold text-[#F3F7F4]">
                      {pillar.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-[#C2D1C8]">
                      {pillar.description}
                    </p>
                  </div>

                  {wide && (
                    <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#25523C] bg-[#0E2018] px-4 py-3 text-xs">
                      <span className="text-[#D6E2DB]">
                        <strong className="text-[#FDCB04]">Partner Display Kit:</strong> QR
                        certificates, counter placards &amp; door decals included free.
                      </span>
                      <Link
                        to="/certificates"
                        className="font-bold text-[#FDCB04] hover:underline"
                      >
                        View All 5 Certificates →
                      </Link>
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* 5. IMPACT COUNTER + INTERACTIVE BIODIESEL & CARBON ESTIMATOR (NO RATES) */}
      <section ref={impactRef} className="border-b border-[#25523C] bg-[#07110D] py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-bold uppercase tracking-widest text-[#FDCB04]">
              {siteConfig.impact.eyebrow}
            </p>
            <h2 className="mt-2 font-display text-3xl font-extrabold text-[#F3F7F4] sm:text-4xl">
              {siteConfig.impact.heading}
            </h2>
            <p className="mt-3 text-base text-[#C2D1C8]">{siteConfig.impact.subheading}</p>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {siteConfig.impact.counters.map((c) => {
              const Icon =
                c.id === 'liters' ? Droplets : c.id === 'restaurants' ? Utensils : CloudCog;
              return (
                <div
                  key={c.id}
                  className="rounded-xl border-2 border-[#25523C] bg-[#0E2018] p-7 text-center shadow-soft transition hover:border-[#FDCB04]"
                >
                  <div className="mx-auto inline-flex h-12 w-12 items-center justify-center rounded-xl border border-[#FDCB04]/40 bg-[#07110D] text-[#FDCB04]">
                    <Icon className="h-6 w-6" />
                  </div>
                  <div className="mt-4 font-display text-4xl font-extrabold text-[#F3F7F4] sm:text-5xl">
                    <AnimatedNumber target={c.target} suffix={c.suffix} active={impactVisible} />
                  </div>
                  <p className="mt-1 text-xs font-bold uppercase tracking-widest text-[#5BB42D]">
                    {c.unit}
                  </p>
                  <h3 className="mt-2 font-display text-lg font-bold text-[#F3F7F4]">{c.label}</h3>
                  <p className="mt-1 text-sm text-[#A4BCAE]">{c.detail}</p>
                </div>
              );
            })}
          </div>

          {/* Interactive Impact & Clean Energy Estimator (No ₹ Rates) */}
          <div className="mt-10 rounded-xl border-2 border-[#3A9D23]/60 bg-[#0E261A] p-6 sm:p-8">
            <div className="grid items-center gap-8 lg:grid-cols-12">
              <div className="lg:col-span-5">
                <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#FDCB04]">
                  <Calculator className="h-4 w-4 text-[#5BB42D]" />
                  <span>Calculate Your Kitchen’s Clean Energy Impact</span>
                </div>
                <div className="mt-3 flex items-baseline justify-between">
                  <label htmlFor="home-uco-slider" className="text-sm font-semibold text-[#D6E2DB]">
                    Monthly UCO Volume
                  </label>
                  <span className="font-display text-xl font-extrabold text-[#FDCB04] tabular-nums">
                    {monthlyLiters} L / mo
                  </span>
                </div>
                <input
                  id="home-uco-slider"
                  type="range"
                  min="40"
                  max="2000"
                  step="20"
                  value={monthlyLiters}
                  onChange={(e) => setMonthlyLiters(Number(e.target.value))}
                  className="mt-3 h-2 w-full cursor-pointer appearance-none rounded-lg bg-[#07110D] accent-[#FDCB04]"
                />
                <div className="mt-1.5 flex justify-between text-xs text-[#94B0A0]">
                  <span>40 L (Café)</span>
                  <span>500 L (Restaurant / Sweets)</span>
                  <span>2,000 L (Hotel)</span>
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-3 lg:col-span-7">
                <div className="rounded-xl border border-[#25523C] bg-[#07110D] p-4">
                  <p className="text-xs font-medium text-[#8FA899]">Annual UCO Diverted</p>
                  <p className="mt-1 font-display text-xl font-extrabold text-[#F3F7F4] tabular-nums">
                    {(monthlyLiters * 12).toLocaleString('en-IN')} L
                  </p>
                </div>
                <div className="rounded-xl border border-[#3A9D23]/60 bg-[#0A1C13] p-4">
                  <p className="text-xs font-medium text-[#AED6B6]">Biodiesel Yield (B100)</p>
                  <p className="mt-1 font-display text-xl font-extrabold text-[#78D04B] tabular-nums">
                    ~{Math.round(monthlyLiters * 12 * 0.9).toLocaleString('en-IN')} L
                  </p>
                </div>
                <div className="rounded-xl border border-[#FDCB04]/45 bg-[#191608] p-4">
                  <p className="text-xs font-medium text-[#FDE68A]">CO₂e Emissions Saved</p>
                  <p className="mt-1 font-display text-xl font-extrabold text-[#FDCB04] tabular-nums">
                    {Math.round(monthlyLiters * 12 * 2.5).toLocaleString('en-IN')} kg
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 6. PARTNER RESTAURANT LOGOS — Mixed Varanasi, Dehradun & Pan-India */}
      <section className="border-b border-[#25523C] bg-[#0B1912] py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-[#5BB42D]">
                Trusted Pan-India Hospitality &amp; Sweet House Network
              </p>
              <h2 className="mt-1 font-display text-2xl font-extrabold text-[#F3F7F4] sm:text-3xl">
                Partner Restaurant Logos
              </h2>
            </div>
            <Link to="/partners" className="text-sm font-bold text-[#FDCB04] hover:underline">
              View All Partners &amp; Become a Partner →
            </Link>
          </div>

          <div className="mt-8 overflow-hidden">
            <div className="flex w-max animate-marquee gap-4">
              {[...siteConfig.partnersList, ...siteConfig.partnersList].map((p, idx) => (
                <div
                  key={`${p.id}-${idx}`}
                  className="flex min-w-[255px] items-center gap-3.5 rounded-xl border border-[#2A5C44] bg-[#10241B] px-5 py-4 shadow-sm transition hover:border-[#FDCB04]"
                >
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#FDCB04]/40 bg-[#07110D] font-display text-sm font-extrabold text-[#FDCB04]">
                    {p.code}
                  </div>
                  <div>
                    <p className="font-display text-sm font-bold text-[#F3F7F4]">{p.name}</p>
                    <p className="text-xs text-[#94B0A0]">{p.area}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 7. TESTIMONIALS — "Why India's kitchens trust Reclaimo Sustainable Energy" */}
      <section className="border-b border-[#25523C] bg-[#07110D] py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-bold uppercase tracking-widest text-[#FDCB04]">
              Partner Testimonials
            </p>
            <h2 className="mt-2 font-display text-3xl font-extrabold text-[#F3F7F4] sm:text-4xl">
              Why India&apos;s kitchens trust Reclaimo Sustainable Energy
            </h2>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {siteConfig.testimonials.map((t) => (
              <article
                key={t.id}
                className="flex flex-col justify-between rounded-xl border border-[#25523C] bg-[#0E2018] p-6 shadow-soft transition hover:border-[#FDCB04]/70"
              >
                <div>
                  <Quote className="h-8 w-8 text-[#FDCB04]" />
                  <p className="mt-4 text-sm leading-relaxed text-[#D6E2DB]">&ldquo;{t.quote}&rdquo;</p>
                </div>

                <div className="mt-6 border-t border-[#234C38] pt-4">
                  <p className="font-display text-sm font-bold text-[#F3F7F4]">{t.author}</p>
                  <p className="text-xs text-[#FDCB04]">{t.role}</p>
                  <div className="mt-2 flex items-center justify-between text-xs">
                    <span className="text-[#94B0A0]">{t.location}</span>
                    <span className="rounded-full border border-[#3A9D23]/50 bg-[#102B1C] px-2.5 py-0.5 font-bold text-[#78D04B]">
                      {t.metric}
                    </span>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 8. CONTACT CTA & 3-STEP ONBOARDING */}
      <section className="border-b border-[#25523C] bg-[#0B1912] py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-8 rounded-2xl border-2 border-[#2A5C44] bg-[#10241B] p-6 shadow-soft sm:p-10 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#FDCB04]/40 bg-[#1F1A07] px-3 py-1 text-xs font-bold uppercase tracking-wider text-[#FDCB04]">
                <Globe2 className="h-3.5 w-3.5" />
                <span>Pan-India Pickup Dispatch</span>
              </span>
              <h2 className="mt-3 font-display text-3xl font-extrabold text-[#F3F7F4]">
                Ready to schedule your next UCO pickup?
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-[#C2D1C8]">
                Connect with Reclaimo Sustainable Energy anywhere in India. Requests sync directly to our fleet console with confirmation alerts.
              </p>

              <div className="mt-6 space-y-3 text-sm">
                <a
                  href={phoneHref}
                  className="flex items-center gap-3 rounded-xl border border-[#25523C] bg-[#07110D] p-3.5 font-bold text-[#F3F7F4] hover:border-[#FDCB04]"
                >
                  <Phone className="h-5 w-5 text-[#FDCB04]" />
                  <span>{phoneDisplay}</span>
                </a>
                <a
                  href={waHref}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center gap-3 rounded-xl border border-[#3A9D23]/60 bg-[#122D1F] p-3.5 font-bold text-[#AED6B6] hover:bg-[#3A9D23] hover:text-white"
                >
                  <MessageCircle className="h-5 w-5" />
                  <span>Chat on WhatsApp Dispatch</span>
                </a>
                <div className="flex items-start gap-3 px-1 pt-1 text-xs text-[#94B0A0]">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#5BB42D]" />
                  <span>{liveAddress}</span>
                </div>
              </div>
            </div>

            <div className="rounded-xl border border-[#25523C] bg-[#07110D] p-6 lg:col-span-7">
              {!isKitchenLoggedIn ? (
                <div className="space-y-5">
                  <span className="inline-block rounded-full border border-[#3A9D23]/60 bg-[#102B1C] px-3 py-1 text-xs font-bold text-[#78D04B]">
                    Simple 3-Step Onboarding
                  </span>
                  <h3 className="font-display text-2xl font-extrabold text-[#F3F7F4]">
                    How to Schedule Your UCO Pickup
                  </h3>
                  <div className="grid gap-3 sm:grid-cols-3">
                    <div className="rounded-xl border border-[#25523C] bg-[#0E2018] p-4">
                      <span className="text-xs font-extrabold text-[#FDCB04]">STEP 1</span>
                      <p className="mt-1 font-display text-sm font-bold text-[#F3F7F4]">
                        Kitchen Sign Up
                      </p>
                      <p className="mt-1 text-xs text-[#A4BCAE]">
                        Create your restaurant account once in 20 seconds.
                      </p>
                    </div>
                    <div className="rounded-xl border border-[#25523C] bg-[#0E2018] p-4">
                      <span className="text-xs font-extrabold text-[#FDCB04]">STEP 2</span>
                      <p className="mt-1 font-display text-sm font-bold text-[#F3F7F4]">
                        Kitchen Dashboard
                      </p>
                      <p className="mt-1 text-xs text-[#A4BCAE]">
                        View pickups, invoices &amp; RUCO certificates.
                      </p>
                    </div>
                    <div className="rounded-xl border border-[#25523C] bg-[#0E2018] p-4">
                      <span className="text-xs font-extrabold text-[#FDCB04]">STEP 3</span>
                      <p className="mt-1 font-display text-sm font-bold text-[#F3F7F4]">
                        Schedule Pickup
                      </p>
                      <p className="mt-1 text-xs text-[#A4BCAE]">
                        Book date &amp; Litres; Admin confirms instantly.
                      </p>
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-3 pt-1">
                    <Link
                      to="/pickup"
                      className="inline-flex items-center gap-2 rounded-xl bg-[#FDCB04] px-6 py-3.5 text-sm font-extrabold text-[#07110D] shadow-sm transition hover:bg-[#E5B600]"
                    >
                      <CalendarCheck className="h-4 w-4" />
                      <span>Start Step 1: Sign Up &amp; Schedule Pickup →</span>
                    </Link>
                    <Link
                      to="/dashboard"
                      className="inline-flex items-center gap-2 rounded-xl border border-[#2A5C44] bg-[#10241B] px-5 py-3.5 text-sm font-bold text-[#F3F7F4] hover:border-[#FDCB04] hover:text-[#FDCB04]"
                    >
                      <span>Kitchen Login</span>
                    </Link>
                  </div>
                </div>
              ) : quickSubmitted ? (
                <div className="py-8 text-center">
                  <CheckCircle2 className="mx-auto h-12 w-12 text-[#5BB42D]" />
                  <h3 className="mt-3 font-display text-xl font-bold text-[#F3F7F4]">
                    Pickup Requested ({quickSubmitted.id})
                  </h3>
                  <p className="mt-2 text-sm text-[#C2D1C8]">
                    Submitted for {quickSubmitted.restaurantName} on {quickSubmitted.displayDate} (
                    {quickSubmitted.quantity} L).
                  </p>
                  <div className="mt-5 flex flex-wrap justify-center gap-3">
                    <button
                      type="button"
                      onClick={() => setQuickSubmitted(null)}
                      className="rounded-xl bg-[#FDCB04] px-4 py-2 text-xs font-bold text-[#07110D]"
                    >
                      Book Another
                    </button>
                    <Link
                      to="/dashboard"
                      className="rounded-xl border border-[#3A9D23] px-4 py-2 text-xs font-bold text-[#78D04B]"
                    >
                      View in Dashboard →
                    </Link>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleQuickSubmit} className="space-y-4">
                  <h3 className="font-display text-lg font-bold text-[#F3F7F4]">
                    Quick Pickup Request ({kitchenData.kitchen?.id})
                  </h3>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <input
                      type="text"
                      required
                      placeholder="Restaurant Name *"
                      value={quickForm.restaurantName}
                      onChange={(e) =>
                        setQuickForm({ ...quickForm, restaurantName: e.target.value })
                      }
                      className="w-full rounded-xl border border-[#25523C] bg-[#0E2018] px-3.5 py-2.5 text-sm text-[#F3F7F4] outline-none focus:border-[#FDCB04]"
                    />
                    <input
                      type="text"
                      placeholder="Owner / Chef Name"
                      value={quickForm.ownerName}
                      onChange={(e) => setQuickForm({ ...quickForm, ownerName: e.target.value })}
                      className="w-full rounded-xl border border-[#25523C] bg-[#0E2018] px-3.5 py-2.5 text-sm text-[#F3F7F4] outline-none focus:border-[#FDCB04]"
                    />
                    <input
                      type="tel"
                      required
                      placeholder="Mobile Number *"
                      value={quickForm.mobile}
                      onChange={(e) => setQuickForm({ ...quickForm, mobile: e.target.value })}
                      className="w-full rounded-xl border border-[#25523C] bg-[#0E2018] px-3.5 py-2.5 text-sm text-[#F3F7F4] outline-none focus:border-[#FDCB04]"
                    />
                    <input
                      type="text"
                      required
                      placeholder="City &amp; Address *"
                      value={quickForm.address}
                      onChange={(e) => setQuickForm({ ...quickForm, address: e.target.value })}
                      className="w-full rounded-xl border border-[#25523C] bg-[#0E2018] px-3.5 py-2.5 text-sm text-[#F3F7F4] outline-none focus:border-[#FDCB04]"
                    />
                    <input
                      type="number"
                      min="10"
                      placeholder="Quantity (Litres)"
                      value={quickForm.quantity}
                      onChange={(e) => setQuickForm({ ...quickForm, quantity: e.target.value })}
                      className="w-full rounded-xl border border-[#25523C] bg-[#0E2018] px-3.5 py-2.5 text-sm text-[#F3F7F4] outline-none focus:border-[#FDCB04]"
                    />
                    <input
                      type="date"
                      value={quickForm.preferredDate}
                      onChange={(e) =>
                        setQuickForm({ ...quickForm, preferredDate: e.target.value })
                      }
                      className="w-full rounded-xl border border-[#25523C] bg-[#0E2018] px-3.5 py-2.5 text-sm text-[#F3F7F4] outline-none focus:border-[#FDCB04]"
                    />
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <Link to="/pickup" className="text-xs font-bold text-[#FDCB04] hover:underline">
                      Need to upload oil photos? Use Full Pickup Form →
                    </Link>
                    <button
                      type="submit"
                      className="inline-flex items-center gap-2 rounded-xl bg-[#FDCB04] px-6 py-3 text-sm font-bold text-[#07110D] shadow-sm transition hover:bg-[#E5B600]"
                    >
                      <CalendarCheck className="h-4 w-4" />
                      <span>Schedule Pickup Now</span>
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* SEO FAQ SECTION — Pan-India & Zero Rates */}
      <section className="border-b border-[#25523C] bg-[#07110D] py-14 sm:py-16">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <p className="text-xs font-bold uppercase tracking-widest text-[#FDCB04]">
              Frequently Asked Questions
            </p>
            <h2 className="mt-2 font-display text-2xl font-extrabold text-[#F3F7F4] sm:text-3xl">
              Used Cooking Oil Collection Across Pan-India — Quick Answers
            </h2>
          </div>
          <div className="mt-8 space-y-3">
            {faqItems.map((item, idx) => (
              <div
                key={item.q}
                className="overflow-hidden rounded-xl border border-[#25523C] bg-[#0E2018] transition hover:border-[#FDCB04]/60"
              >
                <button
                  type="button"
                  onClick={() => setOpenFaq(openFaq === idx ? -1 : idx)}
                  className="flex w-full items-center justify-between px-5 py-4 text-left font-display text-sm font-bold text-[#F3F7F4]"
                >
                  <span>{item.q}</span>
                  <span className="ml-4 text-lg font-extrabold text-[#FDCB04]">
                    {openFaq === idx ? '−' : '+'}
                  </span>
                </button>
                {openFaq === idx && (
                  <p className="border-t border-[#234C38] bg-[#08130E] px-5 py-4 text-sm leading-relaxed text-[#C2D1C8]">
                    {item.a}
                  </p>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 19. FINAL CTA SECTION */}
      <FinalCTASection />

      <CertificatePreviewModal certificate={previewCert} onClose={() => setPreviewCert(null)} />
    </div>
  );
}
