import React, { useState } from 'react';
import {
  Truck,
  CheckCircle2,
  MapPin,
  Phone,
  Search,
  ShieldCheck,
  Send,
  Handshake,
  ArrowRight,
  Building2,
} from 'lucide-react';
import { Link } from '../context/RouterContext';
import { useReclaimo } from '../context/ReclaimoContext';
import FinalCTASection from '../components/FinalCTASection';

const aggregatorBenefits = [
  'Authorized Pan-India UCO Bio-Refinery Offtake & Dispatch Integration',
  'Digital RUCO Chain-of-Custody Documentation & Batch Traceability Support',
  'Direct Phone & WhatsApp Logistics Coordination with Head Office',
  'Live Listing in Reclaimo Sustainable Energy’s National Registered Aggregators Network',
];

export default function AggregatorsPage() {
  const { publicData, submitAggregatorApplication } = useReclaimo();
  const [search, setSearch] = useState('');
  const [form, setForm] = useState({
    name: '',
    number: '',
    place: '',
  });
  const [submittedRecord, setSubmittedRecord] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const registeredAggregators = publicData.aggregators || [];

  const filtered = registeredAggregators.filter(
    (agg) =>
      agg.name.toLowerCase().includes(search.toLowerCase()) ||
      agg.place.toLowerCase().includes(search.toLowerCase()) ||
      agg.number.toLowerCase().includes(search.toLowerCase())
  );

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.number.trim() || !form.place.trim()) return;
    setSubmitting(true);
    try {
      const app = await submitAggregatorApplication(form);
      setSubmittedRecord(app);
    } finally {
      setSubmitting(false);
    }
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
            Pan-India UCO Collector Network
          </span>
          <h1 className="mt-4 max-w-3xl font-display text-3xl font-extrabold sm:text-5xl">
            Registered UCO Aggregators &amp; Partner Onboarding
          </h1>
          <p className="mt-4 max-w-2xl text-base text-[#C2D1C8] sm:text-lg">
            Connect with authorized regional UCO aggregators across India or register yourself as an official collection aggregator with Reclaimo Sustainable Energy.
          </p>

          <div className="mt-7 flex flex-wrap gap-3">
            <a
              href="#apply"
              className="inline-flex items-center gap-2 rounded-xl bg-[#FDCB04] px-5 py-3 text-sm font-extrabold text-[#07110D] transition hover:bg-[#E5B600]"
            >
              <span>Become an Aggregator</span>
              <ArrowRight className="h-4 w-4" />
            </a>
            <Link
              to="/partners"
              className="inline-flex items-center gap-2 rounded-xl border border-[#3A9D23] bg-[#102B1C] px-5 py-3 text-sm font-bold text-[#6CE64E] transition hover:bg-[#173B27]"
            >
              <span>Become a Kitchen Partner</span>
            </Link>
          </div>
        </div>
      </section>

      {/* Registered Aggregators Directory */}
      <section className="border-b border-[#25523C] bg-[#07110D] py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-[#5BB42D]">
                Live Pan-India Registry
              </p>
              <h2 className="mt-1 font-display text-3xl font-extrabold text-[#F3F7F4]">
                Registered Aggregators ({filtered.length})
              </h2>
            </div>

            <div className="relative w-full sm:w-80">
              <Search className="absolute left-3.5 top-3 h-4 w-4 text-[#7F9E8D]" />
              <input
                type="search"
                placeholder="Search by aggregator name or place..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full rounded-xl border border-[#25523C] bg-[#0E2018] py-2.5 pl-10 pr-4 text-sm text-[#F3F7F4] placeholder-[#7F9E8D] outline-none focus:border-[#FDCB04]"
              />
            </div>
          </div>

          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((agg) => (
              <div
                key={agg.id}
                className="flex flex-col justify-between rounded-2xl border border-[#25523C] bg-[#0E2018] p-6 shadow-soft transition hover:border-[#FDCB04]"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-[#FDCB04]/40 bg-[#07110D] font-display text-sm font-bold text-[#FDCB04]">
                        <Truck className="h-5 w-5" />
                      </span>
                      <div>
                        <h3 className="font-display text-base font-bold text-[#F3F7F4]">
                          {agg.name}
                        </h3>
                        <p className="font-mono text-[11px] font-semibold text-[#5BB42D]">
                          {agg.id}
                        </p>
                      </div>
                    </div>
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-[#5BB42D]" />
                  </div>

                  <div className="mt-4 space-y-2 border-t border-[#1E402F] pt-3 text-xs text-[#C2D1C8]">
                    <p className="flex items-center gap-2">
                      <MapPin className="h-3.5 w-3.5 shrink-0 text-[#FDCB04]" />
                      <span className="font-semibold text-[#EAF2ED]">{agg.place}</span>
                    </p>
                    <p className="flex items-center gap-2">
                      <Phone className="h-3.5 w-3.5 shrink-0 text-[#5BB42D]" />
                      <a
                        href={`tel:${String(agg.number || '').replace(/\s+/g, '')}`}
                        className="font-mono font-bold text-[#FDCB04] hover:underline"
                      >
                        {agg.number}
                      </a>
                    </p>
                  </div>
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-[#1E402F] pt-3 text-xs">
                  <span className="inline-flex items-center gap-1 rounded-full border border-[#3A9D23]/40 bg-[#102B1C] px-2.5 py-0.5 font-semibold text-[#78D04B]">
                    <ShieldCheck className="h-3 w-3" />
                    <span>{agg.status || 'Registered & Active'}</span>
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Aggregator Network Benefits */}
      <section className="border-b border-[#25523C] bg-[#0B1912] py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="rounded-3xl border border-[#25523C] bg-[#0E2018] p-8 sm:p-10">
            <div className="grid items-center gap-8 lg:grid-cols-12">
              <div className="lg:col-span-5">
                <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-[#FDCB04]">
                  <Building2 className="h-4 w-4 text-[#5BB42D]" />
                  <span>Network Collaboration</span>
                </div>
                <h2 className="mt-2 font-display text-3xl font-extrabold text-[#F3F7F4]">
                  Grow Your Collection Route With Reclaimo Sustainable Energy
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-[#C2D1C8]">
                  Independent oil collectors and regional fleet operators across India plug directly into our bio-refinery demand and compliance infrastructure.
                </p>
              </div>
              <div className="grid gap-3 sm:grid-cols-2 lg:col-span-7">
                {aggregatorBenefits.map((b) => (
                  <div
                    key={b}
                    className="flex items-start gap-2.5 rounded-xl border border-[#25523C] bg-[#07110D] p-4 text-sm text-[#D6E2DB]"
                  >
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#5BB42D]" />
                    <span>{b}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Become an Aggregator Form */}
      <section id="apply" className="border-b border-[#25523C] bg-[#07110D] py-16 sm:py-20">
        <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
          <div className="rounded-2xl border-2 border-[#2A5C44] bg-[#0E2018] p-6 shadow-industrial sm:p-10">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-[#FDCB04]">
              <Handshake className="h-4 w-4 text-[#5BB42D]" />
              <span>Aggregator Registration</span>
            </div>
            <h2 className="mt-2 font-display text-3xl font-extrabold text-[#F3F7F4]">
              Become an Aggregator
            </h2>
            <p className="mt-2 text-sm text-[#C2D1C8]">
              Enter your Name, Phone Number, and Place. Your details sync immediately to Google Sheets and Reclaimo Sustainable Energy’s Admin Panel for verification.
            </p>

            {submittedRecord ? (
              <div className="mt-6 rounded-xl border border-[#3A9D23] bg-[#102B1C] p-6 text-center">
                <CheckCircle2 className="mx-auto h-12 w-12 text-[#5BB42D]" />
                <h3 className="mt-3 font-display text-xl font-bold text-[#F3F7F4]">
                  Aggregator Registration Submitted ({submittedRecord.id})
                </h3>
                <p className="mt-2 text-sm text-[#C2D1C8]">
                  Thank you, <strong className="text-white">{submittedRecord.name}</strong> ({submittedRecord.place}).
                  Your submission has been saved to <strong className="text-[#FDCB04]">Aggregator_Applications</strong> Google Sheet and sent for Admin verification on{' '}
                  <strong className="text-white">{submittedRecord.number}</strong>.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSubmittedRecord(null);
                    setForm({ name: '', number: '', place: '' });
                  }}
                  className="mt-5 rounded-xl bg-[#FDCB04] px-5 py-2.5 text-xs font-bold text-[#07110D]"
                >
                  Register Another Aggregator
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="mt-6 space-y-4">
                <div>
                  <label className="mb-1.5 block text-xs font-bold text-[#D6E2DB]">
                    Name (Aggregator / Business Name) *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Kashi Biofuel & UCO Network"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    className="w-full rounded-xl border border-[#25523C] bg-[#07110D] px-4 py-3 text-sm text-[#F3F7F4] placeholder-[#7C9889] outline-none focus:border-[#FDCB04]"
                  />
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1.5 block text-xs font-bold text-[#D6E2DB]">
                      Phone Number *
                    </label>
                    <input
                      type="tel"
                      required
                      placeholder="e.g. +91 98395 61204"
                      value={form.number}
                      onChange={(e) => setForm({ ...form, number: e.target.value })}
                      className="w-full rounded-xl border border-[#25523C] bg-[#07110D] px-4 py-3 text-sm text-[#F3F7F4] placeholder-[#7C9889] outline-none focus:border-[#FDCB04]"
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs font-bold text-[#D6E2DB]">
                      Place (City / District / State) *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Varanasi, Uttar Pradesh"
                      value={form.place}
                      onChange={(e) => setForm({ ...form, place: e.target.value })}
                      className="w-full rounded-xl border border-[#25523C] bg-[#07110D] px-4 py-3 text-sm text-[#F3F7F4] placeholder-[#7C9889] outline-none focus:border-[#FDCB04]"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#3A9D23] py-3.5 text-sm font-bold text-white shadow-sm transition hover:bg-[#2E7E1B] disabled:opacity-60"
                >
                  <Send className="h-4 w-4" />
                  <span>
                    {submitting ? 'Submitting & Syncing to Google Sheet...' : 'Submit Aggregator Application'}
                  </span>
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
