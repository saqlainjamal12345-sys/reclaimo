import React, { useMemo, useState } from 'react';
import {
  LayoutDashboard,
  History,
  CalendarPlus,
  UserCircle2,
  Headphones,
  Bell,
  LogOut,
  Droplets,
  Leaf,
  Award,
  CalendarCheck,
  Download,
  FileSpreadsheet,
  FileText,
  Phone,
  MessageCircle,
  Send,
  Truck,
  CheckCircle2,
  KeyRound,
  Smartphone,
  ShieldCheck,
  Menu,
  X,
  AlertCircle,
} from 'lucide-react';
import ReclaimoLogo from '../components/ReclaimoLogo';
import { useReclaimo } from '../context/ReclaimoContext';
import { downloadCertificatePDF, downloadCSVExcel, downloadHistoryPDF, downloadInvoicePDF } from '../utils/exports';
import CertificatePreviewModal from '../components/CertificatePreviewModal';
import { buildOfficialWhatsAppUrl, DEFAULT_PHONE_TEL } from '../utils/whatsapp';

const sidebarItems = [
  { id: 'overview', label: 'Dashboard (Home)', icon: LayoutDashboard },
  { id: 'history', label: 'Pickup History', icon: History },
  { id: 'schedule', label: 'Schedule Pickup', icon: CalendarPlus },
  { id: 'profile', label: 'Profile Details', icon: UserCircle2 },
  { id: 'support', label: 'Support / Contact Us', icon: Headphones },
];

const trackingSteps = ['Scheduled', 'En Route', 'Testing', 'Completed'];

