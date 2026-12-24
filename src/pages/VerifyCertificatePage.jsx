import React, { useState } from 'react';
import {
  ShieldCheck,
  Search,
  CheckCircle2,
  XCircle,
  Download,
  QrCode,
  Award,
} from 'lucide-react';
import { useReclaimo } from '../context/ReclaimoContext';
import { downloadCertificatePDF } from '../utils/exports';
import ReclaimoLogo from '../components/ReclaimoLogo';
import FinalCTASection from '../components/FinalCTASection';

export default function VerifyCertificatePage() {
  const { publicData } = useReclaimo();
  const certificates = publicData.certificates || [];
  const [certInput, setCertInput] = useState('RCL-UCO-2026-0101');
  const [checkedId, setCheckedId] = useState('RCL-UCO-2026-0101');

  const matchedCert = certificates.find(
    (c) => c.id.toLowerCase() === checkedId.trim().toLowerCase()
  );

  const handleSearch = (e) => {
    e.preventDefault();
    setCheckedId(certInput.trim());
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
        <div className="relative mx-auto max-w-4xl px-4 text-center sm:px-6 lg:px-8">
          <span className="inline-flex items-center gap-2 rounded-full border border-[#FDCB04]/50 bg-[#10291D] px-3.5 py-1 text-xs font-bold uppercase tracking-widest text-[#FDCB04]">
            <ShieldCheck className="h-4 w-4 text-[#5BB42D]" />
            <span>Public FSSAI RUCO Verification Registry</span>
          </span>
          <h1 className="mt-4 font-display text-3xl font-extrabold sm:text-5xl">
            Verify Reclaimo Certificate
          </h1>
          <p className="mt-3 text-base text-[#C2D1C8]">
            Food Safety Officers, restaurant guests, and procurement teams across India can instantly validate authenticity and download the official Certificate PDF.
          </p>

          <form onSubmit={handleSearch} className="mx-auto mt-8 flex max-w-xl flex-col gap-3 sm:flex-row">
            <div className="relative flex-1">
              <Search className="absolute left-4 top-3.5 h-5 w-5 text-[#8FA899]" />
              <input
                type="text"
                placeholder="Enter Certificate ID (e.g. RCL-UCO-2026-0101)"
                value={certInput}
                onChange={(e) => setCertInput(e.target.value)}
                className="w-full rounded-xl border border-[#2A5C44] bg-[#07110D] py-3.5 pl-12 pr-4 font-mono text-sm font-bold text-[#F3F7F4] outline-none focus:border-[#FDCB04]"
              />
            </div>
            <button
              type="submit"
              className="rounded-xl bg-[#FDCB04] px-6 py-3.5 text-sm font-extrabold text-[#07110D] transition hover:bg-[#E5B600]"
            >
              Verify Authenticity
            </button>
          </form>

          <div className="mt-4 flex flex-wrap items-center justify-center gap-2 text-xs">
            <span className="text-[#8FA899]">Live Registry IDs:</span>
            {certificates.slice(0, 5).map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => {
                  setCertInput(c.id);
                  setCheckedId(c.id);
                }}
                className={`rounded-lg border px-2.5 py-1 font-mono transition ${
                  checkedId === c.id
                    ? 'border-[#FDCB04] bg-[#FDCB04]/15 text-[#FDCB04]'
                    : 'border-[#25523C] bg-[#0E2018] text-[#C2D1C8] hover:border-[#FDCB04]'
                }`}
              >
                {c.id}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Verification Output */}
      <section className="border-b border-[#25523C] bg-[#07110D] py-14 sm:py-20">
        <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
          {matchedCert ? (
            <div className="rounded-2xl border-2 border-[#3A9D23] bg-[#0E2018] p-6 shadow-industrial sm:p-8">
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#234C38] pb-5">
                <div className="flex items-center gap-3">
                  <div className="flex h-12 w-12 items-center justify-center rounded-full border border-[#3A9D23]/60 bg-[#102B1C] text-[#5BB42D]">
                    <CheckCircle2 className="h-7 w-7" />
                  </div>
                  <div>
                    <span className="text-xs font-extrabold uppercase tracking-wider text-[#5BB42D]">
                      Authentic &amp; Valid Record
                    </span>
                    <h2 className="font-display text-xl font-extrabold text-[#F3F7F4]">
                      {matchedCert.type}
                    </h2>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => downloadCertificatePDF(matchedCert)}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#FDCB04] px-4 py-2.5 text-xs font-extrabold text-[#07110D] shadow-sm hover:bg-[#E5B600]"
                >
                  <Download className="h-4 w-4" />
                  <span>Download Certificate PDF</span>
                </button>
              </div>

              <div className="mt-6 rounded-xl border border-[#25523C] bg-[#07110D] p-5 sm:p-6">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <ReclaimoLogo compact />
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-[#FDCB04]/40 bg-[#1F1A07] px-3 py-1 font-mono text-xs font-bold text-[#FDCB04]">
                    {matchedCert.id}
                  </span>
                </div>

                <div className="mt-5 grid gap-4 sm:grid-cols-2">
                  <div>
                    <p className="text-[11px] font-bold uppercase text-[#8FA899]">
                      Partner Restaurant
                    </p>
                    <p className="font-display text-lg font-extrabold text-[#F3F7F4]">
                      {matchedCert.restaurantName}
                    </p>
                    <p className="text-xs text-[#C2D1C8]">{matchedCert.location}</p>
                  </div>
                  <div>
                    <p className="text-[11px] font-bold uppercase text-[#8FA899]">
                      Kitchen ID &amp; Period
                    </p>
                    <p className="font-mono text-sm font-bold text-[#FDCB04]">
                      {matchedCert.kitchenId}
                    </p>
                    <p className="text-xs text-[#C2D1C8]">
                      Period: {matchedCert.period} • Issued: {matchedCert.issueDate}
                    </p>
                  </div>
                </div>

                <div className="mt-5 grid gap-3 sm:grid-cols-3">
                  <div className="rounded-xl border border-[#25523C] bg-[#0E2018] p-3.5">
                    <p className="text-[11px] font-bold uppercase text-[#8FA899]">UCO Collected</p>
                    <p className="mt-1 font-display text-lg font-extrabold text-[#F3F7F4]">
                      {matchedCert.litersDiverted} Litres
                    </p>
                  </div>
                  <div className="rounded-xl border border-[#3A9D23]/60 bg-[#102B1C] p-3.5">
                    <p className="text-[11px] font-bold uppercase text-[#AED6B6]">CO₂e Avoided</p>
                    <p className="mt-1 font-display text-lg font-extrabold text-[#78D04B]">
                      {matchedCert.co2SavedKg} kg CO₂e
                    </p>
                  </div>
                  <div className="rounded-xl border border-[#25523C] bg-[#0E2018] p-3.5">
                    <p className="text-[11px] font-bold uppercase text-[#8FA899]">Status</p>
                    <p className="mt-1 inline-flex items-center gap-1 font-display text-sm font-extrabold text-[#FDCB04]">
                      <Award className="h-4 w-4" />
                      <span>{matchedCert.status}</span>
                    </p>
                  </div>
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-[#234C38] pt-3 text-xs text-[#94B0A0]">
                  <span>100% routed to authorized IS 15607 Biodiesel refinery</span>
                  <span className="inline-flex items-center gap-1 font-bold text-[#F3F7F4]">
                    <QrCode className="h-4 w-4 text-[#5BB42D]" />
                    Digitally Signed
                  </span>
                </div>
              </div>
            </div>
          ) : (
            <div className="rounded-2xl border-2 border-red-500/70 bg-[#1C0D0D] p-8 text-center shadow-soft">
              <XCircle className="mx-auto h-12 w-12 text-red-400" />
              <h2 className="mt-3 font-display text-xl font-extrabold text-white">
                Certificate Not Found
              </h2>
              <p className="mt-2 text-sm text-red-200">
                No matching record found for ID{' '}
                <strong className="font-mono text-[#FDCB04]">{checkedId || '—'}</strong>. Please
                check the Certificate ID or select a valid registry ID above.
              </p>
            </div>
          )}
        </div>
      </section>

      <FinalCTASection />
    </div>
  );
}
