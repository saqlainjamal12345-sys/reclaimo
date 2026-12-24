import React, { useEffect, useState } from 'react';
import { X, ShieldCheck, Download, QrCode, CheckCircle2 } from 'lucide-react';
import ReclaimoLogo from './ReclaimoLogo';
import { downloadCertificatePDF } from '../utils/exports';

export default function CertificatePreviewModal({ certificate, onClose }) {
  const [downloading, setDownloading] = useState(false);

  useEffect(() => {
    if (!certificate) return;
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [certificate, onClose]);

  if (!certificate) return null;

  const handleDownload = async () => {
    setDownloading(true);
    try {
      await downloadCertificatePDF(certificate);
    } finally {
      setDownloading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="relative max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-2xl border border-[#2A5C44] bg-[#0D1E16] p-5 text-[#F3F7F4] shadow-industrial sm:p-8">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close certificate preview"
          className="absolute right-4 top-4 rounded-xl border border-[#25523C] bg-[#07110D] p-2 text-[#C2D1C8] hover:border-[#FDCB04] hover:text-[#FDCB04]"
        >
          <X className="h-4 w-4" />
        </button>

        {/* Styled Certificate Sheet — Dark Forest + Golden Border */}
        <div className="mt-2 rounded-2xl border-2 border-[#FDCB04]/70 bg-[#07110D] p-1">
          <div className="rounded-xl border border-[#3A9D23]/60 bg-[#0B1912] p-5 sm:p-7">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#234C38] pb-4">
              <ReclaimoLogo compact />
              <div className="inline-flex items-center gap-1.5 rounded-full border border-[#FDCB04]/40 bg-[#142D21] px-3.5 py-1.5 text-xs font-bold text-[#FDCB04]">
                <ShieldCheck className="h-4 w-4 text-[#5BB42D]" />
                <span>FSSAI RUCO VERIFIED</span>
              </div>
            </div>

            <div className="mt-5">
              <p className="text-xs font-bold uppercase tracking-widest text-[#5BB42D]">
                {certificate.type}
              </p>
              <h3 className="mt-1 font-display text-2xl font-extrabold text-[#F3F7F4] sm:text-3xl">
                {certificate.restaurantName}
              </h3>
              <p className="mt-1 text-xs font-medium text-[#8FA899]">
                Kitchen ID: <span className="font-mono font-bold text-[#FDCB04]">{certificate.kitchenId}</span> •{' '}
                {certificate.location}
              </p>
              <p className="mt-3 text-sm leading-relaxed text-[#C2D1C8]">
                This certifies that <span className="font-semibold text-white">{certificate.restaurantName}</span>{' '}
                responsibly handed over{' '}
                <span className="font-bold text-[#FDCB04]">{certificate.litersDiverted} Litres</span> of
                Used Cooking Oil during <span className="font-semibold text-white">{certificate.period}</span>{' '}
                exclusively to Reclaimo Sustainable Energy Pvt. Ltd. for clean IS 15607 Biodiesel refining.
              </p>
            </div>

            <div className="mt-5 grid gap-3 sm:grid-cols-3">
              <div className="rounded-xl border border-[#234C38] bg-[#07110D] p-3.5">
                <p className="text-[11px] font-bold uppercase text-[#8FA899]">UCO Diverted</p>
                <p className="mt-1 font-display text-lg font-extrabold text-[#F3F7F4]">
                  {certificate.litersDiverted} Litres
                </p>
              </div>
              <div className="rounded-xl border border-[#3A9D23]/50 bg-[#102B1C] p-3.5">
                <p className="text-[11px] font-bold uppercase text-[#AED6B6]">CO₂e Saved</p>
                <p className="mt-1 font-display text-lg font-extrabold text-[#78D04B]">
                  {certificate.co2SavedKg} kg CO₂e
                </p>
              </div>
              <div className="rounded-xl border border-[#FDCB04]/40 bg-[#1F1A07] p-3.5">
                <p className="text-[11px] font-bold uppercase text-[#FDE68A]">Certificate ID</p>
                <p className="mt-1 font-mono text-xs font-extrabold text-[#FDCB04]">
                  {certificate.id}
                </p>
              </div>
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-[#234C38] pt-4 text-xs text-[#A4BCAE]">
              <div>
                <p className="font-bold text-[#F3F7F4]">Issued on: {certificate.issueDate}</p>
                <p className="text-[11px] text-[#8FA899]">
                  Authorized Signatory • Reclaimo Sustainable Energy Pvt. Ltd.
                </p>
              </div>
              <div className="flex items-center gap-2 rounded-xl border border-[#3A9D23]/50 bg-[#102B1C] px-3 py-2 font-bold text-[#AED6B6]">
                <QrCode className="h-4 w-4 text-[#5BB42D]" />
                <span>QR Tamper-Proof Record</span>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-[#78D04B]">
            <CheckCircle2 className="h-4 w-4" />
            <span>Valid for FSSAI, Municipal &amp; PCB Inspections Pan-India</span>
          </div>

          <button
            type="button"
            disabled={downloading}
            onClick={handleDownload}
            className="inline-flex items-center gap-2 rounded-xl bg-[#FDCB04] px-5 py-2.5 text-sm font-bold text-[#07110D] shadow-sm transition hover:bg-[#E5B600] disabled:opacity-60"
          >
            <Download className="h-4 w-4" />
            <span>{downloading ? 'Generating PDF...' : 'Download Certificate PDF'}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
