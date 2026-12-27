import React, { useState, useRef, useEffect } from 'react';
import {
  Phone,
  CalendarCheck,
  Menu,
  X,
  ChevronDown,
  ShieldCheck,
  LayoutDashboard,
  UserCog,
  MessageCircle,
} from 'lucide-react';
import ReclaimoLogo from './ReclaimoLogo';
import { Link, useRouter } from '../context/RouterContext';
import { useReclaimo } from '../context/ReclaimoContext';
import {
  buildOfficialWhatsAppUrl,
  DEFAULT_PHONE_DISPLAY,
  DEFAULT_PHONE_TEL,
} from '../utils/whatsapp';

export default function Navbar() {
  const { currentPath, navigate } = useRouter();
  const { authUser, siteSettings } = useReclaimo();
  const phoneTelHref = `tel:${siteSettings.phoneTel || DEFAULT_PHONE_TEL}`;
  const phoneDisplay = siteSettings.phoneDisplay || DEFAULT_PHONE_DISPLAY;
  const waHref = buildOfficialWhatsAppUrl(
    siteSettings.whatsappNumber,
    'Namaste Reclaimo Sustainable Energy Team! Please help us schedule a Used Cooking Oil (UCO) pickup.'
  );
  const [mobileOpen, setMobileOpen] = useState(false);
  const [openDropdown, setOpenDropdown] = useState(null);
  const navRef = useRef(null);

  useEffect(() => {
    const onDocClick = (e) => {
      if (navRef.current && !navRef.current.contains(e.target)) {
        setOpenDropdown(null);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
    setOpenDropdown(null);
  }, [currentPath]);

  const navLinkClass = (path) =>
    `whitespace-nowrap text-sm font-semibold transition-colors ${
      currentPath === path
        ? 'text-[#FDCB04]'
        : 'text-[#D6E2DB] hover:text-[#FDCB04]'
    }`;

  return (
    <>
      {/* Top Industrial Utility Strip */}
      <div className="no-print border-b border-[#1E402F] bg-[#050C09] text-xs text-[#A4BCAE]">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 px-4 py-2 sm:px-6 lg:px-8">
          <div className="flex items-center gap-2">
            <span className="inline-flex h-2 w-2 rounded-full bg-[#5BB42D]" />
            <span className="font-medium text-[#EAF2ED]">
              Pan-India FSSAI RUCO Authorized UCO Aggregator
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <Link
              to="/verify"
              className="inline-flex items-center gap-1 font-semibold text-[#FDCB04] hover:underline"
            >
              <ShieldCheck className="h-3.5 w-3.5" />
              <span>Verify Certificate</span>
            </Link>
            <span className="hidden text-[#25523C] sm:inline">|</span>
            <Link
              to="/dashboard"
              className="inline-flex items-center gap-1 font-medium text-[#D6E2DB] hover:text-[#FDCB04]"
            >
              <LayoutDashboard className="h-3.5 w-3.5 text-[#5BB42D]" />
              <span>
                {authUser?.role === 'kitchen' ? authUser.name : 'Kitchen Sign Up / Login'}
              </span>
            </Link>
            <span className="hidden text-[#25523C] sm:inline">|</span>
            <Link
              to="/admin"
              className="inline-flex items-center gap-1 font-medium text-[#D6E2DB] hover:text-[#FDCB04]"
            >
              <UserCog className="h-3.5 w-3.5 text-[#FDCB04]" />
              <span>Admin Panel</span>
            </Link>
          </div>
        </div>
      </div>

      {/* Main Sticky Header — Deep Forest Logo-Matched Dark Surface */}
      <header
        ref={navRef}
        className="no-print sticky top-0 z-40 border-b border-[#25523C] bg-[#0A1811]/95 backdrop-blur-md shadow-soft"
      >
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
          <Link to="/" aria-label="Reclaimo Sustainable Energy Home" className="shrink-0">
            <ReclaimoLogo />
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden items-center gap-5 xl:gap-6 lg:flex" aria-label="Main Navigation">
            <Link to="/" className={navLinkClass('/')}>
              Home
            </Link>
            <Link to="/about" className={navLinkClass('/about')}>
              About
            </Link>

            {/* Operations Dropdown */}
            <div className="relative shrink-0">
              <button
                type="button"
                onClick={() =>
                  setOpenDropdown((prev) => (prev === 'services' ? null : 'services'))
                }
                className={`inline-flex items-center gap-1 whitespace-nowrap text-sm font-semibold transition-colors ${
                  ['/services', '/how-it-works'].includes(currentPath)
                    ? 'text-[#FDCB04]'
                    : 'text-[#D6E2DB] hover:text-[#FDCB04]'
                }`}
              >
                <span>Services</span>
                <ChevronDown className="h-4 w-4" />
              </button>
              {openDropdown === 'services' && (
                <div className="absolute left-0 mt-3 w-64 rounded-xl border border-[#25523C] bg-[#0E2018] p-2 shadow-industrial">
                  <Link
                    to="/services"
                    className="block rounded-lg px-3.5 py-2.5 text-sm font-semibold text-[#F3F7F4] hover:bg-[#163325] hover:text-[#FDCB04]"
                  >
                    All 6 Services &amp; States
                    <span className="block text-xs font-normal text-[#94B0A0]">
                      Pan-India UCO pickup &amp; biodiesel
                    </span>
                  </Link>
                  <Link
                    to="/how-it-works"
                    className="block rounded-lg px-3.5 py-2.5 text-sm font-semibold text-[#F3F7F4] hover:bg-[#163325] hover:text-[#FDCB04]"
                  >
                    How It Works (6 Steps)
                    <span className="block text-xs font-normal text-[#94B0A0]">
                      Storage, testing, B100 &amp; certificates
                    </span>
                  </Link>
                </div>
              )}
            </div>

            {/* Compliance Dropdown */}
            <div className="relative shrink-0">
              <button
                type="button"
                onClick={() =>
                  setOpenDropdown((prev) => (prev === 'compliance' ? null : 'compliance'))
                }
                className={`inline-flex items-center gap-1 whitespace-nowrap text-sm font-semibold transition-colors ${
                  ['/certificates', '/verify'].includes(currentPath)
                    ? 'text-[#FDCB04]'
                    : 'text-[#D6E2DB] hover:text-[#FDCB04]'
                }`}
              >
                <span>Compliance</span>
                <ChevronDown className="h-4 w-4" />
              </button>
              {openDropdown === 'compliance' && (
                <div className="absolute left-0 mt-3 w-64 rounded-xl border border-[#25523C] bg-[#0E2018] p-2 shadow-industrial">
                  <Link
                    to="/certificates"
                    className="block rounded-lg px-3.5 py-2.5 text-sm font-semibold text-[#F3F7F4] hover:bg-[#163325] hover:text-[#FDCB04]"
                  >
                    Certificates &amp; Compliance
                    <span className="block text-xs font-normal text-[#94B0A0]">
                      FSSAI RUCO &amp; 5 official certificates
                    </span>
                  </Link>
                  <Link
                    to="/verify"
                    className="block rounded-lg px-3.5 py-2.5 text-sm font-semibold text-[#F3F7F4] hover:bg-[#163325] hover:text-[#FDCB04]"
                  >
                    Verify Certificate ID
                    <span className="block text-xs font-normal text-[#94B0A0]">
                      Check authenticity &amp; download PDF
                    </span>
                  </Link>
                </div>
              )}
            </div>

            {/* Explore Dropdown */}
            <div className="relative shrink-0">
              <button
                type="button"
                onClick={() =>
                  setOpenDropdown((prev) => (prev === 'community' ? null : 'community'))
                }
                className={`inline-flex items-center gap-1 whitespace-nowrap text-sm font-semibold transition-colors ${
                  ['/partners', '/aggregators', '/founders', '/gallery', '/blog', '/careers'].includes(currentPath)
                    ? 'text-[#FDCB04]'
                    : 'text-[#D6E2DB] hover:text-[#FDCB04]'
                }`}
              >
                <span>Explore</span>
                <ChevronDown className="h-4 w-4" />
              </button>
              {openDropdown === 'community' && (
                <div className="absolute left-0 mt-3 w-64 rounded-xl border border-[#25523C] bg-[#0E2018] p-2 shadow-industrial">
                  <Link
                    to="/founders"
                    className="block rounded-lg px-3.5 py-2.5 text-sm font-semibold text-[#F3F7F4] hover:bg-[#163325] hover:text-[#FDCB04]"
                  >
                    Founders &amp; Leadership
                  </Link>
                  <Link
                    to="/partners"
                    className="block rounded-lg px-3.5 py-2.5 text-sm font-semibold text-[#F3F7F4] hover:bg-[#163325] hover:text-[#FDCB04]"
                  >
                    Partner Restaurants
                  </Link>
                  <Link
                    to="/aggregators"
                    className="block rounded-lg px-3.5 py-2.5 text-sm font-semibold text-[#F3F7F4] hover:bg-[#163325] hover:text-[#FDCB04]"
                  >
                    UCO Aggregators
                  </Link>
                  <Link
                    to="/careers"
                    className="block rounded-lg px-3.5 py-2.5 text-sm font-semibold text-[#F3F7F4] hover:bg-[#163325] hover:text-[#FDCB04]"
                  >
                    Careers (Hiring Pan-India)
                  </Link>
                  <Link
                    to="/gallery"
                    className="block rounded-lg px-3.5 py-2.5 text-sm font-semibold text-[#F3F7F4] hover:bg-[#163325] hover:text-[#FDCB04]"
                  >
                    Photo Gallery
                  </Link>
                  <Link
                    to="/blog"
                    className="block rounded-lg px-3.5 py-2.5 text-sm font-semibold text-[#F3F7F4] hover:bg-[#163325] hover:text-[#FDCB04]"
                  >
                    Blog &amp; Guides
                  </Link>
                </div>
              )}
            </div>

            <Link to="/careers" className={navLinkClass('/careers')}>
              Careers
            </Link>

            <Link to="/contact" className={navLinkClass('/contact')}>
              Contact
            </Link>
          </nav>

          {/* Desktop Action Buttons — Symmetrical, Readable & Well-Organized */}
          <div className="hidden shrink-0 items-center gap-3 md:flex">
            <a
              href={phoneTelHref}
              title={`Call ${phoneDisplay} on Phone Dialer`}
              className="inline-flex h-10 shrink-0 items-center gap-2 whitespace-nowrap rounded-xl border border-[#3A9D23]/70 bg-[#102B1C] px-4 text-sm font-bold tracking-wide text-white shadow-sm transition hover:border-[#FDCB04] hover:text-[#FDCB04] tabular-nums"
            >
              <Phone className="h-4 w-4 shrink-0 text-[#5BB42D]" />
              <span>{phoneDisplay}</span>
            </a>

            <button
              type="button"
              onClick={() => navigate('/pickup')}
              className="inline-flex h-10 shrink-0 items-center gap-2 whitespace-nowrap rounded-xl bg-[#FDCB04] px-4 text-sm font-extrabold text-[#07110D] shadow-sm transition hover:bg-[#E5B600] focus:outline-none focus:ring-2 focus:ring-[#5BB42D]"
            >
              <CalendarCheck className="h-4 w-4 shrink-0" />
              <span>Schedule Pickup</span>
            </button>
          </div>

          {/* Mobile Menu Toggle */}
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex items-center justify-center rounded-xl border border-[#25523C] bg-[#10241B] p-2.5 text-[#F3F7F4] lg:hidden"
            aria-expanded={mobileOpen}
            aria-label="Toggle Menu"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>

        {/* Mobile Drawer */}
        {mobileOpen && (
          <div className="max-h-[82vh] overflow-y-auto border-t border-[#25523C] bg-[#0B1912] px-4 pb-6 pt-4 lg:hidden">
            <div className="space-y-4">
              <div>
                <p className="px-2 text-[11px] font-bold uppercase tracking-wider text-[#8AA696]">
                  Core Pages
                </p>
                <div className="mt-1.5 grid grid-cols-2 gap-1.5">
                  {[
                    ['Home', '/'],
                    ['About Us', '/about'],
                    ['Founders & Team', '/founders'],
                    ['Services', '/services'],
                    ['How It Works', '/how-it-works'],
                    ['Certificates', '/certificates'],
                    ['Partner List', '/partners'],
                    ['Aggregators', '/aggregators'],
                    ['Careers', '/careers'],
                    ['Gallery', '/gallery'],
                    ['Blog & Guides', '/blog'],
                    ['Contact Us', '/contact'],
                    ['Verify ID', '/verify'],
                  ].map(([label, path]) => (
                    <Link
                      key={path}
                      to={path}
                      className={`rounded-xl border px-3 py-2.5 text-sm font-semibold ${
                        currentPath === path
                          ? 'border-[#FDCB04]/60 bg-[#142D21] text-[#FDCB04]'
                          : 'border-[#1E402F] bg-[#0E2018] text-[#E4EEE8]'
                      }`}
                    >
                      {label}
                    </Link>
                  ))}
                </div>
              </div>

              <div>
                <p className="px-2 text-[11px] font-bold uppercase tracking-wider text-[#8AA696]">
                  Portals &amp; Instant Actions
                </p>
                <div className="mt-2 grid grid-cols-1 gap-2">
                  <Link
                    to="/pickup"
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#FDCB04] px-4 py-3 text-sm font-bold text-[#07110D]"
                  >
                    <CalendarCheck className="h-4 w-4" />
                    <span>Schedule UCO Pickup</span>
                  </Link>
                  <div className="grid grid-cols-2 gap-2">
                    <Link
                      to="/dashboard"
                      className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#3A9D23] px-3 py-2.5 text-sm font-bold text-white"
                    >
                      <LayoutDashboard className="h-4 w-4" />
                      <span>Kitchen Portal</span>
                    </Link>
                    <Link
                      to="/admin"
                      className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#25523C] bg-[#07110D] px-3 py-2.5 text-sm font-bold text-[#FDCB04]"
                    >
                      <UserCog className="h-4 w-4" />
                      <span>Admin Panel</span>
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </header>

      {/* Mobile Sticky Quick Action Bar */}
      <div className="no-print fixed bottom-0 left-0 right-0 z-30 grid grid-cols-3 gap-1 border-t border-[#25523C] bg-[#060E0A]/95 p-1.5 backdrop-blur-md sm:hidden">
        <a
          href={phoneTelHref}
          className="inline-flex flex-col items-center justify-center rounded-lg py-1.5 text-[11px] font-semibold text-white"
        >
          <Phone className="mb-0.5 h-4 w-4 text-[#FDCB04]" />
          <span>Call Now</span>
        </a>
        <a
          href={waHref}
          target="_blank"
          rel="noreferrer"
          className="inline-flex flex-col items-center justify-center rounded-lg py-1.5 text-[11px] font-semibold text-white"
        >
          <MessageCircle className="mb-0.5 h-4 w-4 text-[#5BB42D]" />
          <span>WhatsApp</span>
        </a>
        <button
          type="button"
          onClick={() => navigate('/pickup')}
          className="inline-flex flex-col items-center justify-center rounded-lg bg-[#FDCB04] py-1.5 text-[11px] font-bold text-[#07110D]"
        >
          <CalendarCheck className="mb-0.5 h-4 w-4" />
          <span>Schedule</span>
        </button>
      </div>
    </>
  );
}
