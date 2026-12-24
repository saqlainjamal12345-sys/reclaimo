import React, { useState } from 'react';
import {
  Handshake,
  CheckCircle2,
  MapPin,
  Search,
  Quote,
  Award,
  Droplets,
  Send,
} from 'lucide-react';
import { siteConfig } from '../data/siteConfig';
import { useReclaimo } from '../context/ReclaimoContext';
import FinalCTASection from '../components/FinalCTASection';

export default function PartnersPage() {
  const { publicData, submitPartnerApplication } = useReclaimo();
  const [search, setSearch] = useState('');
  const [form, setForm] = useState({
    restaurantName: '',
    ownerName: '',
    phone: '',
    email: '',
    area: 'Varanasi / Pan-India',
    monthlyVolume: '100–250 Litres',
    fssaiNo: '',
  });
  const [submittedApp, setSubmittedApp] = useState(false);

  // Preserve interleaved mixed order (Varanasi, Dehradun, Lucknow, Jaipur, etc.) + append newly approved kitchens
  const liveKitchens = publicData.partners || [];
  const extraApproved = liveKitchens
    .filter(
      (k) =>
        !siteConfig.partnersList.some(
          (p) => p.id === k.id || p.name.toLowerCase() === k.name.toLowerCase()
        )
    )
    .map((k) => ({
      id: k.id,
      name: k.name,
      category: k.category || 'Partner Kitchen',
      area: k.location,
      code: k.name
        .split(' ')
        .slice(0, 2)
        .map((w) => w[0])
        .join('')
        .toUpperCase(),
      monthlyVolume: 'RUCO Active Partner',
      verified: true,
    }));

  const combinedPartners = [...siteConfig.partnersList, ...extraApproved];

  const filtered = combinedPartners.filter(
    (p) =>
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.area.toLowerCase().includes(search.toLowerCase()) ||
      p.category.toLowerCase().includes(search.toLowerCase())
  );

  const handleApply = async (e) => {
    e.preventDefault();
    if (!form.restaurantName.trim() || !form.phone.trim()) return;
    await submitPartnerApplication(form);
    setSubmittedApp(true);
  };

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
            920+ Partner Kitchens Across India
          </span>
          <h1 className="mt-4 max-w-3xl font-display text-3xl font-extrabold sm:text-5xl">
            Pan-India Partner Restaurants &amp; Sweet Houses
          </h1>
          <p className="mt-4 max-w-2xl text-base text-[#C2D1C8] sm:text-lg">
            Discover restaurants, sweet bhandars, hotels, cloud kitchens, and bakeries across Varanasi, Dehradun, and all Indian states powering clean biodiesel.
          </p>
        </div>
      </section>

      {/* Restaurant Listing */}
      <section className="border-b border-[#25523C] bg-[#07110D] py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-[#5BB42D]">
                Verified Pan-India Directory
              </p>
              <h2 className="mt-1 font-display text-3xl font-extrabold text-[#F3F7F4]">
                Partner Restaurant Listing
              </h2>
            </div>

            <div className="relative w-full sm:w-80">
              <Search className="absolute left-3.5 top-3 h-4 w-4 text-[#8FA899]" />
              <input
                type="text"
                placeholder="Search by restaurant or city (Varanasi, Dehradun...)"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full rounded-xl border border-[#25523C] bg-[#0E2018] py-2.5 pl-10 pr-4 text-sm text-[#F3F7F4] placeholder:text-[#7E9B8B] outline-none focus:border-[#FDCB04]"
              />
            </div>
          </div>

          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {filtered.map((p) => (
              <div
                key={p.id}
                className="flex flex-col justify-between rounded-xl border border-[#25523C] bg-[#0E2018] p-5 shadow-sm transition hover:border-[#FDCB04]"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#FDCB04]/40 bg-[#07110D] font-display text-sm font-extrabold text-[#FDCB04]">
                      {p.code}
                    </div>
                    <span className="inline-flex items-center gap-1 rounded-full border border-[#3A9D23]/60 bg-[#102B1C] px-2.5 py-0.5 text-[11px] font-bold text-[#78D04B]">
                      <CheckCircle2 className="h-3 w-3" />
                      <span>RUCO Partner</span>
                    </span>
                  </div>
                  <h3 className="mt-4 font-display text-lg font-bold text-[#F3F7F4]">{p.name}</h3>
                  <p className="text-xs font-semibold text-[#FDCB04]">{p.category}</p>
                </div>

                <div className="mt-4 space-y-1.5 border-t border-[#234C38] pt-3 text-xs text-[#C2D1C8]">
                  <div className="flex items-center gap-1.5">
                    <MapPin className="h-3.5 w-3.5 text-[#5BB42D]" />
                    <span>{p.area}</span>
                  </div>
                  <div className="flex items-center gap-1.5 font-semibold text-[#F3F7F4]">
                    <Droplets className="h-3.5 w-3.5 text-[#FDCB04]" />
                    <span>{p.monthlyVolume}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Collaboration Benefits + Testimonials */}
      <section className="border-b border-[#25523C] bg-[#0B1912] py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-10 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <p className="text-xs font-bold uppercase tracking-widest text-[#FDCB04]">
                Collaboration Benefits
              </p>
              <h2 className="mt-2 font-display text-3xl font-extrabold text-[#F3F7F4]">
                What every Reclaimo Partner receives
              </h2>
              <div className="mt-6 grid gap-4 sm:grid-cols-2">
                {[
                  {
                    title: 'Transparent Partner Settlements',
                    desc: 'Turn waste cooking oil into verified value settled cleanly via UPI, NEFT, or RazorpayX.',
                  },
                  {
                    title: 'Free Sealed Steel Drums',
                    desc: '20L, 50L, or 200L food-grade drums delivered & swapped cleanly across India.',
                  },
                  {
                    title: 'Dedicated Kitchen Dashboard',
                    desc: 'Live pickup tracking, volume analytics, PDF certificates & schedule reminders.',
                  },
                  {
                    title: 'Green Partner Display Kit',
                    desc: 'Counter tent-card, entrance decal & QR RUCO Appreciation Certificate.',
                  },
                ].map((b) => (
                  <div
                    key={b.title}
                    className="rounded-xl border border-[#25523C] bg-[#0E2018] p-5"
                  >
                    <Award className="h-5 w-5 text-[#FDCB04]" />
                    <h3 className="mt-3 font-display text-base font-bold text-[#F3F7F4]">{b.title}</h3>
                    <p className="mt-1 text-xs leading-relaxed text-[#C2D1C8]">{b.desc}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="lg:col-span-6">
              <p className="text-xs font-bold uppercase tracking-widest text-[#5BB42D]">
                Partner Testimonials
              </p>
              <h2 className="mt-2 font-display text-3xl font-extrabold text-[#F3F7F4]">
                Voices from India&apos;s kitchens
              </h2>
              <div className="mt-6 space-y-4">
                {siteConfig.testimonials.map((t) => (
                  <div
                    key={t.id}
                    className="rounded-xl border border-[#25523C] bg-[#0E2018] p-5"
                  >
                    <div className="flex items-start gap-3">
                      <Quote className="mt-1 h-5 w-5 shrink-0 text-[#FDCB04]" />
                      <div>
                        <p className="text-sm leading-relaxed text-[#D6E2DB]">&ldquo;{t.quote}&rdquo;</p>
                        <p className="mt-2 text-xs font-bold text-[#F3F7F4]">
                          {t.author} — <span className="text-[#FDCB04]">{t.role}</span>
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Become a Partner Form */}
      <section id="apply" className="border-b border-[#25523C] bg-[#07110D] py-16 sm:py-20">
        <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
          <div className="rounded-2xl border-2 border-[#2A5C44] bg-[#0E2018] p-6 shadow-industrial sm:p-10">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-[#FDCB04]">
              <Handshake className="h-4 w-4 text-[#5BB42D]" />
              <span>Pan-India Partner Onboarding</span>
            </div>
            <h2 className="mt-2 font-display text-3xl font-extrabold text-[#F3F7F4]">
              Become a Reclaimo Sustainable Energy Partner
            </h2>
            <p className="mt-2 text-sm text-[#C2D1C8]">
              Submit your kitchen or sweet house details to receive free sealed UCO drums and activate your Kitchen ID anywhere in India.
            </p>

            {submittedApp ? (
              <div className="mt-6 rounded-xl border border-[#3A9D23] bg-[#102B1C] p-6 text-center">
                <CheckCircle2 className="mx-auto h-12 w-12 text-[#5BB42D]" />
                <h3 className="mt-3 font-display text-xl font-bold text-[#F3F7F4]">
                  Partnership Application Received!
                </h3>
                <p className="mt-2 text-sm text-[#C2D1C8]">
                  Thank you, <strong>{form.restaurantName}</strong>. Your application is queued in our Admin Command Panel and our Pan-India onboarding manager will reach out on{' '}
                  <strong>{form.phone}</strong>.
                </p>
                <button
                  type="button"
                  onClick={() => setSubmittedApp(false)}
                  className="mt-5 rounded-xl bg-[#FDCB04] px-5 py-2.5 text-xs font-bold text-[#07110D]"
                >
                  Register Another Outlet
                </button>
              </div>
            ) : (
              <form onSubmit={handleApply} className="mt-6 space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-xs font-bold text-[#D6E2DB]">
                      Restaurant / Sweet Shop / Hotel Name *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Shree Shyam Bhandar"
                      value={form.restaurantName}
                      onChange={(e) => setForm({ ...form, restaurantName: e.target.value })}
                      className="w-full rounded-xl border border-[#25523C] bg-[#07110D] px-3.5 py-2.5 text-sm text-[#F3F7F4] outline-none focus:border-[#FDCB04]"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-bold text-[#D6E2DB]">
                      Owner / Manager Name *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="Full Name"
                      value={form.ownerName}
                      onChange={(e) => setForm({ ...form, ownerName: e.target.value })}
                      className="w-full rounded-xl border border-[#25523C] bg-[#07110D] px-3.5 py-2.5 text-sm text-[#F3F7F4] outline-none focus:border-[#FDCB04]"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-bold text-[#D6E2DB]">
                      Mobile / WhatsApp *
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
                    <label className="mb-1 block text-xs font-bold text-[#D6E2DB]">
                      Email Address
                    </label>
                    <input
                      type="email"
                      placeholder="kitchen@restaurant.in"
                      value={form.email}
                      onChange={(e) => setForm({ ...form, email: e.target.value })}
                      className="w-full rounded-xl border border-[#25523C] bg-[#07110D] px-3.5 py-2.5 text-sm text-[#F3F7F4] outline-none focus:border-[#FDCB04]"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-bold text-[#D6E2DB]">
                      City &amp; State *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Varanasi, UP or Delhi NCR"
                      value={form.area}
                      onChange={(e) => setForm({ ...form, area: e.target.value })}
                      className="w-full rounded-xl border border-[#25523C] bg-[#07110D] px-3.5 py-2.5 text-sm text-[#F3F7F4] outline-none focus:border-[#FDCB04]"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-bold text-[#D6E2DB]">
                      Est. Monthly UCO Output
                    </label>
                    <select
                      value={form.monthlyVolume}
                      onChange={(e) => setForm({ ...form, monthlyVolume: e.target.value })}
                      className="w-full rounded-xl border border-[#25523C] bg-[#07110D] px-3.5 py-2.5 text-sm text-[#F3F7F4] outline-none focus:border-[#FDCB04]"
                    >
                      <option>50–100 Litres</option>
                      <option>100–250 Litres</option>
                      <option>250–600 Litres</option>
                      <option>600+ Litres (Hotel / Chain)</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-bold text-[#D6E2DB]">
                    FSSAI License No. (Optional)
                  </label>
                  <input
                    type="text"
                    placeholder="14-digit FSSAI Number"
                    value={form.fssaiNo}
                    onChange={(e) => setForm({ ...form, fssaiNo: e.target.value })}
                    className="w-full rounded-xl border border-[#25523C] bg-[#07110D] px-3.5 py-2.5 text-sm text-[#F3F7F4] outline-none focus:border-[#FDCB04]"
                  />
                </div>

                <button
                  type="submit"
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#3A9D23] py-3.5 text-sm font-bold text-white shadow-sm transition hover:bg-[#2E7E1B]"
                >
                  <Send className="h-4 w-4" />
                  <span>Submit Partner Application</span>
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
