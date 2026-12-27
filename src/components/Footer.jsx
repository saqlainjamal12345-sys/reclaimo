import React, { useState } from 'react';
import {
  FileCheck2,
  MapPin,
  Phone,
  Mail,
  MessageCircle,
  ShieldCheck,
  X,
} from 'lucide-react';
import ReclaimoLogo from './ReclaimoLogo';
import { Link } from '../context/RouterContext';
import { useReclaimo } from '../context/ReclaimoContext';
import { siteConfig } from '../data/siteConfig';
import { buildOfficialWhatsAppUrl, DEFAULT_PHONE_TEL } from '../utils/whatsapp';

export default function Footer() {
  const { brand, contact, requiredDocuments } = siteConfig;
  const { siteSettings } = useReclaimo();
  const [selectedDoc, setSelectedDoc] = useState(null);
  const livePhoneDisplay = siteSettings.phoneDisplay || contact.phoneDisplay;
  const livePhoneHref = `tel:${siteSettings.phoneTel || DEFAULT_PHONE_TEL}`;
  const liveEmail = siteSettings.email || contact.email;
  const liveAddress = siteSettings.officeAddress || contact.officeAddress;
  const liveWaHref = buildOfficialWhatsAppUrl(
    siteSettings.whatsappNumber,
    'Namaste Reclaimo Sustainable Energy Dispatch Desk! We would like to connect regarding UCO collection or compliance.'
  );

  return (
    <footer className="no-print border-t-4 border-[#FDCB04] bg-[#060E0A] pb-16 text-[#B7C9BF] sm:pb-0">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-12">
          {/* Brand Column */}
          <div className="lg:col-span-4">
            <ReclaimoLogo />
            <p className="mt-4 text-sm leading-relaxed text-[#B7C9BF]">
              {brand.shortDescription}
            </p>
            <div className="mt-4 inline-flex items-center gap-2 rounded-xl border border-[#3A9D23]/60 bg-[#0E2419] px-3.5 py-2 text-xs font-semibold text-[#FDCB04]">
              <ShieldCheck className="h-4 w-4 text-[#5BB42D]" />
              <span>RUCO ID: {brand.complianceId}</span>
            </div>

            <div className="mt-5 flex flex-wrap gap-2">
              {siteConfig.seoKeywords.slice(0, 4).map((kw) => (
                <span
                  key={kw}
                  className="rounded-lg border border-[#234C38] bg-[#0D1C15] px-2.5 py-1 text-[11px] text-[#C8D8CE]"
                >
                  {kw}
                </span>
              ))}
            </div>
          </div>

          {/* Quick Navigation */}
          <div className="lg:col-span-2">
            <h3 className="font-display text-sm font-bold uppercase tracking-wider text-[#FDCB04]">
              Explore
            </h3>
            <ul className="mt-4 space-y-2 text-sm">
              {[
                ['Home', '/'],
                ['About Us', '/about'],
                ['Founders & Team', '/founders'],
                ['Services (All 6)', '/services'],
                ['How It Works', '/how-it-works'],
                ['Partner Restaurants', '/partners'],
                ['UCO Aggregators', '/aggregators'],
                ['Careers', '/careers'],
                ['Gallery', '/gallery'],
                ['Blog & Guides', '/blog'],
              ].map(([label, path]) => (
                <li key={path}>
                  <Link to={path} className="hover:text-[#FDCB04]">
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Portals & Compliance */}
          <div className="lg:col-span-3">
            <h3 className="font-display text-sm font-bold uppercase tracking-wider text-[#FDCB04]">
              Portals &amp; Trust
            </h3>
            <ul className="mt-4 space-y-2 text-sm">
              {[
                ['Schedule UCO Pickup', '/pickup'],
                ['Certificates & Compliance', '/certificates'],
                ['Verify Certificate ID', '/verify'],
                ['Kitchen Partner Dashboard', '/dashboard'],
                ['Admin Command Panel', '/admin'],
                ['Contact Pan-India Desk', '/contact'],
              ].map(([label, path]) => (
                <li key={path}>
                  <Link to={path} className="hover:text-[#FDCB04]">
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact Column */}
          <div className="lg:col-span-3">
            <h3 className="font-display text-sm font-bold uppercase tracking-wider text-[#FDCB04]">
              Pan-India Dispatch Hub
            </h3>
            <ul className="mt-4 space-y-3 text-sm">
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#5BB42D]" />
                <span className="text-xs leading-relaxed text-[#C2D1C8]">
                  {liveAddress}
                </span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 shrink-0 text-[#FDCB04]" />
                <a href={livePhoneHref} className="font-semibold text-white hover:text-[#FDCB04]">
                  {livePhoneDisplay}
                </a>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 shrink-0 text-[#5BB42D]" />
                <a href={`mailto:${liveEmail}`} className="hover:text-[#FDCB04]">
                  {liveEmail}
                </a>
              </li>
              <li>
                <a
                  href={liveWaHref}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 rounded-xl bg-[#3A9D23] px-4 py-2 text-xs font-bold text-white transition hover:bg-[#2E7E1B]"
                >
                  <MessageCircle className="h-4 w-4" />
                  <span>WhatsApp Dispatch Desk</span>
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* Statutory Documents Strip */}
        <div className="mt-12 rounded-2xl border border-[#25523C] bg-[#0D1E16] p-5 sm:p-6">
          <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
            <div className="flex items-center gap-2">
              <FileCheck2 className="h-4 w-4 text-[#FDCB04]" />
              <h4 className="font-display text-sm font-bold uppercase tracking-wider text-white">
                Statutory Registrations &amp; Legal Documents
              </h4>
            </div>
            <span className="text-xs text-[#8FA899]">
              Click any document to inspect registration number &amp; validity
            </span>
          </div>

          <div className="mt-4 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-7">
            {requiredDocuments.map((doc) => (
              <button
                key={doc.id}
                type="button"
                onClick={() => setSelectedDoc(doc)}
                className="flex flex-col items-start rounded-xl border border-[#234C38] bg-[#07110D] p-3 text-left transition hover:border-[#FDCB04]"
              >
                <span className="text-xs font-bold text-[#F3F7F4]">{doc.title}</span>
                <span className="mt-1 truncate w-full font-mono text-[10px] text-[#FDCB04]">
                  {doc.regNo}
                </span>
                <span className="mt-1.5 text-[10px] font-semibold text-[#5BB42D]">
                  View Document →
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* Bottom Copyright Bar */}
        <div className="mt-8 flex flex-col items-center justify-between gap-4 border-t border-[#1E402F] pt-6 text-xs text-[#8FA899] sm:flex-row">
          <p>
            © {new Date().getFullYear()} {brand.legalName} All rights reserved.
          </p>
          <div className="flex flex-wrap items-center gap-4">
            <span>Pan-India UCO Collection • Sustainable Energy • Clean Biodiesel</span>
          </div>
        </div>
      </div>

      {/* Document Inspector Modal — Logo-Matched Dark Forest */}
      {selectedDoc && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          onClick={(e) => {
            if (e.target === e.currentTarget) setSelectedDoc(null);
          }}
        >
          <div className="relative max-h-[88vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-[#2A5C44] bg-[#0D1E16] p-6 text-[#F3F7F4] shadow-industrial sm:p-8">
            <button
              type="button"
              onClick={() => setSelectedDoc(null)}
              aria-label="Close document"
              className="absolute right-4 top-4 rounded-xl border border-[#25523C] bg-[#07110D] p-2 text-[#C2D1C8] hover:border-[#FDCB04] hover:text-[#FDCB04]"
            >
              <X className="h-4 w-4" />
            </button>

            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#3A9D23]/60 bg-[#102B1C] px-3 py-1 text-xs font-bold text-[#78D04B]">
              <ShieldCheck className="h-3.5 w-3.5" />
              <span>Verified Compliance Record</span>
            </span>

            <h3 className="mt-3 font-display text-2xl font-extrabold text-[#F3F7F4]">
              {selectedDoc.title}
            </h3>

            <div className="mt-4 grid gap-3 rounded-xl border border-[#234C38] bg-[#07110D] p-4 sm:grid-cols-2">
              <div>
                <p className="text-[11px] font-bold uppercase text-[#8FA899]">
                  Registration / Reference ID
                </p>
                <p className="mt-0.5 font-mono text-sm font-bold text-[#FDCB04]">
                  {selectedDoc.regNo}
                </p>
              </div>
              <div>
                <p className="text-[11px] font-bold uppercase text-[#8FA899]">Status &amp; Validity</p>
                <p className="mt-0.5 text-sm font-bold text-[#5BB42D]">{selectedDoc.validTill}</p>
              </div>
              <div className="sm:col-span-2">
                <p className="text-[11px] font-bold uppercase text-[#8FA899]">Issuing Authority</p>
                <p className="mt-0.5 text-sm font-medium text-[#D6E2DB]">
                  {selectedDoc.authority}
                </p>
              </div>
            </div>

            <p className="mt-4 text-sm leading-relaxed text-[#C2D1C8]">{selectedDoc.summary}</p>

            {selectedDoc.fullText && (
              <div className="mt-4 space-y-2.5 border-t border-[#234C38] pt-4 text-xs leading-relaxed text-[#A4BCAE]">
                {selectedDoc.fullText.map((para) => (
                  <p key={para}>{para}</p>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </footer>
  );
}
