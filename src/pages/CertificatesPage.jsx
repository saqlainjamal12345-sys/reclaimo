import React, { useState } from 'react';
import {
  Award,
  ShieldCheck,
  FileCheck2,
  Leaf,
  Eye,
  Download,
  ExternalLink,
  CheckCircle2,
  Scale,
} from 'lucide-react';
import { siteConfig } from '../data/siteConfig';
import { useReclaimo } from '../context/ReclaimoContext';
import { Link } from '../context/RouterContext';
import CertificatePreviewModal from '../components/CertificatePreviewModal';
import FinalCTASection from '../components/FinalCTASection';
import { downloadCertificatePDF } from '../utils/exports';

export default function CertificatesPage() {
  const { publicData } = useReclaimo();
  const [activeCert, setActiveCert] = useState(null);
  const certificates = publicData.certificates || [];

  const findSampleCert = (sampleId, title) => {
    return (
      certificates.find((c) => c.id === sampleId) ||
      certificates.find((c) => c.type === title) ||
      certificates[0] || {
        id: sampleId,
        type: title,
        kitchenId: 'KCHN-00131',
        restaurantName: 'Shree Shyam Bhandar',
        location: 'Varanasi, Uttar Pradesh',
        period: 'Current Cycle',
        issueDate: '10 Oct 2025',
        litersDiverted: 480,
        co2SavedKg: 1200,
        status: 'Verified & Active',
      }
    );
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
            Trust, Transparency &amp; RUCO Audit Shield
          </span>
          <h1 className="mt-4 max-w-3xl font-display text-3xl font-extrabold sm:text-5xl">
            Certificates &amp; Government Compliance
          </h1>
          <p className="mt-4 max-w-2xl text-base text-[#C2D1C8] sm:text-lg">
            Every UCO drop collected by Reclaimo Sustainable Energy carries tamper-proof, QR-verifiable documentation aligned with FSSAI RUCO and State Pollution Control Board standards Pan-India.
          </p>
          <div className="mt-6">
            <Link
              to="/verify"
              className="inline-flex items-center gap-2 rounded-xl bg-[#FDCB04] px-5 py-3 text-sm font-bold text-[#07110D] hover:bg-[#E5B600]"
            >
              <ShieldCheck className="h-4 w-4" />
              <span>Verify a Certificate ID Online</span>
              <ExternalLink className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* 5 Certificates Display */}
      <section className="border-b border-[#25523C] bg-[#07110D] py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-widest text-[#5BB42D]">
              Official Partner Documentation
            </p>
            <h2 className="mt-2 font-display text-3xl font-extrabold text-[#F3F7F4]">
              5 Certificates Issued Across Every Kitchen Partnership
            </h2>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {siteConfig.certificateTemplates.map((tpl) => {
              const sample = findSampleCert(tpl.sampleId, tpl.title);
              return (
                <article
                  key={tpl.id}
                  className="flex flex-col justify-between rounded-2xl border border-[#25523C] bg-[#0E2018] p-6 shadow-soft transition hover:border-[#FDCB04]"
                >
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <div className="inline-flex h-12 w-12 items-center justify-center rounded-xl border border-[#FDCB04]/40 bg-[#07110D] text-[#FDCB04]">
                        <Award className="h-6 w-6" />
                      </div>
                      <span className="rounded-full border border-[#3A9D23]/60 bg-[#102B1C] px-3 py-1 text-[11px] font-bold text-[#78D04B]">
                        {tpl.badge}
                      </span>
                    </div>

                    <h3 className="mt-4 font-display text-xl font-bold text-[#F3F7F4]">
                      {tpl.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-[#C2D1C8]">{tpl.purpose}</p>

                    <div className="mt-4 rounded-xl border border-[#234C38] bg-[#07110D] px-3.5 py-2.5 text-xs">
                      <span className="text-[#8FA899]">Sample ID: </span>
                      <span className="font-mono font-bold text-[#FDCB04]">{sample.id}</span>
                    </div>
                  </div>

                  <div className="mt-5 flex flex-wrap gap-2 border-t border-[#234C38] pt-4">
                    <button
                      type="button"
                      onClick={() => setActiveCert(sample)}
                      className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#FDCB04] px-3 py-2.5 text-xs font-bold text-[#07110D] hover:bg-[#E5B600]"
                    >
                      <Eye className="h-3.5 w-3.5" />
                      <span>Preview</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => downloadCertificatePDF(sample)}
                      className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-[#3A9D23] bg-[#102B1C] px-3 py-2.5 text-xs font-bold text-[#78D04B] hover:bg-[#3A9D23] hover:text-white"
                    >
                      <Download className="h-3.5 w-3.5" />
                      <span>Download PDF</span>
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* Government Compliance, FSSAI Guidelines, Environmental Responsibility */}
      <section className="border-b border-[#25523C] bg-[#0B1912] py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-8 lg:grid-cols-3">
            {/* Government Compliance */}
            <article className="rounded-2xl border border-[#25523C] bg-[#0E2018] p-7 shadow-soft">
              <div className="inline-flex h-12 w-12 items-center justify-center rounded-xl border border-[#FDCB04]/40 bg-[#07110D] text-[#FDCB04]">
                <Scale className="h-6 w-6" />
              </div>
              <h2 className="mt-4 font-display text-xl font-extrabold text-[#F3F7F4]">
                Government Compliance
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-[#C2D1C8]">
                Reclaimo Sustainable Energy operates strictly under India&apos;s National Policy on Biofuels, Oil Marketing Company (OMC) biodiesel procurement frameworks, and State Pollution Control Board directives.
              </p>
              <ul className="mt-4 space-y-2 border-t border-[#234C38] pt-4 text-xs text-[#D6E2DB]">
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#5BB42D]" />
                  <span>GST Registered Entity &amp; Municipal Commercial Authorizations</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#5BB42D]" />
                  <span>State Pollution Control Board (SPCB) Consent to Operate compliant</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#5BB42D]" />
                  <span>100% digital chain-of-custody manifest per batch Pan-India</span>
                </li>
              </ul>
            </article>

            {/* FSSAI Guidelines */}
            <article className="rounded-2xl border border-[#3A9D23]/60 bg-[#102B1C] p-7 shadow-soft">
              <div className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-[#3A9D23] text-white">
                <FileCheck2 className="h-6 w-6" />
              </div>
              <h2 className="mt-4 font-display text-xl font-extrabold text-[#F3F7F4]">
                FSSAI RUCO Guidelines
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-[#D6E2DB]">
                FSSAI mandates under RUCO (Repurpose Used Cooking Oil) ensure deteriorated cooking oil never re-enters human consumption.
              </p>
              <ul className="mt-4 space-y-2 border-t border-[#2A5C44] pt-4 text-xs text-[#D6E2DB]">
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#FDCB04]" />
                  <span>
                    <strong>25% TPC Cap:</strong> Cooking oil exceeding 25% Total Polar Compounds must be discarded immediately.
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#FDCB04]" />
                  <span>
                    <strong>50L+ Daily Users:</strong> Must maintain daily UCO generation &amp; authorized aggregator handover logs.
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#FDCB04]" />
                  <span>
                    <strong>Authorized Collectors Only:</strong> Selling UCO to unregistered scrap buyers attracts Food Safety Act penalties.
                  </span>
                </li>
              </ul>
            </article>

            {/* Environmental Responsibility */}
            <article className="rounded-2xl border border-[#FDCB04]/50 bg-[#07110D] p-7 text-white shadow-soft">
              <div className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-[#FDCB04] text-[#07110D]">
                <Leaf className="h-6 w-6" />
              </div>
              <h2 className="mt-4 font-display text-xl font-extrabold text-[#F3F7F4]">
                Environmental Responsibility
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-[#C2D1C8]">
                Responsible Waste Oil Management protects India&apos;s rivers, municipal sewer infrastructure, and freshwater ecology across all states.
              </p>
              <ul className="mt-4 space-y-2 border-t border-[#234C38] pt-4 text-xs text-[#D6E2DB]">
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#FDCB04]" />
                  <span>1 L UCO kept out of sinks protects up to 1,000,000 L groundwater</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#FDCB04]" />
                  <span>Prevents sewer-clogging fatbergs across Indian cities</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#FDCB04]" />
                  <span>Every 1 L turned to biodiesel cuts ~2.5 kg CO₂e emissions</span>
                </li>
              </ul>
            </article>
          </div>
        </div>
      </section>

      <FinalCTASection />

      <CertificatePreviewModal certificate={activeCert} onClose={() => setActiveCert(null)} />
    </div>
  );
}