export default function KitchenDashboardPage() {
  const {
    authUser,
    siteSettings,
    kitchenData,
    loginKitchenPassword,
    sendKitchenOtp,
    verifyKitchenOtp,
    registerKitchen,
    resetKitchenPassword,
    logout,
    updateKitchenProfile,
    scheduleKitchenPickup,
    markKitchenNotificationsRead,
    sendKitchenSupportQuery,
  } = useReclaimo();

  // Auth Screen State (strict credentials)
  const [authMode, setAuthMode] = useState('login'); // 'login' | 'signup' | 'forgot'
  const [useOtp, setUseOtp] = useState(false);
  const [otpSent, setOtpSent] = useState(false);
  const [otpCode, setOtpCode] = useState('');
  const [demoOtpHint, setDemoOtpHint] = useState('');
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [inlineError, setInlineError] = useState('');
  const [submittingAuth, setSubmittingAuth] = useState(false);

  const [signupForm, setSignupForm] = useState({
    name: '',
    ownerName: '',
    contact: '',
    email: '',
    location: '',
    gst: '',
    password: '',
  });

  const [resetIdentifier, setResetIdentifier] = useState('');
  const [resetOtpSent, setResetOtpSent] = useState(false);
  const [resetOtp, setResetOtp] = useState('');
  const [resetNewPass, setResetNewPass] = useState('');

  // Dashboard State
  const [activeTab, setActiveTab] = useState('overview');
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [previewCert, setPreviewCert] = useState(null);

  // Schedule Next Pickup Form State
  const [schedForm, setSchedForm] = useState({
    preferredDate: new Date(Date.now() + 86400000 * 3).toISOString().slice(0, 10),
    quantity: '35',
    remarks: '',
  });

  // Support Form State
  const [supportMsg, setSupportMsg] = useState('');

  const activeKitchen = authUser?.role === 'kitchen' ? kitchenData.kitchen : null;
  const [profileDraft, setProfileDraft] = useState(null);
  const effectiveProfile =
    profileDraft && activeKitchen?.id === profileDraft.id ? profileDraft : activeKitchen;

  const kitchenPickups = kitchenData.pickups || [];
  const kitchenInvoices = kitchenData.invoices || [];
  const kitchenCertificates = kitchenData.certificates || [];
  const kitchenNotifications = kitchenData.notifications || [];
  const unreadCount = kitchenNotifications.filter((n) => !n.read).length;

  const stats = useMemo(() => {
    const completed = kitchenPickups.filter((p) => p.status === 'Completed');
    const totalLiters = completed.reduce((acc, p) => acc + Number(p.quantity || 0), 0);
    const co2SavedKg = Math.round(totalLiters * 2.5);
    const biodieselYieldL = Math.round(totalLiters * 0.92);
    const latestCompleted = [...completed].sort((a, b) =>
      a.pickupDate < b.pickupDate ? 1 : -1
    )[0];
    const nextScheduled = kitchenPickups.find(
      (p) => p.status === 'Scheduled' || p.status === 'En Route' || p.status === 'Pending Approval'
    );
    return {
      totalLiters,
      co2SavedKg,
      biodieselYieldL,
      completedCount: completed.length,
      lastPickup: latestCompleted?.displayDate || '—',
      nextDueDate: nextScheduled?.displayDate || 'Upcoming Slot',
    };
  }, [kitchenPickups]);

  const monthlySeries = useMemo(() => {
    const map = {};
    kitchenPickups
      .filter((p) => p.status === 'Completed')
      .forEach((p) => {
        const d = new Date(p.pickupDate);
        const label = Number.isNaN(d.getTime())
          ? (p.displayDate || '').slice(3)
          : d.toLocaleDateString('en-US', { month: 'short', year: '2-digit' });
        if (!map[label]) map[label] = { label, liters: 0, co2Kg: 0, sortKey: p.pickupDate };
        const qty = Number(p.quantity || 0);
        map[label].liters += qty;
        map[label].co2Kg += Math.round(qty * 2.5);
      });
    const list = Object.values(map).sort((a, b) => (a.sortKey > b.sortKey ? 1 : -1));
    return list.length > 0 ? list : [{ label: 'Current', liters: 0, co2Kg: 0 }];
  }, [kitchenPickups]);

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    setInlineError('');
    setSubmittingAuth(true);
    try {
      if (useOtp) {
        if (!otpSent) {
          const res = await sendKitchenOtp(identifier);
          setOtpSent(true);
          setDemoOtpHint(res.demoOtp || '');
        } else {
          await verifyKitchenOtp(identifier, otpCode);
        }
      } else {
        await loginKitchenPassword(identifier, password);
      }
    } catch (err) {
      setInlineError(err.message);
    } finally {
      setSubmittingAuth(false);
    }
  };

  const handleSignupSubmit = async (e) => {
    e.preventDefault();
    setInlineError('');
    setSubmittingAuth(true);
    try {
      await registerKitchen(signupForm);
    } catch (err) {
      setInlineError(err.message);
    } finally {
      setSubmittingAuth(false);
    }
  };

  const handleForgotSubmit = async (e) => {
    e.preventDefault();
    setInlineError('');
    setSubmittingAuth(true);
    try {
      if (!resetOtpSent) {
        const res = await sendKitchenOtp(resetIdentifier);
        setResetOtpSent(true);
        setDemoOtpHint(res.demoOtp || '');
      } else {
        await resetKitchenPassword(resetIdentifier, resetOtp, resetNewPass);
        setAuthMode('login');
        setResetOtpSent(false);
      }
    } catch (err) {
      setInlineError(err.message);
    } finally {
      setSubmittingAuth(false);
    }
  };

  // RENDER STRICT LOGIN / SIGNUP SCREEN
  if (!activeKitchen) {
    return (
      <section className="min-h-[82vh] bg-[#0B1912] py-12 sm:py-16">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <div className="grid overflow-hidden rounded-2xl border border-[#25523C] bg-[#0E2018] shadow-industrial lg:grid-cols-12">
            {/* Brand Info Side */}
            <div className="flex flex-col justify-between border-b border-[#25523C] bg-[#07110D] p-8 text-white lg:col-span-5 lg:border-b-0 lg:border-r">
              <div>
                <ReclaimoLogo dark />
                <span className="mt-6 inline-block rounded-full border border-[#3A9D23]/40 bg-[#102B1C] px-3 py-1 text-xs font-bold text-[#FDCB04]">
                  Reclaimo Sustainable Energy • Kitchen Portal
                </span>
                <h1 className="mt-3 font-display text-2xl font-extrabold sm:text-3xl">
                  Track every UCO pickup, dispatch status &amp; RUCO certificates
                </h1>
                <p className="mt-3 text-sm leading-relaxed text-[#B8CEC0]">
                  Sign in with your registered Email, Mobile Number, or Kitchen ID and Password—or register a brand-new Pan-India restaurant account directly (saved to Database &amp; Google Sheet).
                </p>
              </div>

              <div className="mt-8 rounded-xl border border-[#FDCB04]/40 bg-[#0B1912] p-4 text-xs">
                <p className="font-bold uppercase tracking-wider text-[#FDCB04]">
                  Sample Demo Account Credentials
                </p>
                <p className="mt-1.5 text-[#C4D6CA]">
                  Kitchen: <strong>XYZ Restaurant (KCHN-00123)</strong>
                </p>
                <p className="mt-0.5 font-mono text-[#EAF2EC]">
                  Email: kitchen@xyzrestaurant.in
                </p>
                <p className="font-mono text-[#EAF2EC]">Password: Kitchen@123</p>
                <button
                  type="button"
                  onClick={() => {
                    setAuthMode('login');
                    setUseOtp(false);
                    setIdentifier('kitchen@xyzrestaurant.in');
                    setPassword('Kitchen@123');
                    setInlineError('');
                  }}
                  className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-xl border border-[#FDCB04] py-2 font-bold text-[#FDCB04] transition hover:bg-[#FDCB04] hover:text-[#07110D]"
                >
                  <ShieldCheck className="h-4 w-4" />
                  <span>Auto-Fill Demo Credentials</span>
                </button>
              </div>
            </div>

            {/* Auth Form Side */}
            <div className="p-6 sm:p-10 lg:col-span-7">
              <div className="flex flex-wrap gap-2 border-b border-[#25523C] pb-4">
                {[
                  ['login', 'Sign In'],
                  ['signup', 'New Kitchen Sign Up'],
                  ['forgot', 'Forgot Password'],
                ].map(([mode, label]) => (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => {
                      setAuthMode(mode);
                      setInlineError('');
                    }}
                    className={`rounded-xl px-4 py-2 text-xs font-bold transition ${
                      authMode === mode
                        ? 'bg-[#FDCB04] text-[#07110D]'
                        : 'border border-[#25523C] bg-[#07110D] text-[#B8CEC0] hover:border-[#FDCB04]/60'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>

              {inlineError && (
                <div className="mt-4 flex items-center gap-2 rounded-xl border border-red-500/40 bg-red-950/60 px-4 py-3 text-xs font-bold text-red-200">
                  <AlertCircle className="h-4 w-4 shrink-0" />
                  <span>{inlineError}</span>
                </div>
              )}

              {authMode === 'login' && (
                <form onSubmit={handleLoginSubmit} className="mt-6 space-y-4">
                  <div className="flex items-center justify-between">
                    <h2 className="font-display text-xl font-bold text-white">
                      Kitchen Sign In
                    </h2>
                    <button
                      type="button"
                      onClick={() => {
                        setUseOtp((p) => !p);
                        setOtpSent(false);
                        setInlineError('');
                      }}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-[#3A9D23]/40 bg-[#102B1C] px-3 py-1.5 text-xs font-bold text-[#6CE64E]"
                    >
                      {useOtp ? (
                        <KeyRound className="h-3.5 w-3.5" />
                      ) : (
                        <Smartphone className="h-3.5 w-3.5" />
                      )}
                      <span>{useOtp ? 'Use Password Instead' : 'OTP Login Option'}</span>
                    </button>
                  </div>

                  <div>
                    <label className="mb-1.5 block text-xs font-bold text-[#D7E6DC]">
                      Email / Mobile Number / Kitchen ID *
                    </label>
                    <input
                      type="text"
                      required
                      value={identifier}
                      onChange={(e) => setIdentifier(e.target.value)}
                      placeholder="kitchen@xyzrestaurant.in or +91 62070 79618"
                      className="w-full rounded-xl border border-[#25523C] bg-[#07110D] px-4 py-3 text-sm text-white placeholder-[#7C9889] outline-none focus:border-[#FDCB04]"
                    />
                  </div>

                  {!useOtp ? (
                    <div>
                      <label className="mb-1.5 block text-xs font-bold text-[#D7E6DC]">
                        Password *
                      </label>
                      <input
                        type="password"
                        required
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="Enter your password"
                        className="w-full rounded-xl border border-[#25523C] bg-[#07110D] px-4 py-3 text-sm text-white placeholder-[#7C9889] outline-none focus:border-[#FDCB04]"
                      />
                    </div>
                  ) : (
                    otpSent && (
                      <div>
                        <label className="mb-1.5 block text-xs font-bold text-[#6CE64E]">
                          Enter 6-Digit OTP {demoOtpHint ? `(Test OTP: ${demoOtpHint})` : ''}
                        </label>
                        <input
                          type="text"
                          required
                          placeholder="6-digit OTP"
                          value={otpCode}
                          onChange={(e) => setOtpCode(e.target.value)}
                          className="w-full rounded-xl border border-[#3A9D23] bg-[#102B1C] px-4 py-3 font-mono text-sm font-bold text-white outline-none"
                        />
                      </div>
                    )
                  )}

                  <button
                    type="submit"
                    disabled={submittingAuth}
                    className="w-full rounded-xl bg-[#3A9D23] py-3.5 text-sm font-bold text-white shadow-sm transition hover:bg-[#2E7E1B] disabled:opacity-60"
                  >
                    {submittingAuth
                      ? 'Verifying...'
                      : useOtp
                      ? otpSent
                        ? 'Verify OTP & Sign In'
                        : 'Send Login OTP'
                      : 'Sign In to Kitchen Dashboard'}
                  </button>
                </form>
              )}

              {authMode === 'signup' && (
                <form onSubmit={handleSignupSubmit} className="mt-6 space-y-4">
                  <h2 className="font-display text-xl font-bold text-white">
                    Create Kitchen Account (Auto-Syncs to Google Sheet)
                  </h2>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <input
                      type="text"
                      required
                      placeholder="Restaurant / Kitchen Name *"
                      value={signupForm.name}
                      onChange={(e) => setSignupForm({ ...signupForm, name: e.target.value })}
                      className="rounded-xl border border-[#25523C] bg-[#07110D] px-3.5 py-2.5 text-sm text-white placeholder-[#7C9889] outline-none focus:border-[#FDCB04]"
                    />
                    <input
                      type="text"
                      required
                      placeholder="Owner Name *"
                      value={signupForm.ownerName}
                      onChange={(e) =>
                        setSignupForm({ ...signupForm, ownerName: e.target.value })
                      }
                      className="rounded-xl border border-[#25523C] bg-[#07110D] px-3.5 py-2.5 text-sm text-white placeholder-[#7C9889] outline-none focus:border-[#FDCB04]"
                    />
                    <input
                      type="tel"
                      required
                      placeholder="Mobile Number *"
                      value={signupForm.contact}
                      onChange={(e) => setSignupForm({ ...signupForm, contact: e.target.value })}
                      className="rounded-xl border border-[#25523C] bg-[#07110D] px-3.5 py-2.5 text-sm text-white placeholder-[#7C9889] outline-none focus:border-[#FDCB04]"
                    />
                    <input
                      type="email"
                      required
                      placeholder="Email Address *"
                      value={signupForm.email}
                      onChange={(e) => setSignupForm({ ...signupForm, email: e.target.value })}
                      className="rounded-xl border border-[#25523C] bg-[#07110D] px-3.5 py-2.5 text-sm text-white placeholder-[#7C9889] outline-none focus:border-[#FDCB04]"
                    />
                    <input
                      type="text"
                      required
                      placeholder="City & Address (e.g. Varanasi, Dehradun, Delhi) *"
                      value={signupForm.location}
                      onChange={(e) => setSignupForm({ ...signupForm, location: e.target.value })}
                      className="rounded-xl border border-[#25523C] bg-[#07110D] px-3.5 py-2.5 text-sm text-white placeholder-[#7C9889] outline-none focus:border-[#FDCB04]"
                    />
                    <input
                      type="text"
                      placeholder="GST No (Optional)"
                      value={signupForm.gst}
                      onChange={(e) => setSignupForm({ ...signupForm, gst: e.target.value })}
                      className="rounded-xl border border-[#25523C] bg-[#07110D] px-3.5 py-2.5 text-sm text-white placeholder-[#7C9889] outline-none focus:border-[#FDCB04]"
                    />
                    <div className="sm:col-span-2">
                      <input
                        type="password"
                        required
                        minLength={6}
                        placeholder="Create Password (min 6 characters) *"
                        value={signupForm.password}
                        onChange={(e) =>
                          setSignupForm({ ...signupForm, password: e.target.value })
                        }
                        className="w-full rounded-xl border border-[#25523C] bg-[#07110D] px-3.5 py-2.5 text-sm text-white placeholder-[#7C9889] outline-none focus:border-[#FDCB04]"
                      />
                    </div>
                  </div>
                  <button
                    type="submit"
                    disabled={submittingAuth}
                    className="w-full rounded-xl bg-[#FDCB04] py-3.5 text-sm font-extrabold text-[#07110D] hover:bg-[#E5B600]"
                  >
                    {submittingAuth ? 'Creating Account...' : 'Sign Up & Open Kitchen Dashboard'}
                  </button>
                </form>
              )}

              {authMode === 'forgot' && (
                <form onSubmit={handleForgotSubmit} className="mt-6 space-y-4">
                  <h2 className="font-display text-xl font-bold text-white">
                    Reset Kitchen Password via OTP
                  </h2>
                  <input
                    type="text"
                    required
                    placeholder="Registered Email, Mobile Number, or Kitchen ID"
                    value={resetIdentifier}
                    onChange={(e) => setResetIdentifier(e.target.value)}
                    className="w-full rounded-xl border border-[#25523C] bg-[#07110D] px-4 py-3 text-sm text-white placeholder-[#7C9889] outline-none focus:border-[#FDCB04]"
                  />
                  {resetOtpSent && (
                    <>
                      <input
                        type="text"
                        required
                        placeholder={`Enter OTP ${demoOtpHint ? `(${demoOtpHint})` : ''}`}
                        value={resetOtp}
                        onChange={(e) => setResetOtp(e.target.value)}
                        className="w-full rounded-xl border border-[#3A9D23] bg-[#102B1C] px-4 py-3 font-mono text-sm text-white"
                      />
                      <input
                        type="password"
                        required
                        minLength={6}
                        placeholder="New Password (min 6 chars)"
                        value={resetNewPass}
                        onChange={(e) => setResetNewPass(e.target.value)}
                        className="w-full rounded-xl border border-[#25523C] bg-[#07110D] px-4 py-3 text-sm text-white placeholder-[#7C9889]"
                      />
                    </>
                  )}
                  <button
                    type="submit"
                    disabled={submittingAuth}
                    className="w-full rounded-xl bg-[#FDCB04] py-3 text-sm font-bold text-[#07110D]"
                  >
                    {resetOtpSent ? 'Reset Password Now' : 'Send Reset OTP'}
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </section>
    );
  }

  // LOGGED-IN KITCHEN DASHBOARD
  const handleScheduleSubmit = async (e) => {
    e.preventDefault();
    if (!schedForm.preferredDate || !schedForm.quantity) return;
    await scheduleKitchenPickup(schedForm);
    setSchedForm((prev) => ({ ...prev, remarks: '' }));
    setActiveTab('history');
  };

  const handleProfileSave = async (e) => {
    e.preventDefault();
    await updateKitchenProfile(effectiveProfile);
  };

  const handleSupportSubmit = async (e) => {
    e.preventDefault();
    if (!supportMsg.trim()) return;
    await sendKitchenSupportQuery(supportMsg);
    setSupportMsg('');
  };

  const latestTracked = kitchenPickups[0];
  const maxLiters = Math.max(...monthlySeries.map((m) => m.liters), 100);
  const maxCo2 = Math.max(...monthlySeries.map((m) => m.co2Kg), 250);
  const phoneHref = `tel:${siteSettings.phoneTel || DEFAULT_PHONE_TEL}`;
  const waHref = buildOfficialWhatsAppUrl(
    siteSettings.whatsappNumber,
    `Namaste Reclaimo Sustainable Energy Support Team! Inquiry from partner kitchen: ${activeKitchen.name} (${activeKitchen.id}).`
  );

  return (
    <div className="min-h-screen bg-[#0B1912] text-[#F3F7F4]">
      {/* Header */}
      <div className="border-b border-[#25523C] bg-[#07110D]">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileSidebarOpen((p) => !p)}
              className="rounded-xl border border-[#25523C] p-2 text-white lg:hidden"
              aria-label="Toggle Kitchen Menu"
            >
              {mobileSidebarOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-[#6CE64E]">
                Live Kitchen Portal • {activeKitchen.id}
              </p>
              <h1 className="font-display text-lg font-extrabold text-white sm:text-xl">
                Welcome, {activeKitchen.name}!
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setNotifOpen((p) => !p);
                  markKitchenNotificationsRead();
                }}
                className="relative rounded-xl border border-[#25523C] bg-[#0E2018] p-2.5 text-white hover:border-[#FDCB04]"
                aria-label="Notifications"
              >
                <Bell className="h-5 w-5" />
                {unreadCount > 0 && (
                  <span className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-[#FDCB04] text-[10px] font-extrabold text-[#07110D]">
                    {unreadCount}
                  </span>
                )}
              </button>

              {notifOpen && (
                <div className="absolute right-0 z-30 mt-2 w-80 rounded-2xl border border-[#25523C] bg-[#0E2018] p-3 shadow-industrial">
                  <div className="flex items-center justify-between border-b border-[#25523C] pb-2">
                    <span className="font-display text-xs font-bold uppercase text-white">
                      Notifications &amp; Confirmations
                    </span>
                    <span className="text-[10px] text-[#6CE64E]">Live Synced</span>
                  </div>
                  <div className="mt-2 max-h-64 space-y-2 overflow-y-auto">
                    {kitchenNotifications.length === 0 ? (
                      <p className="p-3 text-center text-xs text-[#A4BEB0]">No alerts yet.</p>
                    ) : (
                      kitchenNotifications.map((n) => (
                        <div key={n.id} className="rounded-xl border border-[#25523C]/60 bg-[#07110D] p-3 text-xs">
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-bold text-[#FDCB04]">{n.title}</span>
                            <span className="text-[10px] text-[#7C9889]">{n.timestamp}</span>
                          </div>
                          <p className="mt-1 text-[#C4D6CA]">{n.message}</p>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={logout}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#FDCB04] px-3.5 py-2.5 text-xs font-bold text-[#07110D] hover:bg-[#E5B600]"
            >
              <LogOut className="h-4 w-4" />
              <span>Logout</span>
            </button>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#FDCB04]/50 bg-[#3A2E07] px-4 py-3 text-sm">
          <div className="flex items-center gap-2.5 font-semibold text-white">
            <Bell className="h-5 w-5 text-[#FDCB04]" />
            <span>
              Your next pickup slot: <strong className="text-[#FDCB04]">{stats.nextDueDate}</strong>.
            </span>
          </div>
          <button
            type="button"
            onClick={() => setActiveTab('schedule')}
            className="rounded-lg bg-[#FDCB04] px-3.5 py-1.5 text-xs font-bold text-[#07110D]"
          >
            Schedule Another Pickup
          </button>
        </div>

        <div className="grid gap-6 lg:grid-cols-12">
          <aside
            className={`${
              mobileSidebarOpen ? 'block' : 'hidden'
            } rounded-2xl border border-[#25523C] bg-[#0E2018] p-4 shadow-soft lg:col-span-3 lg:block lg:self-start`}
          >
            <nav className="space-y-1.5">
              {sidebarItems.map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setActiveTab(item.id);
                      setMobileSidebarOpen(false);
                    }}
                    className={`flex w-full items-center gap-3 rounded-xl px-3.5 py-3 text-left text-sm font-bold transition ${
                      activeTab === item.id
                        ? 'bg-[#FDCB04] text-[#07110D]'
                        : 'text-[#D7E6DC] hover:bg-[#102B1C] hover:text-[#6CE64E]'
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>

            <div className="mt-6 rounded-xl border border-[#25523C] bg-[#07110D] p-4 text-xs">
              <p className="font-bold text-white">RUCO Partner Compliance</p>
              <p className="mt-1 font-display text-lg font-extrabold text-[#6CE64E]">
                Verified &amp; Active
              </p>
              <p className="mt-1 text-[11px] text-[#A4BEB0]">Live synced via SSE with Pan-India Admin</p>
            </div>
          </aside>

          <div className="space-y-6 lg:col-span-9">
            {activeTab === 'overview' && (
              <>
                <div className="grid gap-4 md:grid-cols-12">
                  <div className="rounded-xl border border-[#25523C] bg-[#07110D] p-5 text-white shadow-soft md:col-span-5">
                    <span className="inline-block rounded-full bg-[#3A9D23] px-2.5 py-0.5 text-[10px] font-bold uppercase">
                      Kitchen Details
                    </span>
                    <div className="mt-3 space-y-2 text-sm">
                      <p>
                        <span className="text-[#94B0A0]">Kitchen ID:</span>{' '}
                        <strong className="font-mono text-[#FDCB04]">{activeKitchen.id}</strong>
                      </p>
                      <p>
                        <span className="text-[#94B0A0]">Kitchen Name:</span>{' '}
                        <strong>{activeKitchen.name}</strong>
                      </p>
                      <p>
                        <span className="text-[#94B0A0]">Location:</span>{' '}
                        <span>{activeKitchen.location}</span>
                      </p>
                      <p>
                        <span className="text-[#94B0A0]">Contact:</span>{' '}
                        <span>{activeKitchen.contact}</span>
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3 md:col-span-7">
                    <div className="rounded-xl border border-[#25523C] bg-[#0E2018] p-4 shadow-sm">
                      <div className="flex items-center justify-between text-xs font-bold text-[#A4BEB0]">
                        <span>Total UCO Supplied</span>
                        <Droplets className="h-4 w-4 text-[#6CE64E]" />
                      </div>
                      <p className="mt-2 font-display text-2xl font-extrabold text-white tabular-nums">
                        {stats.totalLiters} Litres
                      </p>
                    </div>
                    <div className="rounded-xl border border-[#25523C] bg-[#0E2018] p-4 shadow-sm">
                      <div className="flex items-center justify-between text-xs font-bold text-[#A4BEB0]">
                        <span>Biodiesel Equivalent</span>
                        <Award className="h-4 w-4 text-[#FDCB04]" />
                      </div>
                      <p className="mt-2 font-display text-2xl font-extrabold text-white tabular-nums">
                        {stats.biodieselYieldL} Litres
                      </p>
                    </div>
                    <div className="rounded-xl border border-[#3A9D23]/50 bg-[#102B1C] p-4 shadow-sm">
                      <div className="flex items-center justify-between text-xs font-bold text-[#AED6B6]">
                        <span>CO₂e Offset Saved</span>
                        <Leaf className="h-4 w-4 text-[#6CE64E]" />
                      </div>
                      <p className="mt-2 font-display text-2xl font-extrabold text-[#6CE64E] tabular-nums">
                        {stats.co2SavedKg.toLocaleString('en-IN')} kg
                      </p>
                    </div>
                    <div className="rounded-xl border border-[#25523C] bg-[#0E2018] p-4 shadow-sm">
                      <div className="flex items-center justify-between text-xs font-bold text-[#A4BEB0]">
                        <span>Last Pickup Date</span>
                        <CalendarCheck className="h-4 w-4 text-[#FDCB04]" />
                      </div>
                      <p className="mt-2 font-display text-xl font-extrabold text-white">
                        {stats.lastPickup}
                      </p>
                    </div>
                  </div>
                </div>

                {latestTracked && (
                  <div className="rounded-xl border border-[#25523C] bg-[#0E2018] p-5 shadow-soft">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <Truck className="h-5 w-5 text-[#6CE64E]" />
                        <h2 className="font-display text-base font-bold text-white">
                          Live Pickup Tracking — {latestTracked.id} ({latestTracked.displayDate})
                        </h2>
                      </div>
                      <span className="text-xs font-semibold text-[#B8CEC0]">
                        Status: {latestTracked.status} • {latestTracked.driverName}
                      </span>
                    </div>

                    <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
                      {trackingSteps.map((st, idx) => {
                        const active = (latestTracked.trackingStage || 0) >= idx + 1;
                        return (
                          <div
                            key={st}
                            className={`rounded-xl border p-3 text-center text-xs font-bold ${
                              active
                                ? 'border-[#3A9D23] bg-[#102B1C] text-[#6CE64E]'
                                : 'border-[#25523C] bg-[#07110D] text-[#7C9889]'
                            }`}
                          >
                            <CheckCircle2
                              className={`mx-auto mb-1 h-4 w-4 ${
                                active ? 'text-[#6CE64E]' : 'text-[#446B55]'
                              }`}
                            />
                            {st}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                <div className="grid gap-6 md:grid-cols-2">
                  <div className="rounded-xl border border-[#25523C] bg-[#0E2018] p-5 shadow-soft">
                    <div className="flex items-center justify-between">
                      <h3 className="font-display text-base font-bold text-white">
                        Monthly UCO Supplied (Litres)
                      </h3>
                      <span className="rounded-full border border-[#3A9D23]/40 bg-[#102B1C] px-2.5 py-0.5 text-[11px] font-bold text-[#6CE64E]">
                        Bar Graph
                      </span>
                    </div>
                    <div className="mt-6 flex h-44 items-end justify-around gap-3 border-b border-[#25523C] pb-2">
                      {monthlySeries.map((m) => {
                        const heightPct = Math.max(12, Math.round((m.liters / maxLiters) * 100));
                        return (
                          <div key={m.label} className="flex flex-1 flex-col items-center gap-1.5">
                            <span className="text-[11px] font-bold text-white tabular-nums">
                              {m.liters}L
                            </span>
                            <div
                              style={{ height: `${heightPct}%` }}
                              className="w-full max-w-[44px] rounded-t-lg bg-[#3A9D23]"
                            />
                            <span className="text-[11px] font-medium text-[#A4BEB0]">{m.label}</span>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  <div className="rounded-xl border border-[#25523C] bg-[#0E2018] p-5 shadow-soft">
                    <div className="flex items-center justify-between">
                      <h3 className="font-display text-base font-bold text-white">
                        Monthly Carbon Offset (kg CO₂e)
                      </h3>
                      <span className="rounded-full border border-[#FDCB04]/40 bg-[#3A2E07] px-2.5 py-0.5 text-[11px] font-bold text-[#FDCB04]">
                        Line Chart
                      </span>
                    </div>
                    <div className="mt-4">
                      <svg viewBox="0 0 320 140" className="h-44 w-full">
                        <line x1="20" y1="115" x2="300" y2="115" stroke="#25523C" strokeWidth="1" />
                        {(() => {
                          const pts = monthlySeries.map((m, idx) => {
                            const x =
                              monthlySeries.length === 1
                                ? 160
                                : 35 + (idx * 250) / (monthlySeries.length - 1);
                            const y = 105 - (m.co2Kg / maxCo2) * 80;
                            return { ...m, x, y };
                          });
                          const poly = pts.map((p) => `${p.x},${p.y}`).join(' ');
                          return (
                            <>
                              <polyline
                                fill="none"
                                stroke="#FDCB04"
                                strokeWidth="3.5"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                points={poly}
                              />
                              {pts.map((p) => (
                                <g key={p.label}>
                                  <circle cx={p.x} cy={p.y} r="5" fill="#07110D" stroke="#FDCB04" strokeWidth="2" />
                                  <text x={p.x} y={p.y - 10} textAnchor="middle" fontSize="9" fontWeight="bold" fill="#FDCB04">
                                    {p.co2Kg} kg
                                  </text>
                                  <text x={p.x} y="132" textAnchor="middle" fontSize="9" fill="#A4BEB0">
                                    {p.label}
                                  </text>
                                </g>
                              ))}
                            </>
                          );
                        })()}
                      </svg>
                    </div>
                  </div>
                </div>

                <div className="rounded-xl border border-[#25523C] bg-[#0E2018] p-5 shadow-soft">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <h3 className="font-display text-base font-bold text-white">
                      Issued RUCO Certificates ({kitchenCertificates.length})
                    </h3>
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => downloadHistoryPDF(activeKitchen, kitchenPickups)}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-[#FDCB04] px-3 py-1.5 text-xs font-bold text-[#07110D]"
                      >
                        <FileText className="h-3.5 w-3.5" />
                        <span>Download History PDF</span>
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          downloadCSVExcel(
                            `Reclaimo-${activeKitchen.id}-History.csv`,
                            ['Sr', 'Pickup ID', 'Date', 'Qty (L)', 'CO2e Saved (kg)', 'Status'],
                            kitchenPickups.map((p, idx) => [
                              idx + 1,
                              p.id,
                              p.displayDate,
                              p.quantity,
                              p.status === 'Completed' ? Math.round(p.quantity * 2.5) : 0,
                              p.status,
                            ])
                          )
                        }
                        className="inline-flex items-center gap-1.5 rounded-lg border border-[#3A9D23] bg-[#102B1C] px-3 py-1.5 text-xs font-bold text-[#6CE64E]"
                      >
                        <FileSpreadsheet className="h-3.5 w-3.5" />
                        <span>Download Excel (CSV)</span>
                      </button>
                    </div>
                  </div>

                  <div className="mt-4 grid gap-3 sm:grid-cols-2">
                    {kitchenCertificates.map((cert) => (
                      <div
                        key={cert.id}
                        className="flex items-center justify-between rounded-xl border border-[#25523C] bg-[#07110D] p-3.5"
                      >
                        <div>
                          <p className="text-xs font-bold text-white">{cert.type}</p>
                          <p className="font-mono text-[11px] text-[#6CE64E]">
                            {cert.id} • {cert.litersDiverted} L
                          </p>
                        </div>
                        <div className="flex gap-1.5">
                          <button
                            type="button"
                            onClick={() => setPreviewCert(cert)}
                            className="rounded-lg border border-[#25523C] bg-[#0E2018] px-2.5 py-1.5 text-[11px] font-bold text-white"
                          >
                            View
                          </button>
                          <button
                            type="button"
                            onClick={() => downloadCertificatePDF(cert)}
                            className="rounded-lg bg-[#FDCB04] px-2.5 py-1.5 text-[11px] font-bold text-[#07110D]"
                          >
                            PDF
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </>
            )}

            {activeTab === 'history' && (
              <div className="rounded-xl border border-[#25523C] bg-[#0E2018] p-5 shadow-soft">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="font-display text-xl font-bold text-white">
                      UCO Pickup History Table
                    </h2>
                    <p className="text-xs text-[#A4BEB0]">
                      Green = Completed | Yellow = Scheduled / Pending Approval | Red = Rejected
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => downloadHistoryPDF(activeKitchen, kitchenPickups)}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-[#FDCB04] px-3.5 py-2 text-xs font-bold text-[#07110D]"
                    >
                      <Download className="h-3.5 w-3.5" />
                      <span>Export PDF</span>
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        downloadCSVExcel(
                          `Reclaimo-${activeKitchen.id}-History.csv`,
                          ['Sr', 'Date', 'Quantity (L)', 'CO2e Saved (kg)', 'Status'],
                          kitchenPickups.map((p, idx) => [
                            idx + 1,
                            p.displayDate,
                            p.quantity,
                            p.status === 'Completed' ? Math.round(p.quantity * 2.5) : '—',
                            p.status,
                          ])
                        )
                      }
                      className="inline-flex items-center gap-1.5 rounded-xl border border-[#3A9D23] bg-[#102B1C] px-3.5 py-2 text-xs font-bold text-[#6CE64E]"
                    >
                      <FileSpreadsheet className="h-3.5 w-3.5" />
                      <span>Export Excel</span>
                    </button>
                  </div>
                </div>

                <div className="mt-5 overflow-x-auto">
                  <table className="w-full min-w-[600px] text-left text-sm">
                    <thead>
                      <tr className="border-b border-[#25523C] bg-[#07110D] text-xs font-bold uppercase text-[#A4BEB0]">
                        <th className="px-3 py-3">Sr.</th>
                        <th className="px-3 py-3">Pickup Date</th>
                        <th className="px-3 py-3">Quantity (L)</th>
                        <th className="px-3 py-3">CO₂e Saved</th>
                        <th className="px-3 py-3">Status</th>
                        <th className="px-3 py-3">Compliance Doc</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#25523C]/50">
                      {kitchenPickups.map((row, idx) => {
                        const co2Kg = Math.round(Number(row.quantity) * 2.5);
                        const linkedInv = kitchenInvoices.find((i) => i.pickupId === row.id);
                        const isCompleted = row.status === 'Completed';
                        const isRejected = row.status === 'Rejected';
                        return (
                          <tr key={row.id} className="hover:bg-[#102B1C]/40">
                            <td className="px-3 py-3 font-mono text-xs text-[#C4D6CA]">{idx + 1}</td>
                            <td className="px-3 py-3 font-semibold text-white">
                              {row.displayDate}
                              <span className="block text-[11px] font-normal text-[#85A695]">
                                {row.id}
                              </span>
                            </td>
                            <td className="px-3 py-3 text-[#D7E6DC] tabular-nums">
                              {isCompleted ? `${row.quantity} L` : `~${row.quantity} L`}
                            </td>
                            <td className="px-3 py-3 font-bold text-[#6CE64E] tabular-nums">
                              {isCompleted ? `${co2Kg} kg` : '—'}
                            </td>
                            <td className="px-3 py-3">
                              <span
                                className={`inline-flex rounded-full px-2.5 py-1 text-xs font-bold ${
                                  isCompleted
                                    ? 'bg-[#102B1C] text-[#6CE64E] border border-[#3A9D23]/40'
                                    : isRejected
                                    ? 'bg-red-950/70 text-red-300 border border-red-500/40'
                                    : 'bg-[#3A2E07] text-[#FDCB04] border border-[#FDCB04]/40'
                                }`}
                              >
                                {row.status}
                              </span>
                            </td>
                            <td className="px-3 py-3">
                              {linkedInv ? (
                                <button
                                  type="button"
                                  onClick={() => downloadInvoicePDF(linkedInv, activeKitchen)}
                                  className="inline-flex items-center gap-1 rounded-lg bg-[#FDCB04] px-2.5 py-1 text-[11px] font-bold text-[#07110D]"
                                >
                                  <Download className="h-3 w-3" />
                                  <span>Document PDF</span>
                                </button>
                              ) : (
                                <span className="text-xs text-[#7C9889]">Pending</span>
                              )}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {activeTab === 'schedule' && (
              <div className="rounded-xl border border-[#25523C] bg-[#0E2018] p-6 shadow-soft sm:p-8">
                <h2 className="font-display text-xl font-bold text-white">
                  Schedule Next Pickup Form
                </h2>
                <p className="mt-1 text-sm text-[#B8CEC0]">
                  Sent directly to Admin Panel for approval &amp; confirmation message + logged to Pickup_Requests Google Sheet.
                </p>

                <form onSubmit={handleScheduleSubmit} className="mt-6 max-w-xl space-y-4">
                  <div>
                    <label className="mb-1.5 block text-xs font-bold text-[#D7E6DC]">
                      Preferred Date *
                    </label>
                    <input
                      type="date"
                      required
                      value={schedForm.preferredDate}
                      onChange={(e) =>
                        setSchedForm({ ...schedForm, preferredDate: e.target.value })
                      }
                      className="w-full rounded-xl border border-[#25523C] bg-[#07110D] px-4 py-3 text-sm text-white outline-none focus:border-[#FDCB04]"
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs font-bold text-[#D7E6DC]">
                      Expected Quantity (in Litres) *
                    </label>
                    <input
                      type="number"
                      min="10"
                      required
                      value={schedForm.quantity}
                      onChange={(e) => setSchedForm({ ...schedForm, quantity: e.target.value })}
                      className="w-full rounded-xl border border-[#25523C] bg-[#07110D] px-4 py-3 text-sm text-white outline-none focus:border-[#FDCB04]"
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs font-bold text-[#D7E6DC]">Remarks</label>
                    <textarea
                      rows="3"
                      placeholder="Any gate instructions or drum requests..."
                      value={schedForm.remarks}
                      onChange={(e) => setSchedForm({ ...schedForm, remarks: e.target.value })}
                      className="w-full rounded-xl border border-[#25523C] bg-[#07110D] px-4 py-3 text-sm text-white placeholder-[#7C9889] outline-none focus:border-[#FDCB04]"
                    />
                  </div>
                  <button
                    type="submit"
                    className="inline-flex items-center gap-2 rounded-xl bg-[#FDCB04] px-6 py-3 text-sm font-extrabold text-[#07110D] shadow-sm hover:bg-[#E5B600]"
                  >
                    <CalendarPlus className="h-4 w-4" />
                    <span>Schedule Pickup</span>
                  </button>
                </form>
              </div>
            )}

            {activeTab === 'profile' && effectiveProfile && (
              <div className="rounded-xl border border-[#25523C] bg-[#0E2018] p-6 shadow-soft sm:p-8">
                <h2 className="font-display text-xl font-bold text-white">
                  Kitchen Profile Details
                </h2>
                <form onSubmit={handleProfileSave} className="mt-6 max-w-2xl space-y-4">
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label className="mb-1 block text-xs font-bold text-[#D7E6DC]">
                        Kitchen Name
                      </label>
                      <input
                        type="text"
                        value={effectiveProfile.name}
                        onChange={(e) =>
                          setProfileDraft({ ...effectiveProfile, name: e.target.value })
                        }
                        className="w-full rounded-xl border border-[#25523C] bg-[#07110D] px-3.5 py-2.5 text-sm text-white"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-bold text-[#D7E6DC]">
                        Contact Details
                      </label>
                      <input
                        type="text"
                        value={effectiveProfile.contact}
                        onChange={(e) =>
                          setProfileDraft({ ...effectiveProfile, contact: e.target.value })
                        }
                        className="w-full rounded-xl border border-[#25523C] bg-[#07110D] px-3.5 py-2.5 text-sm text-white"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="mb-1 block text-xs font-bold text-[#D7E6DC]">Address</label>
                      <input
                        type="text"
                        value={effectiveProfile.location}
                        onChange={(e) =>
                          setProfileDraft({ ...effectiveProfile, location: e.target.value })
                        }
                        className="w-full rounded-xl border border-[#25523C] bg-[#07110D] px-3.5 py-2.5 text-sm text-white"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-bold text-[#D7E6DC]">
                        GST No (Optional)
                      </label>
                      <input
                        type="text"
                        value={effectiveProfile.gst || ''}
                        onChange={(e) =>
                          setProfileDraft({ ...effectiveProfile, gst: e.target.value })
                        }
                        className="w-full rounded-xl border border-[#25523C] bg-[#07110D] px-3.5 py-2.5 text-sm text-white"
                      />
                    </div>
                  </div>
                  <button
                    type="submit"
                    className="rounded-xl bg-[#3A9D23] px-6 py-3 text-sm font-bold text-white hover:bg-[#2E7E1B]"
                  >
                    Edit / Update Profile
                  </button>
                </form>
              </div>
            )}

            {activeTab === 'support' && (
              <div className="grid gap-6 md:grid-cols-12">
                <div className="rounded-xl border border-[#25523C] bg-[#0E2018] p-6 shadow-soft md:col-span-5">
                  <h2 className="font-display text-lg font-bold text-white">
                    Direct Kitchen Support
                  </h2>
                  <p className="mt-2 text-xs text-[#B8CEC0]">
                    Tap Call to launch your phone dialer directly or message us on WhatsApp:
                  </p>
                  <div className="mt-5 space-y-3">
                    <a
                      href={waHref}
                      target="_blank"
                      rel="noreferrer"
                      className="flex items-center justify-center gap-2 rounded-xl bg-[#3A9D23] py-3 text-xs font-bold text-white"
                    >
                      <MessageCircle className="h-4 w-4" />
                      <span>WhatsApp Support</span>
                    </a>
                    <a
                      href={phoneHref}
                      className="flex items-center justify-center gap-2 rounded-xl border border-[#FDCB04] py-3 text-xs font-bold text-[#FDCB04] hover:bg-[#3A2E07]"
                    >
                      <Phone className="h-4 w-4" />
                      <span>Call {siteSettings.phoneDisplay}</span>
                    </a>
                  </div>
                </div>

                <div className="rounded-xl border border-[#25523C] bg-[#0E2018] p-6 shadow-soft md:col-span-7">
                  <h2 className="font-display text-lg font-bold text-white">
                    Write to Us (Query Form)
                  </h2>
                  <form onSubmit={handleSupportSubmit} className="mt-4 space-y-3">
                    <textarea
                      rows="4"
                      required
                      placeholder="Write your query regarding pickup slot, drums, or RUCO certificate..."
                      value={supportMsg}
                      onChange={(e) => setSupportMsg(e.target.value)}
                      className="w-full rounded-xl border border-[#25523C] bg-[#07110D] p-3.5 text-sm text-white placeholder-[#7C9889] outline-none focus:border-[#FDCB04]"
                    />
                    <button
                      type="submit"
                      className="inline-flex items-center gap-2 rounded-xl bg-[#FDCB04] px-5 py-2.5 text-xs font-extrabold text-[#07110D]"
                    >
                      <Send className="h-4 w-4" />
                      <span>Submit Query</span>
                    </button>
                  </form>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      <CertificatePreviewModal certificate={previewCert} onClose={() => setPreviewCert(null)} />
    </div>
  );
}
