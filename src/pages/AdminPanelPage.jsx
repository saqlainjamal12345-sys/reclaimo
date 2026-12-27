import React, { useEffect, useMemo, useState } from 'react';
import {
  LayoutDashboard,
  Truck,
  Store,
  FileText,
  Award,
  Users,
  BarChart3,
  BellRing,
  LogOut,
  ShieldCheck,
  Download,
  FileSpreadsheet,
  CreditCard,
  Plus,
  CheckCircle2,
  XCircle,
  KeyRound,
  Table2,
  MessageSquareText,
  RefreshCw,
  AlertCircle,
  ExternalLink,
  Settings,
  Briefcase,
  Trash2,
} from 'lucide-react';
import { useReclaimo } from '../context/ReclaimoContext';
import { siteConfig } from '../data/siteConfig';
import { downloadCertificatePDF, downloadCSVExcel, downloadInvoicePDF } from '../utils/exports';
import RazorpayModal from '../components/RazorpayModal';
import {
  buildOfficialWhatsAppUrl,
  DEFAULT_PHONE_DISPLAY,
  DEFAULT_WHATSAPP_NUMBER,
} from '../utils/whatsapp';

const adminTabs = [
  { id: 'overview', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'pickups', label: 'Pickup Approvals', icon: Truck },
  { id: 'restaurants', label: 'Partners & Kitchens', icon: Store },
  { id: 'aggregators', label: 'Aggregators', icon: Truck },
  { id: 'invoices', label: 'Invoices & Payouts', icon: FileText },
  { id: 'certificates', label: 'Certificates', icon: Award },
  { id: 'sheets', label: 'Google Sheets (7 Tabs)', icon: Table2 },
  { id: 'messaging', label: 'Free Messaging APIs', icon: MessageSquareText },
  { id: 'careers', label: 'Careers & Hiring', icon: Briefcase },
  { id: 'employees', label: 'Staff', icon: Users },
  { id: 'analytics', label: 'Reports', icon: BarChart3 },
  { id: 'security', label: 'Admin Password & Site', icon: Settings },
];

export default function AdminPanelPage() {
  const {
    authUser,
    siteSettings,
    adminData,
    loginAdmin,
    logout,
    changeAdminCredentials,
    updateSiteSettings,
    updateIntegrations,
    previewGoogleSheet,
    testGoogleSheetConnection,
    syncAllGoogleSheets,
    reviewPartnerApplication,
    reviewAggregatorApplication,
    reviewPickupRequest,
    adminUpdatePickup,
    adminUpdateKitchen,
    adminPayInvoice,
    adminIssueCertificate,
    adminAddEmployee,
    adminAddCareerOpening,
    adminUpdateCareerOpening,
    adminDeleteCareerOpening,
    adminUpdateQueryStatus,
    adminBroadcastMessage,
    showToast,
  } = useReclaimo();

  // Admin Login Form State
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  const [loggingIn, setLoggingIn] = useState(false);

  const [activeTab, setActiveTab] = useState('overview');
  const [rzpInvoice, setRzpInvoice] = useState(null);

  // Partner review inline overrides
  const [appRates, setAppRates] = useState({});
  const [appPasswords, setAppPasswords] = useState({});

  // Certificate Gen State
  const [certForm, setCertForm] = useState({
    kitchenId: 'KCHN-00123',
    type: 'UCO Collection Certificate',
    period: 'November 2026',
    litersDiverted: '250',
  });

  // Google Sheets Tab Preview
  const [selectedSheetName, setSelectedSheetName] = useState('Pickup_Requests');
  const [sheetPreviewData, setSheetPreviewData] = useState({ headers: [], rows: [] });
  const [webhookDraft, setWebhookDraft] = useState('');
  const [syncingSheets, setSyncingSheets] = useState(false);

  // Messaging API Draft
  const [apiDraft, setApiDraft] = useState({
    brevoApiKey: '',
    brevoSenderEmail: 'reclaimo.energy@gmail.com',
    telegramBotToken: '',
    telegramChatId: '',
    callmebotApiKey: '',
    callmebotDefaultPhone: '',
  });

  // Broadcast Alert
  const [alertForm, setAlertForm] = useState({
    targetKitchenId: 'KCHN-00123',
    title: 'Scheduled UCO Pickup Confirmed',
    message: 'Reclaimo collection van arriving tomorrow morning between 8:00 AM – 10:00 AM.',
  });

  // Employee Add
  const [empForm, setEmpForm] = useState({
    name: '',
    role: 'Collection Executive',
    zone: 'Varanasi & Uttar Pradesh Hub',
    vehicle: 'UP65 CC 4567',
    phone: '',
    status: 'Active',
  });

  // New Career Vacancy Form (Admin Hiring Control)
  const [jobForm, setJobForm] = useState({
    title: '',
    department: 'Field Operations',
    location: 'Pan-India',
    type: 'Full-Time',
    experience: '1–3 Years',
    summary: '',
  });

  // Security & Site Settings Draft
  const [credForm, setCredForm] = useState({
    currentPassword: '',
    newName: '',
    newEmail: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [siteDraft, setSiteDraft] = useState({
    phoneDisplay: '',
    whatsappNumber: '',
    email: '',
    officeAddress: '',
    defaultRatePerLitre: 35,
  });

  // Hydrate drafts when adminData loads
  useEffect(() => {
    if (adminData.integrations) {
      setWebhookDraft(adminData.integrations.googleSheetWebhookUrl || '');
      setApiDraft({
        brevoApiKey: adminData.integrations.brevoApiKey || '',
        brevoSenderEmail: adminData.integrations.brevoSenderEmail || 'reclaimo.energy@gmail.com',
        telegramBotToken: adminData.integrations.telegramBotToken || '',
        telegramChatId: adminData.integrations.telegramChatId || '',
        callmebotApiKey: adminData.integrations.callmebotApiKey || '',
        callmebotDefaultPhone: adminData.integrations.callmebotDefaultPhone || '',
      });
    }
    if (adminData.admin) {
      setCredForm((prev) => ({
        ...prev,
        newName: adminData.admin.name || '',
        newEmail: adminData.admin.email || '',
      }));
    }
  }, [adminData.integrations, adminData.admin]);

  useEffect(() => {
    setSiteDraft({
      phoneDisplay: siteSettings.phoneDisplay || DEFAULT_PHONE_DISPLAY,
      whatsappNumber: siteSettings.whatsappNumber || DEFAULT_WHATSAPP_NUMBER,
      email: siteSettings.email || 'reclaimo.energy@gmail.com',
      officeAddress: siteSettings.officeAddress || '',
      defaultRatePerLitre: siteSettings.defaultRatePerLitre || 35,
    });
  }, [siteSettings]);

  useEffect(() => {
    if (authUser?.role === 'admin' && activeTab === 'sheets') {
      previewGoogleSheet(selectedSheetName)
        .then((res) => setSheetPreviewData({ headers: res.headers || [], rows: res.rows || [] }))
        .catch(() => {});
    }
  }, [
    authUser?.role,
    activeTab,
    selectedSheetName,
    adminData.pickups,
    adminData.kitchens,
    adminData.partnerApplications,
    adminData.aggregatorApplications,
    adminData.careerApplications,
    previewGoogleSheet,
  ]);

  const kitchens = adminData.kitchens || [];
  const pickups = adminData.pickups || [];
  const partnerApps = adminData.partnerApplications || [];
  const aggregators = adminData.aggregators || [];
  const aggregatorApps = adminData.aggregatorApplications || [];
  const careerApps = adminData.careerApplications || [];
  const careerOpenings = adminData.careerOpenings || [];
  const invoices = adminData.invoices || [];
  const certificates = adminData.certificates || [];
  const employees = adminData.employees || [];
  const contactQueries = adminData.contactQueries || [];
  const sheetSyncLogs = adminData.sheetSyncLogs || [];
  const messageLogs = adminData.messageLogs || [];

  const metrics = useMemo(() => {
    const completed = pickups.filter((p) => p.status === 'Completed');
    const totalLiters = completed.reduce((a, p) => a + Number(p.quantity || 0), 0);
    const totalPayout = Math.round(
      completed.reduce((a, p) => a + Number(p.quantity || 0) * Number(p.rate || 0), 0)
    );
    const pendingPickups = pickups.filter(
      (p) => p.status === 'Pending Approval' || p.status === 'Scheduled' || p.status === 'En Route'
    ).length;
    const pendingApprovalPickups = pickups.filter((p) => p.status === 'Pending Approval').length;
    const pendingPartners = partnerApps.filter((a) => a.status === 'Pending').length;
    const pendingAggregators = aggregatorApps.filter((a) => a.status === 'Pending').length;
    return {
      totalLiters,
      totalPayout,
      pendingPickups,
      pendingApprovalPickups,
      pendingPartners,
      pendingAggregators,
      kitchenCount: kitchens.length,
      certCount: certificates.length,
      co2Kg: Math.round(totalLiters * 2.5),
    };
  }, [pickups, partnerApps, aggregatorApps, kitchens, certificates]);

  // STRICT ADMIN LOGIN SCREEN
  if (authUser?.role !== 'admin') {
    const handleAdminLogin = async (e) => {
      e.preventDefault();
      setLoginError('');
      setLoggingIn(true);
      try {
        await loginAdmin(loginEmail, loginPassword);
      } catch (err) {
        setLoginError(err.message);
      } finally {
        setLoggingIn(false);
      }
    };

    return (
      <section className="min-h-[80vh] bg-[#07110D] py-16 text-white">
        <div className="mx-auto max-w-md px-4">
          <div className="rounded-2xl border border-[#25523C] bg-[#0E2018] p-8 shadow-industrial">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#FDCB04] text-[#07110D]">
              <KeyRound className="h-8 w-8" />
            </div>
            <h1 className="mt-4 text-center font-display text-2xl font-extrabold">
              Admin Command Login
            </h1>
            <p className="mt-2 text-center text-xs text-[#B8CEC0]">
              Restricted control panel for approving Pan-India partners &amp; pickups, setting Admin password, Google Sheets sync, Careers, and free confirmation APIs.
            </p>

            {loginError && (
              <div className="mt-4 flex items-center gap-2 rounded-xl border border-red-400 bg-red-950/80 px-3.5 py-2.5 text-xs font-bold text-red-200">
                <AlertCircle className="h-4 w-4 shrink-0 text-red-400" />
                <span>{loginError}</span>
              </div>
            )}

            <form onSubmit={handleAdminLogin} className="mt-5 space-y-4">
              <div>
                <label className="mb-1 block text-xs font-bold text-[#D7E6DC]">
                  Admin Email *
                </label>
                <input
                  type="email"
                  required
                  placeholder="Enter email id"
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                  className="w-full rounded-xl border border-[#25523C] bg-[#07110D] px-4 py-3 text-sm text-white outline-none focus:border-[#FDCB04]"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-[#D7E6DC]">
                  Admin Password *
                </label>
                <input
                  type="password"
                  required
                  placeholder="Enter admin password"
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  className="w-full rounded-xl border border-[#25523C] bg-[#07110D] px-4 py-3 text-sm text-white outline-none focus:border-[#FDCB04]"
                />
              </div>

              <button
                type="submit"
                disabled={loggingIn}
                className="w-full rounded-xl bg-[#FDCB04] py-3.5 text-sm font-extrabold text-[#07110D] transition hover:bg-[#E5B600] disabled:opacity-60"
              >
                {loggingIn ? 'Authenticating...' : 'Sign In to Admin Panel'}
              </button>
            </form>
          </div>
        </div>
      </section>
    );
  }

  return (
    <div className="min-h-screen bg-[#0B1912] text-[#F3F7F4]">
      {/* Header */}
      <div className="border-b border-[#25523C] bg-[#07110D] text-white">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-4 sm:px-6 lg:px-8">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-widest text-[#FDCB04]">
              Real-Time Backend + SSE Live Sync • {adminData.admin?.email}
            </span>
            <h1 className="font-display text-xl font-extrabold">
              Reclaimo Sustainable Energy — Admin Command Console
            </h1>
          </div>
          <div className="flex items-center gap-2.5">
            {metrics.pendingApprovalPickups > 0 && (
              <button
                type="button"
                onClick={() => setActiveTab('pickups')}
                className="rounded-xl bg-[#FDCB04] px-3 py-1.5 text-xs font-extrabold text-[#07110D]"
              >
                {metrics.pendingApprovalPickups} Pickup Approval(s)
              </button>
            )}
            {metrics.pendingPartners > 0 && (
              <button
                type="button"
                onClick={() => setActiveTab('restaurants')}
                className="rounded-xl bg-[#3A9D23] px-3 py-1.5 text-xs font-bold text-white"
              >
                {metrics.pendingPartners} Partner Request(s)
              </button>
            )}
            {metrics.pendingAggregators > 0 && (
              <button
                type="button"
                onClick={() => setActiveTab('aggregators')}
                className="rounded-xl border border-[#FDCB04]/50 bg-[#3A2E07] px-3 py-1.5 text-xs font-bold text-[#FDCB04]"
              >
                {metrics.pendingAggregators} Aggregator Request(s)
              </button>
            )}
            {careerApps.length > 0 && (
              <button
                type="button"
                onClick={() => setActiveTab('careers')}
                className="rounded-xl border border-[#25523C] bg-[#0E2018] px-3 py-1.5 text-xs font-bold text-[#6CE64E]"
              >
                {careerApps.length} Job Applicant(s)
              </button>
            )}
            <button
              type="button"
              onClick={logout}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#25523C] bg-[#0E2018] px-4 py-2 text-xs font-bold text-white hover:border-[#FDCB04] hover:text-[#FDCB04]"
            >
              <LogOut className="h-4 w-4" />
              <span>Logout</span>
            </button>
          </div>
        </div>
      </div>

      {/* Tab Bar */}
      <div className="border-b border-[#25523C] bg-[#08140E]">
        <div className="mx-auto flex max-w-7xl gap-1.5 overflow-x-auto px-4 py-3 sm:px-6 lg:px-8">
          {adminTabs.map((t) => {
            const Icon = t.icon;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setActiveTab(t.id)}
                className={`inline-flex shrink-0 items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-bold transition ${
                  activeTab === t.id
                    ? 'bg-[#FDCB04] text-[#07110D]'
                    : 'border border-[#25523C] bg-[#0E2018] text-[#D7E6DC] hover:bg-[#102B1C] hover:text-[#6CE64E]'
                }`}
              >
                <Icon className="h-4 w-4" />
                <span>{t.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {/* 1. OVERVIEW */}
        {activeTab === 'overview' && (
          <div className="space-y-6">
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div className="rounded-xl border border-[#25523C] bg-[#0E2018] p-5 shadow-soft">
                <p className="text-xs font-bold text-[#A4BEB0]">Total Collections</p>
                <p className="mt-2 font-display text-3xl font-extrabold text-white tabular-nums">
                  {metrics.totalLiters.toLocaleString('en-IN')} L
                </p>
                <p className="mt-1 text-xs font-semibold text-[#6CE64E]">
                  {metrics.co2Kg.toLocaleString('en-IN')} kg CO₂e avoided
                </p>
              </div>
              <div className="rounded-xl border border-[#25523C] bg-[#0E2018] p-5 shadow-soft">
                <p className="text-xs font-bold text-[#A4BEB0]">Active Partner Kitchens</p>
                <p className="mt-2 font-display text-3xl font-extrabold text-white">
                  {metrics.kitchenCount}
                </p>
                <p className="mt-1 text-xs text-[#94B0A0]">
                  {metrics.pendingPartners} partner request(s) pending
                </p>
              </div>
              <div className="rounded-xl border border-[#25523C] bg-[#0E2018] p-5 shadow-soft">
                <p className="text-xs font-bold text-[#A4BEB0]">Internal Settlement Volume</p>
                <p className="mt-2 font-display text-3xl font-extrabold text-[#6CE64E] tabular-nums">
                  ₹{metrics.totalPayout.toLocaleString('en-IN')}
                </p>
                <p className="mt-1 text-xs text-[#94B0A0]">Via RazorpayX / NEFT</p>
              </div>
              <div className="rounded-xl border border-[#FDCB04]/50 bg-[#3A2E07] p-5 shadow-soft">
                <p className="text-xs font-bold text-[#FDCB04]">Pending Pickup Approvals</p>
                <p className="mt-2 font-display text-3xl font-extrabold text-white">
                  {metrics.pendingApprovalPickups}
                </p>
                <p className="mt-1 text-xs font-semibold text-[#FDE57E]">
                  Total open pickups: {metrics.pendingPickups}
                </p>
              </div>
            </div>

            {/* Incoming Contact & Support Queries */}
            <div className="rounded-xl border border-[#25523C] bg-[#0E2018] p-6 shadow-soft">
              <h2 className="font-display text-lg font-bold text-white">
                Recent Contact &amp; Kitchen Support Queries ({contactQueries.length})
              </h2>
              <div className="mt-4 grid gap-3 md:grid-cols-2">
                {contactQueries.slice(0, 6).map((q) => (
                  <div key={q.id} className="rounded-xl border border-[#25523C] bg-[#07110D] p-4 text-xs">
                    <div className="flex items-center justify-between gap-2">
                      <strong className="text-sm text-white">{q.from}</strong>
                      <div className="flex items-center gap-2">
                        <span
                          className={`rounded-full border px-2.5 py-0.5 font-bold ${
                            q.status === 'Resolved'
                              ? 'border-[#3A9D23]/40 bg-[#102B1C] text-[#6CE64E]'
                              : 'border-[#FDCB04]/40 bg-[#3A2E07] text-[#FDCB04]'
                          }`}
                        >
                          {q.status}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            adminUpdateQueryStatus(
                              q.id,
                              q.status === 'Resolved' ? 'Open' : 'Resolved'
                            )
                          }
                          className="rounded-lg border border-[#25523C] bg-[#0E2018] px-2 py-0.5 text-[11px] font-semibold text-[#D7E6DC] hover:border-[#FDCB04] hover:text-[#FDCB04]"
                        >
                          {q.status === 'Resolved' ? 'Reopen' : 'Mark Resolved'}
                        </button>
                      </div>
                    </div>
                    <p className="mt-1 font-semibold text-[#FDCB04]">
                      {q.subject} • {q.phone}
                    </p>
                    <p className="mt-1.5 text-[#C4D6CA]">{q.message}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* 2. PICKUP APPROVALS & MANAGEMENT */}
        {activeTab === 'pickups' && (
          <div className="rounded-xl border border-[#25523C] bg-[#0E2018] p-6 shadow-soft">
            <h2 className="font-display text-xl font-bold text-white">
              Pickup Request Approvals &amp; Live Dispatch
            </h2>
            <p className="mt-1 text-xs text-[#A4BEB0]">
              Approve or Reject incoming pickup requests below. Approving automatically dispatches a confirmation message via configured Free APIs &amp; updates Kitchen Dashboard in real time.
            </p>

            <div className="mt-5 overflow-x-auto">
              <table className="w-full min-w-[820px] text-left text-xs">
                <thead>
                  <tr className="border-b border-[#25523C] bg-[#07110D] font-bold uppercase text-[#A4BEB0]">
                    <th className="px-3 py-3">Pickup ID</th>
                    <th className="px-3 py-3">Restaurant &amp; Mobile</th>
                    <th className="px-3 py-3">Date</th>
                    <th className="px-3 py-3">Qty (L)</th>
                    <th className="px-3 py-3">Internal Rate</th>
                    <th className="px-3 py-3">Status / Approval</th>
                    <th className="px-3 py-3">Actions &amp; Confirmation</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#25523C]/50">
                  {pickups.map((p) => (
                    <tr key={p.id}>
                      <td className="px-3 py-3 font-mono font-bold text-[#FDCB04]">{p.id}</td>
                      <td className="px-3 py-3">
                        <strong className="text-white">{p.restaurantName}</strong>
                        <span className="block text-[11px] text-[#94B0A0]">
                          {p.mobile} • {p.address}
                        </span>
                      </td>
                      <td className="px-3 py-3 text-[#D7E6DC]">{p.displayDate}</td>
                      <td className="px-3 py-3">
                        <input
                          type="number"
                          value={p.quantity}
                          onChange={(e) =>
                            adminUpdatePickup(p.id, { quantity: Number(e.target.value) })
                          }
                          className="w-20 rounded-lg border border-[#25523C] bg-[#07110D] px-2 py-1 font-bold text-white"
                        />
                      </td>
                      <td className="px-3 py-3">
                        <input
                          type="number"
                          value={p.rate}
                          onChange={(e) =>
                            adminUpdatePickup(p.id, { rate: Number(e.target.value) })
                          }
                          className="w-16 rounded-lg border border-[#25523C] bg-[#07110D] px-2 py-1 font-bold text-white"
                        />
                      </td>
                      <td className="px-3 py-3">
                        {p.status === 'Pending Approval' ? (
                          <span className="inline-flex rounded-full border border-[#FDCB04]/40 bg-[#3A2E07] px-2.5 py-1 font-bold text-[#FDCB04]">
                            Pending Approval
                          </span>
                        ) : (
                          <select
                            value={p.status}
                            onChange={(e) => adminUpdatePickup(p.id, { status: e.target.value })}
                            className={`rounded-lg border px-2.5 py-1.5 font-bold ${
                              p.status === 'Completed'
                                ? 'border-[#3A9D23] bg-[#102B1C] text-[#6CE64E]'
                                : p.status === 'Rejected'
                                ? 'border-red-500/60 bg-red-950/70 text-red-200'
                                : 'border-[#FDCB04]/60 bg-[#3A2E07] text-[#FDCB04]'
                            }`}
                          >
                            <option value="Scheduled">Scheduled</option>
                            <option value="En Route">En Route</option>
                            <option value="Testing">Testing</option>
                            <option value="Completed">Completed</option>
                            <option value="Rejected">Rejected</option>
                          </select>
                        )}
                      </td>
                      <td className="px-3 py-3">
                        <div className="flex flex-wrap gap-1.5">
                          {p.status === 'Pending Approval' && (
                            <>
                              <button
                                type="button"
                                onClick={() =>
                                  reviewPickupRequest(p.id, {
                                    action: 'approve',
                                    driverName: 'Manoj Negi (IN-RUCO-204)',
                                  })
                                }
                                className="inline-flex items-center gap-1 rounded-lg bg-[#3A9D23] px-2.5 py-1.5 font-bold text-white hover:bg-[#2E7E1B]"
                              >
                                <CheckCircle2 className="h-3.5 w-3.5" />
                                <span>Approve &amp; Notify</span>
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  reviewPickupRequest(p.id, {
                                    action: 'reject',
                                    reason: 'Route full — reschedule',
                                  })
                                }
                                className="inline-flex items-center gap-1 rounded-lg bg-red-600 px-2.5 py-1.5 font-bold text-white hover:bg-red-700"
                              >
                                <XCircle className="h-3.5 w-3.5" />
                                <span>Reject</span>
                              </button>
                            </>
                          )}
                          <a
                            href={buildOfficialWhatsAppUrl(
                              p.mobile || siteSettings.whatsappNumber,
                              `Namaste ${p.restaurantName}! Your Reclaimo Sustainable Energy UCO Pickup (${p.id}) on ${p.displayDate} for ~${p.quantity}L is ${p.status}.`
                            )}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 rounded-lg border border-[#3A9D23] bg-[#102B1C] px-2.5 py-1.5 font-bold text-[#6CE64E] hover:bg-[#173B27]"
                          >
                            <span>WA Confirm</span>
                            <ExternalLink className="h-3 w-3" />
                          </a>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* 3. PARTNER APPLICATIONS APPROVAL & KITCHEN MANAGEMENT */}
        {activeTab === 'restaurants' && (
          <div className="space-y-6">
            {/* Partner Applications Approval Queue */}
            <div className="rounded-xl border border-[#3A9D23]/60 bg-[#0E2018] p-6 shadow-soft">
              <h2 className="font-display text-xl font-bold text-white">
                Partner Application Requests ({partnerApps.length})
              </h2>
              <p className="mt-1 text-xs text-[#A4BEB0]">
                Approve to activate the restaurant on the public Partner directory, generate Kitchen Portal login credentials, sync to Google Sheets, and dispatch welcome confirmation.
              </p>

              <div className="mt-4 space-y-3">
                {partnerApps.map((app) => (
                  <div
                    key={app.id}
                    className="flex flex-col justify-between gap-4 rounded-xl border border-[#25523C] bg-[#07110D] p-4 lg:flex-row lg:items-center"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs font-bold text-[#A4BEB0]">{app.id}</span>
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                            app.status === 'Approved'
                              ? 'bg-[#102B1C] text-[#6CE64E]'
                              : app.status === 'Rejected'
                              ? 'bg-red-950 text-red-300'
                              : 'bg-[#3A2E07] text-[#FDCB04]'
                          }`}
                        >
                          {app.status}
                        </span>
                      </div>
                      <h3 className="mt-1 font-display text-base font-bold text-white">
                        {app.restaurantName} — {app.ownerName}
                      </h3>
                      <p className="text-xs text-[#B8CEC0]">
                        {app.phone} • {app.email || 'No email'} • {app.area} ({app.monthlyVolume})
                      </p>
                    </div>

                    {app.status === 'Pending' && (
                      <div className="flex flex-wrap items-center gap-2">
                        <input
                          type="number"
                          placeholder="Internal Rate"
                          value={appRates[app.id] ?? 36}
                          onChange={(e) => setAppRates({ ...appRates, [app.id]: e.target.value })}
                          className="w-24 rounded-lg border border-[#25523C] bg-[#0E2018] px-2.5 py-2 text-xs font-bold text-white"
                        />
                        <input
                          type="text"
                          placeholder="Initial Password"
                          value={appPasswords[app.id] ?? 'Partner@123'}
                          onChange={(e) =>
                            setAppPasswords({ ...appPasswords, [app.id]: e.target.value })
                          }
                          className="w-32 rounded-lg border border-[#25523C] bg-[#0E2018] px-2.5 py-2 font-mono text-xs text-white"
                        />
                        <button
                          type="button"
                          onClick={() =>
                            reviewPartnerApplication(app.id, {
                              action: 'approve',
                              rate: Number(appRates[app.id] ?? 36),
                              initialPassword: appPasswords[app.id] ?? 'Partner@123',
                            })
                          }
                          className="inline-flex items-center gap-1 rounded-xl bg-[#3A9D23] px-3.5 py-2 text-xs font-bold text-white hover:bg-[#2E7E1B]"
                        >
                          <CheckCircle2 className="h-4 w-4" />
                          <span>Approve &amp; Activate</span>
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            reviewPartnerApplication(app.id, {
                              action: 'reject',
                              reason: 'Outside scheduled route window',
                            })
                          }
                          className="inline-flex items-center gap-1 rounded-xl bg-red-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-red-700"
                        >
                          <XCircle className="h-4 w-4" />
                          <span>Reject</span>
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Active Kitchens Directory */}
            <div className="rounded-xl border border-[#25523C] bg-[#0E2018] p-6 shadow-soft">
              <h2 className="font-display text-xl font-bold text-white">
                Registered Partner Kitchens ({kitchens.length})
              </h2>
              <div className="mt-4 grid gap-4 md:grid-cols-2">
                {kitchens.map((k) => (
                  <div
                    key={k.id}
                    className="flex flex-col justify-between rounded-xl border border-[#25523C] bg-[#07110D] p-4"
                  >
                    <div>
                      <div className="flex items-center justify-between">
                        <span className="font-mono text-xs font-bold text-[#6CE64E]">{k.id}</span>
                        <select
                          value={k.status}
                          onChange={(e) => adminUpdateKitchen(k.id, { status: e.target.value })}
                          className="rounded-lg border border-[#25523C] bg-[#0E2018] px-2 py-0.5 text-[11px] font-bold text-white"
                        >
                          <option value="Active">Active</option>
                          <option value="Suspended">Suspended</option>
                        </select>
                      </div>
                      <h3 className="mt-1 font-display text-lg font-bold text-white">
                        {k.name}
                      </h3>
                      <p className="text-xs text-[#B8CEC0]">
                        {k.location} • {k.contact} • {k.email}
                      </p>
                    </div>

                    <div className="mt-4 flex items-center justify-between border-t border-[#25523C] pt-3">
                      <span className="text-xs font-bold text-[#D7E6DC]">Internal Rate:</span>
                      <input
                        type="number"
                        value={k.currentRate}
                        onChange={(e) =>
                          adminUpdateKitchen(k.id, { currentRate: Number(e.target.value) })
                        }
                        className="w-20 rounded-lg border border-[#25523C] bg-[#0E2018] px-2.5 py-1 text-sm font-bold text-white"
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* 3B. UCO AGGREGATORS APPLICATIONS & REGISTRY */}
        {activeTab === 'aggregators' && (
          <div className="space-y-6">
            <div className="rounded-xl border border-[#3A9D23]/60 bg-[#0E2018] p-6 shadow-soft">
              <h2 className="font-display text-xl font-bold text-white">
                Incoming Aggregator Registrations ({aggregatorApps.length})
              </h2>
              <p className="mt-1 text-xs text-[#A4BEB0]">
                Submitted from /#/aggregators (Name, Phone Number, Place). Approving activates them live in the Registered Aggregators directory and updates Google Sheet tab Aggregator_Applications.
              </p>

              {aggregatorApps.length === 0 ? (
                <p className="mt-4 rounded-xl border border-[#25523C] bg-[#07110D] p-4 text-xs text-[#94B0A0]">
                  No new aggregator applications pending yet.
                </p>
              ) : (
                <div className="mt-4 space-y-3">
                  {aggregatorApps.map((app) => (
                    <div
                      key={app.id}
                      className="flex flex-col justify-between gap-4 rounded-xl border border-[#25523C] bg-[#07110D] p-4 lg:flex-row lg:items-center"
                    >
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-xs font-bold text-[#A4BEB0]">{app.id}</span>
                          <span
                            className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                              app.status === 'Approved'
                                ? 'bg-[#102B1C] text-[#6CE64E]'
                                : app.status === 'Rejected'
                                ? 'bg-red-950 text-red-300'
                                : 'bg-[#3A2E07] text-[#FDCB04]'
                            }`}
                          >
                            {app.status}
                          </span>
                        </div>
                        <h3 className="mt-1 font-display text-base font-bold text-white">
                          {app.name}
                        </h3>
                        <p className="text-xs text-[#B8CEC0]">
                          Phone: <strong className="text-white">{app.number}</strong> • Place:{' '}
                          <strong className="text-[#FDCB04]">{app.place}</strong> • {app.submittedAt}
                        </p>
                      </div>

                      {app.status === 'Pending' && (
                        <div className="flex flex-wrap items-center gap-2">
                          <button
                            type="button"
                            onClick={() => reviewAggregatorApplication(app.id, { action: 'approve' })}
                            className="inline-flex items-center gap-1 rounded-xl bg-[#3A9D23] px-3.5 py-2 text-xs font-bold text-white hover:bg-[#2E7E1B]"
                          >
                            <CheckCircle2 className="h-4 w-4" />
                            <span>Approve &amp; Register</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => reviewAggregatorApplication(app.id, { action: 'reject' })}
                            className="inline-flex items-center gap-1 rounded-xl bg-red-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-red-700"
                          >
                            <XCircle className="h-4 w-4" />
                            <span>Reject</span>
                          </button>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="rounded-xl border border-[#25523C] bg-[#0E2018] p-6 shadow-soft">
              <h2 className="font-display text-xl font-bold text-white">
                Registered Pan-India Aggregators ({aggregators.length})
              </h2>
              <div className="mt-4 grid gap-4 md:grid-cols-2">
                {aggregators.map((agg) => (
                  <div
                    key={agg.id}
                    className="rounded-xl border border-[#25523C] bg-[#07110D] p-4 text-xs"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-mono font-bold text-[#6CE64E]">{agg.id}</span>
                      <span className="rounded-full bg-[#102B1C] px-2.5 py-0.5 font-bold text-[#6CE64E]">
                        {agg.status}
                      </span>
                    </div>
                    <h3 className="mt-1.5 font-display text-base font-bold text-white">
                      {agg.name}
                    </h3>
                    <p className="mt-1 text-[#B8CEC0]">
                      {agg.number} • {agg.place}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* 4. INVOICES */}
        {activeTab === 'invoices' && (
          <div className="rounded-xl border border-[#25523C] bg-[#0E2018] p-6 shadow-soft">
            <h2 className="font-display text-xl font-bold text-white">
              Invoice Generation &amp; RazorpayX Payout Settlements
            </h2>
            <div className="mt-5 overflow-x-auto">
              <table className="w-full min-w-[680px] text-left text-xs">
                <thead>
                  <tr className="border-b border-[#25523C] bg-[#07110D] font-bold uppercase text-[#A4BEB0]">
                    <th className="px-3 py-3">Invoice ID</th>
                    <th className="px-3 py-3">Restaurant</th>
                    <th className="px-3 py-3">Date</th>
                    <th className="px-3 py-3">Qty × Internal Rate</th>
                    <th className="px-3 py-3">Amount</th>
                    <th className="px-3 py-3">Status</th>
                    <th className="px-3 py-3">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#25523C]/50">
                  {invoices.map((inv) => {
                    const kitchen = kitchens.find((k) => k.id === inv.kitchenId);
                    const paid = inv.paymentStatus.includes('Paid');
                    return (
                      <tr key={inv.id}>
                        <td className="px-3 py-3 font-mono font-bold text-[#FDCB04]">{inv.id}</td>
                        <td className="px-3 py-3 font-semibold text-white">{inv.restaurantName}</td>
                        <td className="px-3 py-3 text-[#C4D6CA]">{inv.date}</td>
                        <td className="px-3 py-3 text-[#C4D6CA]">
                          {inv.quantity} L × ₹{inv.rate}
                        </td>
                        <td className="px-3 py-3 font-bold text-white">
                          ₹{inv.amount.toLocaleString('en-IN')}
                        </td>
                        <td className="px-3 py-3">
                          <span
                            className={`rounded-full px-2.5 py-1 font-bold ${
                              paid
                                ? 'bg-[#102B1C] text-[#6CE64E]'
                                : 'bg-[#3A2E07] text-[#FDCB04]'
                            }`}
                          >
                            {inv.paymentStatus}
                          </span>
                        </td>
                        <td className="flex gap-2 px-3 py-3">
                          <button
                            type="button"
                            onClick={() => downloadInvoicePDF(inv, kitchen)}
                            className="inline-flex items-center gap-1 rounded-lg bg-[#FDCB04] px-2.5 py-1.5 font-bold text-[#07110D]"
                          >
                            <Download className="h-3 w-3" />
                            <span>PDF</span>
                          </button>
                          {!paid && (
                            <button
                              type="button"
                              onClick={() => setRzpInvoice(inv)}
                              className="inline-flex items-center gap-1 rounded-lg bg-[#3A9D23] px-2.5 py-1.5 font-bold text-white"
                            >
                              <CreditCard className="h-3 w-3" />
                              <span>Pay via RazorpayX</span>
                            </button>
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

        {/* 5. CERTIFICATES */}
        {activeTab === 'certificates' && (
          <div className="grid gap-6 lg:grid-cols-12">
            <div className="rounded-xl border border-[#25523C] bg-[#0E2018] p-6 shadow-soft lg:col-span-5">
              <h2 className="font-display text-lg font-bold text-white">
                Generate Official RUCO Certificate
              </h2>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  adminIssueCertificate(certForm);
                }}
                className="mt-4 space-y-4"
              >
                <div>
                  <label className="mb-1 block text-xs font-bold text-[#D7E6DC]">
                    Partner Restaurant
                  </label>
                  <select
                    value={certForm.kitchenId}
                    onChange={(e) => setCertForm({ ...certForm, kitchenId: e.target.value })}
                    className="w-full rounded-xl border border-[#25523C] bg-[#07110D] px-3 py-2.5 text-sm text-white"
                  >
                    {kitchens.map((k) => (
                      <option key={k.id} value={k.id}>
                        {k.name} ({k.id})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-bold text-[#D7E6DC]">
                    Certificate Type
                  </label>
                  <select
                    value={certForm.type}
                    onChange={(e) => setCertForm({ ...certForm, type: e.target.value })}
                    className="w-full rounded-xl border border-[#25523C] bg-[#07110D] px-3 py-2.5 text-sm text-white"
                  >
                    {siteConfig.certificateTemplates.map((tpl) => (
                      <option key={tpl.id} value={tpl.title}>
                        {tpl.title}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="mb-1 block text-xs font-bold text-[#D7E6DC]">Period</label>
                    <input
                      type="text"
                      value={certForm.period}
                      onChange={(e) => setCertForm({ ...certForm, period: e.target.value })}
                      className="w-full rounded-xl border border-[#25523C] bg-[#07110D] px-3 py-2 text-sm text-white"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-bold text-[#D7E6DC]">
                      Litres Diverted
                    </label>
                    <input
                      type="number"
                      value={certForm.litersDiverted}
                      onChange={(e) =>
                        setCertForm({ ...certForm, litersDiverted: e.target.value })
                      }
                      className="w-full rounded-xl border border-[#25523C] bg-[#07110D] px-3 py-2 text-sm text-white"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#FDCB04] py-3 text-sm font-extrabold text-[#07110D]"
                >
                  <Award className="h-4 w-4" />
                  <span>Issue Certificate &amp; Sync to Google Sheet</span>
                </button>
              </form>
            </div>

            <div className="rounded-xl border border-[#25523C] bg-[#0E2018] p-6 shadow-soft lg:col-span-7">
              <h3 className="font-display text-lg font-bold text-white">
                Issued Certificates Registry ({certificates.length})
              </h3>
              <div className="mt-4 space-y-3">
                {certificates.map((c) => (
                  <div
                    key={c.id}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#25523C] bg-[#07110D] p-3.5 text-xs"
                  >
                    <div>
                      <span className="font-mono font-bold text-[#6CE64E]">{c.id}</span>
                      <p className="font-bold text-white">
                        {c.restaurantName} — {c.type}
                      </p>
                      <p className="text-[#94B0A0]">
                        {c.litersDiverted} L • {c.co2SavedKg} kg CO₂e saved • {c.issueDate}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => downloadCertificatePDF(c)}
                      className="inline-flex items-center gap-1 rounded-lg bg-[#FDCB04] px-3 py-2 font-bold text-[#07110D]"
                    >
                      <Download className="h-3.5 w-3.5" />
                      <span>PDF</span>
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* 6. GOOGLE SHEETS MULTI-TAB SYNC (7 SEPARATE NAMED SHEETS) */}
        {activeTab === 'sheets' && (
          <div className="space-y-6">
            <div className="rounded-xl border border-[#25523C] bg-[#0E2018] p-6 shadow-soft">
              <h2 className="font-display text-lg font-bold text-white">
                Connect Live Google Sheet (7 Separate Named Tabs)
              </h2>
              <p className="mt-1 text-xs text-[#B8CEC0]">
                Every form submission automatically appends to its own named tab:{' '}
                <strong className="text-[#FDCB04]">Kitchen_Signups</strong>,{' '}
                <strong className="text-[#FDCB04]">Partner_Applications</strong>,{' '}
                <strong className="text-[#FDCB04]">Pickup_Requests</strong>,{' '}
                <strong className="text-[#FDCB04]">Contact_Inquiries</strong>,{' '}
                <strong className="text-[#FDCB04]">Issued_Certificates</strong>,{' '}
                <strong className="text-[#FDCB04]">Career_Applications</strong>, and{' '}
                <strong className="text-[#FDCB04]">Aggregator_Applications</strong>.
              </p>

              <div className="mt-4 space-y-3">
                <label className="block text-xs font-bold text-[#D7E6DC]">
                  Google Apps Script Web App URL
                </label>
                <input
                  type="url"
                  placeholder="https://script.google.com/macros/s/AKfycb.../exec"
                  value={webhookDraft}
                  onChange={(e) => setWebhookDraft(e.target.value)}
                  className="w-full rounded-xl border border-[#25523C] bg-[#07110D] px-3.5 py-2.5 font-mono text-xs text-white outline-none focus:border-[#FDCB04]"
                />
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={async () => {
                      await updateIntegrations({ googleSheetWebhookUrl: webhookDraft });
                    }}
                    className="rounded-xl bg-[#FDCB04] px-4 py-2.5 text-xs font-bold text-[#07110D]"
                  >
                    Save Sheet Webhook URL
                  </button>
                  <button
                    type="button"
                    onClick={() => testGoogleSheetConnection(webhookDraft).catch(() => {})}
                    className="rounded-xl border border-[#3A9D23] bg-[#102B1C] px-4 py-2.5 text-xs font-bold text-[#6CE64E] hover:bg-[#173B27]"
                  >
                    Test Connection
                  </button>
                  <button
                    type="button"
                    disabled={syncingSheets}
                    onClick={async () => {
                      setSyncingSheets(true);
                      try {
                        await updateIntegrations({ googleSheetWebhookUrl: webhookDraft });
                        await syncAllGoogleSheets();
                      } catch {
                        // Toast already shown by ReclaimoContext
                      } finally {
                        setSyncingSheets(false);
                      }
                    }}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-[#3A9D23] px-4 py-2.5 text-xs font-bold text-white"
                  >
                    <RefreshCw className={`h-3.5 w-3.5 ${syncingSheets ? 'animate-spin' : ''}`} />
                    <span>{syncingSheets ? 'Syncing...' : 'Push All 7 Sheets Now'}</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Individual Named Sheet Viewer & Downloader */}
            <div className="rounded-xl border border-[#25523C] bg-[#0E2018] p-6 shadow-soft">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap gap-2">
                  {[
                    'Kitchen_Signups',
                    'Partner_Applications',
                    'Pickup_Requests',
                    'Contact_Inquiries',
                    'Issued_Certificates',
                    'Career_Applications',
                    'Aggregator_Applications',
                  ].map((sName) => (
                    <button
                      key={sName}
                      type="button"
                      onClick={() => setSelectedSheetName(sName)}
                      className={`rounded-xl px-3.5 py-2 text-xs font-bold transition ${
                        selectedSheetName === sName
                          ? 'bg-[#3A9D23] text-white'
                          : 'border border-[#25523C] bg-[#07110D] text-[#D7E6DC]'
                      }`}
                    >
                      {sName}
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={() =>
                    downloadCSVExcel(
                      `Reclaimo-${selectedSheetName}.csv`,
                      sheetPreviewData.headers,
                      sheetPreviewData.rows.map((r) => sheetPreviewData.headers.map((h) => r[h]))
                    )
                  }
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#FDCB04] px-3.5 py-2 text-xs font-bold text-[#07110D]"
                >
                  <FileSpreadsheet className="h-3.5 w-3.5" />
                  <span>Download {selectedSheetName}.csv</span>
                </button>
              </div>

              <div className="mt-4 overflow-x-auto">
                <table className="w-full min-w-[680px] text-left text-xs">
                  <thead>
                    <tr className="border-b border-[#25523C] bg-[#07110D] font-bold text-[#A4BEB0]">
                      {sheetPreviewData.headers.map((h) => (
                        <th key={h} className="px-3 py-2.5">
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#25523C]/50">
                    {sheetPreviewData.rows.map((row, idx) => (
                      <tr key={idx}>
                        {sheetPreviewData.headers.map((h) => (
                          <td key={h} className="px-3 py-2.5 text-[#D7E6DC]">
                            {String(row[h] ?? '')}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {sheetSyncLogs.length > 0 && (
                <div className="mt-6 border-t border-[#25523C] pt-4">
                  <p className="text-xs font-bold uppercase text-[#94B0A0]">
                    Recent Sheet Push Logs ({sheetSyncLogs.length})
                  </p>
                  <div className="mt-2 max-h-40 space-y-1.5 overflow-y-auto text-xs">
                    {sheetSyncLogs.slice(0, 8).map((log) => (
                      <div
                        key={log.id}
                        className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[#25523C]/50 bg-[#07110D] px-3 py-2"
                      >
                        <span className="text-[#D7E6DC]">
                          <strong className="text-white">{log.sheetName}</strong> • {log.recordId}
                        </span>
                        <span className="font-semibold text-[#6CE64E]">
                          {log.syncStatus} ({log.timestamp})
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* 7. FREE MESSAGING APIS & CONFIRMATIONS */}
        {activeTab === 'messaging' && (
          <div className="grid gap-6 lg:grid-cols-12">
            <div className="rounded-xl border border-[#25523C] bg-[#0E2018] p-6 shadow-soft lg:col-span-6">
              <h2 className="font-display text-lg font-bold text-white">
                Free Confirmation Messaging APIs
              </h2>
              <p className="mt-1 text-xs text-[#B8CEC0]">
                Add any free API key below so approving a pickup or partner automatically sends real Email, Telegram, or WhatsApp alerts (or use the instant WhatsApp button anytime for ₹0!).
              </p>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  updateIntegrations(apiDraft);
                }}
                className="mt-4 space-y-4 text-xs"
              >
                <div className="space-y-2.5 rounded-xl border border-[#25523C] bg-[#07110D] p-4">
                  <p className="font-bold text-[#FDCB04]">
                    1. Brevo Free Email API (300 Free Emails/Day)
                  </p>
                  <input
                    type="text"
                    placeholder="Brevo API Key (xkeysib-...)"
                    value={apiDraft.brevoApiKey}
                    onChange={(e) => setApiDraft({ ...apiDraft, brevoApiKey: e.target.value })}
                    className="w-full rounded-lg border border-[#25523C] bg-[#0E2018] px-3 py-2 font-mono text-white"
                  />
                  <input
                    type="email"
                    placeholder="Verified Sender Email"
                    value={apiDraft.brevoSenderEmail}
                    onChange={(e) => setApiDraft({ ...apiDraft, brevoSenderEmail: e.target.value })}
                    className="w-full rounded-lg border border-[#25523C] bg-[#0E2018] px-3 py-2 text-white"
                  />
                </div>

                <div className="space-y-2.5 rounded-xl border border-[#25523C] bg-[#07110D] p-4">
                  <p className="font-bold text-[#FDCB04]">
                    2. Telegram Bot API (100% Free Unlimited Instant Alerts)
                  </p>
                  <input
                    type="text"
                    placeholder="Bot Token (from @BotFather)"
                    value={apiDraft.telegramBotToken}
                    onChange={(e) => setApiDraft({ ...apiDraft, telegramBotToken: e.target.value })}
                    className="w-full rounded-lg border border-[#25523C] bg-[#0E2018] px-3 py-2 font-mono text-white"
                  />
                  <input
                    type="text"
                    placeholder="Chat ID / Group ID"
                    value={apiDraft.telegramChatId}
                    onChange={(e) => setApiDraft({ ...apiDraft, telegramChatId: e.target.value })}
                    className="w-full rounded-lg border border-[#25523C] bg-[#0E2018] px-3 py-2 font-mono text-white"
                  />
                </div>

                <div className="space-y-2.5 rounded-xl border border-[#25523C] bg-[#07110D] p-4">
                  <p className="font-bold text-[#FDCB04]">
                    3. CallMeBot Free WhatsApp API
                  </p>
                  <input
                    type="text"
                    placeholder="CallMeBot API Key"
                    value={apiDraft.callmebotApiKey}
                    onChange={(e) => setApiDraft({ ...apiDraft, callmebotApiKey: e.target.value })}
                    className="w-full rounded-lg border border-[#25523C] bg-[#0E2018] px-3 py-2 font-mono text-white"
                  />
                  <input
                    type="text"
                    placeholder="Default WhatsApp Phone (91XXXXXXXXXX)"
                    value={apiDraft.callmebotDefaultPhone}
                    onChange={(e) =>
                      setApiDraft({ ...apiDraft, callmebotDefaultPhone: e.target.value })
                    }
                    className="w-full rounded-lg border border-[#25523C] bg-[#0E2018] px-3 py-2 font-mono text-white"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full rounded-xl bg-[#3A9D23] py-3 text-xs font-bold text-white"
                >
                  Save Messaging API Credentials
                </button>
              </form>
            </div>

            <div className="space-y-6 lg:col-span-6">
              <div className="rounded-xl border border-[#25523C] bg-[#0E2018] p-6 shadow-soft">
                <h3 className="font-display text-lg font-bold text-white">
                  Send Manual Confirmation Message
                </h3>
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    adminBroadcastMessage(alertForm);
                  }}
                  className="mt-4 space-y-3"
                >
                  <select
                    value={alertForm.targetKitchenId}
                    onChange={(e) =>
                      setAlertForm({ ...alertForm, targetKitchenId: e.target.value })
                    }
                    className="w-full rounded-xl border border-[#25523C] bg-[#07110D] px-3 py-2.5 text-sm text-white"
                  >
                    {kitchens.map((k) => (
                      <option key={k.id} value={k.id}>
                        {k.name} ({k.contact})
                      </option>
                    ))}
                  </select>
                  <input
                    type="text"
                    value={alertForm.title}
                    onChange={(e) => setAlertForm({ ...alertForm, title: e.target.value })}
                    className="w-full rounded-xl border border-[#25523C] bg-[#07110D] px-3 py-2.5 text-sm text-white"
                  />
                  <textarea
                    rows="3"
                    value={alertForm.message}
                    onChange={(e) => setAlertForm({ ...alertForm, message: e.target.value })}
                    className="w-full rounded-xl border border-[#25523C] bg-[#07110D] px-3 py-2.5 text-sm text-white"
                  />
                  <button
                    type="submit"
                    className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#FDCB04] py-3 text-xs font-extrabold text-[#07110D]"
                  >
                    <BellRing className="h-4 w-4" />
                    <span>Send Confirmation Now</span>
                  </button>
                </form>
              </div>

              <div className="rounded-xl border border-[#25523C] bg-[#0E2018] p-6 shadow-soft">
                <h3 className="font-display text-base font-bold text-white">
                  Confirmation Dispatch Log ({messageLogs.length})
                </h3>
                <div className="mt-3 max-h-64 space-y-2.5 overflow-y-auto text-xs">
                  {messageLogs.length === 0 ? (
                    <p className="text-[#94B0A0]">Approve a pickup or partner to see live logs.</p>
                  ) : (
                    messageLogs.map((m) => (
                      <div key={m.id} className="rounded-xl border border-[#25523C]/50 bg-[#07110D] p-3">
                        <div className="flex items-center justify-between gap-2">
                          <strong className="text-white">{m.subject}</strong>
                          <span className="font-semibold text-[#6CE64E]">{m.deliveryStatus}</span>
                        </div>
                        <p className="mt-1 text-[#C4D6CA]">{m.message}</p>
                        <div className="mt-2 flex items-center justify-between text-[11px] text-[#94B0A0]">
                          <span>{m.channel}</span>
                          {m.waDirectUrl && (
                            <a
                              href={m.waDirectUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="font-bold text-[#6CE64E] hover:underline"
                            >
                              Send via WhatsApp →
                            </a>
                          )}
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* 8. CAREERS & HIRING VACANCY MANAGEMENT */}
        {activeTab === 'careers' && (
          <div className="space-y-6">
            <div className="grid gap-6 lg:grid-cols-12">
              {/* Post New Hiring Vacancy */}
              <div className="rounded-xl border border-[#3A9D23]/60 bg-[#0E2018] p-6 shadow-soft lg:col-span-5">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#FDCB04]">
                  <Briefcase className="h-4 w-4 text-[#6CE64E]" />
                  <span>Admin Hiring Post Controls</span>
                </div>
                <h2 className="mt-1 font-display text-xl font-bold text-white">
                  Post a New Career Vacancy
                </h2>
                <p className="mt-1 text-xs text-[#A4BEB0]">
                  Vacancies posted here publish live on /#/careers immediately for candidates to apply.
                </p>

                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    if (!jobForm.title.trim() || !jobForm.summary.trim()) return;
                    await adminAddCareerOpening(jobForm);
                    setJobForm({
                      title: '',
                      department: 'Field Operations',
                      location: 'Pan-India',
                      type: 'Full-Time',
                      experience: '1–3 Years',
                      summary: '',
                    });
                  }}
                  className="mt-4 space-y-3"
                >
                  <div>
                    <label className="mb-1 block text-xs font-bold text-[#D7E6DC]">
                      Job Title / Role Name *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Regional Biofuel Logistics Supervisor"
                      value={jobForm.title}
                      onChange={(e) => setJobForm({ ...jobForm, title: e.target.value })}
                      className="w-full rounded-xl border border-[#25523C] bg-[#07110D] px-3.5 py-2.5 text-sm text-white placeholder-[#7C9889]"
                    />
                  </div>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <div>
                      <label className="mb-1 block text-xs font-bold text-[#D7E6DC]">Department</label>
                      <input
                        type="text"
                        required
                        placeholder="Field Operations"
                        value={jobForm.department}
                        onChange={(e) => setJobForm({ ...jobForm, department: e.target.value })}
                        className="w-full rounded-xl border border-[#25523C] bg-[#07110D] px-3.5 py-2.5 text-sm text-white"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-bold text-[#D7E6DC]">City / Location</label>
                      <input
                        type="text"
                        required
                        placeholder="Varanasi / Pan-India"
                        value={jobForm.location}
                        onChange={(e) => setJobForm({ ...jobForm, location: e.target.value })}
                        className="w-full rounded-xl border border-[#25523C] bg-[#07110D] px-3.5 py-2.5 text-sm text-white"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-bold text-[#D7E6DC]">Type</label>
                      <select
                        value={jobForm.type}
                        onChange={(e) => setJobForm({ ...jobForm, type: e.target.value })}
                        className="w-full rounded-xl border border-[#25523C] bg-[#07110D] px-3.5 py-2.5 text-sm text-white"
                      >
                        <option>Full-Time</option>
                        <option>Part-Time</option>
                        <option>Contract / Field</option>
                        <option>Internship</option>
                      </select>
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-bold text-[#D7E6DC]">Experience</label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. 2–4 Years"
                        value={jobForm.experience}
                        onChange={(e) => setJobForm({ ...jobForm, experience: e.target.value })}
                        className="w-full rounded-xl border border-[#25523C] bg-[#07110D] px-3.5 py-2.5 text-sm text-white"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-bold text-[#D7E6DC]">
                      Role Description / Responsibilities *
                    </label>
                    <textarea
                      rows="3"
                      required
                      placeholder="Describe responsibilities, city coverage, and qualifications..."
                      value={jobForm.summary}
                      onChange={(e) => setJobForm({ ...jobForm, summary: e.target.value })}
                      className="w-full rounded-xl border border-[#25523C] bg-[#07110D] p-3 text-sm text-white placeholder-[#7C9889]"
                    />
                  </div>
                  <button
                    type="submit"
                    className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#FDCB04] py-3 text-sm font-extrabold text-[#07110D] hover:bg-[#E5B600]"
                  >
                    <Plus className="h-4 w-4" />
                    <span>Publish Vacancy Live on Website</span>
                  </button>
                </form>
              </div>

              {/* Manage Live Vacancies */}
              <div className="rounded-xl border border-[#25523C] bg-[#0E2018] p-6 shadow-soft lg:col-span-7">
                <h3 className="font-display text-lg font-bold text-white">
                  Managed Hiring Vacancies ({careerOpenings.length})
                </h3>
                <p className="mt-1 text-xs text-[#A4BEB0]">
                  Pause/Close any opening anytime or delete old listings. Changes reflect instantly on /#/careers.
                </p>

                <div className="mt-4 max-h-[520px] space-y-3 overflow-y-auto pr-1">
                  {careerOpenings.map((job) => (
                    <div
                      key={job.id}
                      className="rounded-xl border border-[#25523C] bg-[#07110D] p-4 text-xs"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-mono font-bold text-[#FDCB04]">{job.id}</span>
                            <span
                              className={`rounded-full px-2.5 py-0.5 font-bold ${
                                job.status === 'Open'
                                  ? 'bg-[#102B1C] text-[#6CE64E]'
                                  : 'bg-red-950 text-red-300'
                              }`}
                            >
                              {job.status}
                            </span>
                            <span className="text-[#94B0A0]">{job.department}</span>
                          </div>
                          <h4 className="mt-1.5 font-display text-base font-bold text-white">
                            {job.title}
                          </h4>
                          <p className="mt-0.5 text-[#B8CEC0]">
                            {job.location} • {job.type} • {job.experience}
                          </p>
                        </div>

                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() =>
                              adminUpdateCareerOpening(job.id, {
                                status: job.status === 'Open' ? 'Closed' : 'Open',
                              })
                            }
                            className="rounded-lg border border-[#25523C] bg-[#0E2018] px-3 py-1.5 font-bold text-[#FDCB04] hover:border-[#FDCB04]"
                          >
                            {job.status === 'Open' ? 'Close Role' : 'Reopen Role'}
                          </button>
                          <button
                            type="button"
                            onClick={() => adminDeleteCareerOpening(job.id)}
                            aria-label={`Delete ${job.title}`}
                            className="rounded-lg border border-red-500/40 bg-red-950/60 p-1.5 text-red-300 hover:bg-red-900"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                      <p className="mt-2 text-[#94B0A0]">{job.summary}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Incoming Candidate Applications */}
            <div className="rounded-xl border border-[#25523C] bg-[#0E2018] p-6 shadow-soft">
              <h3 className="font-display text-lg font-bold text-white">
                Incoming Candidate Applications ({careerApps.length})
              </h3>
              <p className="mt-1 text-xs text-[#A4BEB0]">
                Submitted from /#/careers and automatically synced to the Career_Applications Google Sheet tab.
              </p>
              {careerApps.length === 0 ? (
                <p className="mt-4 rounded-xl border border-[#25523C] bg-[#07110D] p-4 text-xs text-[#94B0A0]">
                  No job applications submitted yet.
                </p>
              ) : (
                <div className="mt-4 grid gap-3 md:grid-cols-2">
                  {careerApps.map((app) => (
                    <div
                      key={app.id}
                      className="rounded-xl border border-[#25523C] bg-[#07110D] p-4 text-xs"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-mono font-bold text-[#FDCB04]">{app.id}</span>
                        <span className="rounded-full bg-[#102B1C] px-2.5 py-0.5 font-bold text-[#6CE64E]">
                          {app.roleTitle}
                        </span>
                      </div>
                      <h4 className="mt-2 font-display text-base font-bold text-white">
                        {app.fullName}
                      </h4>
                      <p className="text-[#B8CEC0]">
                        {app.phone} • {app.email} • {app.cityState || app.city || 'Pan-India'} ({app.experience || app.experienceYears || '—'})
                      </p>
                      {(app.resumeName || app.portfolioUrl) && (
                        <p className="mt-1 text-[11px] text-[#6CE64E]">
                          {app.resumeName ? `Resume: ${app.resumeName}` : ''}
                          {app.resumeName && app.portfolioUrl ? ' • ' : ''}
                          {app.portfolioUrl ? app.portfolioUrl : ''}
                        </p>
                      )}
                      {(app.coverNote || app.note) && (
                        <p className="mt-1.5 text-[#94B0A0]">{app.coverNote || app.note}</p>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* 8B. EMPLOYEES / FIELD STAFF */}
        {activeTab === 'employees' && (
          <div className="space-y-6">
            <div className="grid gap-6 lg:grid-cols-12">
              <div className="rounded-xl border border-[#25523C] bg-[#0E2018] p-6 shadow-soft lg:col-span-4">
                <h2 className="font-display text-lg font-bold text-white">
                  Add Field Staff / Chemist
                </h2>
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (!empForm.name.trim()) return;
                    adminAddEmployee(empForm);
                    setEmpForm({
                      name: '',
                      role: 'Collection Executive',
                      zone: 'Pan-India Regional Hub',
                      vehicle: 'UP65 TA 2201',
                      phone: '',
                      status: 'Active',
                    });
                  }}
                  className="mt-4 space-y-3"
                >
                  <input
                    type="text"
                    required
                    placeholder="Full Name"
                    value={empForm.name}
                    onChange={(e) => setEmpForm({ ...empForm, name: e.target.value })}
                    className="w-full rounded-xl border border-[#25523C] bg-[#07110D] px-3.5 py-2.5 text-sm text-white placeholder-[#7C9889]"
                  />
                  <input
                    type="text"
                    placeholder="Role"
                    value={empForm.role}
                    onChange={(e) => setEmpForm({ ...empForm, role: e.target.value })}
                    className="w-full rounded-xl border border-[#25523C] bg-[#07110D] px-3.5 py-2.5 text-sm text-white"
                  />
                  <input
                    type="text"
                    placeholder="City / State Zone (Pan-India)"
                    value={empForm.zone}
                    onChange={(e) => setEmpForm({ ...empForm, zone: e.target.value })}
                    className="w-full rounded-xl border border-[#25523C] bg-[#07110D] px-3.5 py-2.5 text-sm text-white"
                  />
                  <input
                    type="text"
                    placeholder="Vehicle / Lab ID"
                    value={empForm.vehicle}
                    onChange={(e) => setEmpForm({ ...empForm, vehicle: e.target.value })}
                    className="w-full rounded-xl border border-[#25523C] bg-[#07110D] px-3.5 py-2.5 text-sm text-white"
                  />
                  <input
                    type="tel"
                    placeholder="Phone"
                    value={empForm.phone}
                    onChange={(e) => setEmpForm({ ...empForm, phone: e.target.value })}
                    className="w-full rounded-xl border border-[#25523C] bg-[#07110D] px-3.5 py-2.5 text-sm text-white placeholder-[#7C9889]"
                  />
                  <button
                    type="submit"
                    className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-[#3A9D23] py-3 text-sm font-bold text-white"
                  >
                    <Plus className="h-4 w-4" />
                    <span>Add Employee</span>
                  </button>
                </form>
              </div>

              <div className="rounded-xl border border-[#25523C] bg-[#0E2018] p-6 shadow-soft lg:col-span-8">
                <h3 className="font-display text-lg font-bold text-white">
                  Active Pan-India Operations Staff ({employees.length})
                </h3>
                <div className="mt-4 grid gap-3 sm:grid-cols-2">
                  {employees.map((e) => (
                    <div
                      key={e.id}
                      className="rounded-xl border border-[#25523C] bg-[#07110D] p-4 text-xs"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-mono font-bold text-[#94B0A0]">{e.id}</span>
                        <span className="rounded-full bg-[#102B1C] px-2.5 py-0.5 font-bold text-[#6CE64E]">
                          {e.status}
                        </span>
                      </div>
                      <h4 className="mt-2 font-display text-base font-bold text-white">{e.name}</h4>
                      <p className="font-semibold text-[#FDCB04]">{e.role}</p>
                      <p className="mt-1 text-[#B8CEC0]">
                        Zone: {e.zone} • {e.vehicle}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* 9. REPORTS & ANALYTICS */}
        {activeTab === 'analytics' && (
          <div className="rounded-xl border border-[#25523C] bg-[#0E2018] p-6 shadow-soft">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-display text-xl font-bold text-white">
                  Master Collection Reports &amp; Analytics
                </h2>
                <p className="text-xs text-[#A4BEB0]">
                  Real-time collection aggregation across Pan-India hospitality corridors
                </p>
              </div>
              <button
                type="button"
                onClick={() =>
                  downloadCSVExcel(
                    'Reclaimo-Master-Collections-Report.csv',
                    ['Pickup ID', 'Kitchen ID', 'Restaurant', 'Date', 'Qty (L)', 'Internal Rate (INR)', 'Status'],
                    pickups.map((p) => [
                      p.id,
                      p.kitchenId,
                      p.restaurantName,
                      p.displayDate,
                      p.quantity,
                      p.rate,
                      p.status,
                    ])
                  )
                }
                className="inline-flex items-center gap-2 rounded-xl bg-[#FDCB04] px-4 py-2.5 text-xs font-bold text-[#07110D]"
              >
                <FileSpreadsheet className="h-4 w-4" />
                <span>Download Master CSV Report</span>
              </button>
            </div>

            <div className="mt-6 grid gap-4 sm:grid-cols-3">
              <div className="rounded-xl border border-[#25523C] bg-[#07110D] p-5">
                <p className="text-xs font-bold text-[#A4BEB0]">Completed Pickups</p>
                <p className="mt-1 font-display text-3xl font-extrabold text-[#6CE64E]">
                  {pickups.filter((p) => p.status === 'Completed').length}
                </p>
              </div>
              <div className="rounded-xl border border-[#25523C] bg-[#07110D] p-5">
                <p className="text-xs font-bold text-[#A4BEB0]">Biodiesel Yield (~90%)</p>
                <p className="mt-1 font-display text-3xl font-extrabold text-white">
                  {Math.round(metrics.totalLiters * 0.9)} L B100
                </p>
              </div>
              <div className="rounded-xl border border-[#25523C] bg-[#07110D] p-5">
                <p className="text-xs font-bold text-[#A4BEB0]">Certificates Issued</p>
                <p className="mt-1 font-display text-3xl font-extrabold text-[#FDCB04]">
                  {metrics.certCount}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* 10. ADMIN PASSWORD SETUP & SITE PHONE/DIALER SETTINGS */}
        {activeTab === 'security' && (
          <div className="grid gap-6 lg:grid-cols-12">
            {/* Change Admin Password & Email */}
            <div className="rounded-xl border border-[#25523C] bg-[#0E2018] p-6 shadow-soft lg:col-span-6">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#6CE64E]">
                <KeyRound className="h-4 w-4" />
                <span>Admin Security Credentials</span>
              </div>
              <h2 className="mt-1 font-display text-xl font-bold text-white">
                Set / Change Admin Email &amp; Password
              </h2>
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  if (credForm.newPassword && credForm.newPassword !== credForm.confirmPassword) {
                    showToast('Password Mismatch', 'New password and confirm password do not match.', 'error');
                    return;
                  }
                  await changeAdminCredentials(credForm);
                  setCredForm((prev) => ({
                    ...prev,
                    currentPassword: '',
                    newPassword: '',
                    confirmPassword: '',
                  }));
                }}
                className="mt-4 space-y-3"
              >
                <div>
                  <label className="mb-1 block text-xs font-bold text-[#D7E6DC]">Admin Name</label>
                  <input
                    type="text"
                    required
                    value={credForm.newName}
                    onChange={(e) => setCredForm({ ...credForm, newName: e.target.value })}
                    className="w-full rounded-xl border border-[#25523C] bg-[#07110D] px-3.5 py-2.5 text-sm text-white"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold text-[#D7E6DC]">Admin Login Email</label>
                  <input
                    type="email"
                    required
                    placeholder="Enter email id"
                    value={credForm.newEmail}
                    onChange={(e) => setCredForm({ ...credForm, newEmail: e.target.value })}
                    className="w-full rounded-xl border border-[#25523C] bg-[#07110D] px-3.5 py-2.5 text-sm text-white placeholder-[#7C9889]"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold text-[#D7E6DC]">
                    Current Admin Password *
                  </label>
                  <input
                    type="password"
                    required
                    placeholder="Enter current password to confirm"
                    value={credForm.currentPassword}
                    onChange={(e) => setCredForm({ ...credForm, currentPassword: e.target.value })}
                    className="w-full rounded-xl border border-[#25523C] bg-[#07110D] px-3.5 py-2.5 text-sm text-white placeholder-[#7C9889]"
                  />
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-xs font-bold text-[#D7E6DC]">
                      New Password (min 6 chars)
                    </label>
                    <input
                      type="password"
                      minLength={6}
                      placeholder="Leave blank to keep same"
                      value={credForm.newPassword}
                      onChange={(e) => setCredForm({ ...credForm, newPassword: e.target.value })}
                      className="w-full rounded-xl border border-[#25523C] bg-[#07110D] px-3.5 py-2.5 text-sm text-white placeholder-[#7C9889]"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-bold text-[#D7E6DC]">
                      Confirm New Password
                    </label>
                    <input
                      type="password"
                      placeholder="Re-enter new password"
                      value={credForm.confirmPassword}
                      onChange={(e) => setCredForm({ ...credForm, confirmPassword: e.target.value })}
                      className="w-full rounded-xl border border-[#25523C] bg-[#07110D] px-3.5 py-2.5 text-sm text-white placeholder-[#7C9889]"
                    />
                  </div>
                </div>
                <button
                  type="submit"
                  className="w-full rounded-xl bg-[#FDCB04] py-3 text-sm font-bold text-[#07110D]"
                >
                  Save New Admin Credentials
                </button>
              </form>
            </div>

            {/* Site Phone Dialer & Contact Settings */}
            <div className="rounded-xl border border-[#25523C] bg-[#0E2018] p-6 shadow-soft lg:col-span-6">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#6CE64E]">
                <ShieldCheck className="h-4 w-4" />
                <span>Live Website Dialer &amp; Contact Settings</span>
              </div>
              <h2 className="mt-1 font-display text-xl font-bold text-white">
                Phone Number (Direct Call Dialer) &amp; Office Info
              </h2>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  updateSiteSettings(siteDraft);
                }}
                className="mt-4 space-y-3"
              >
                <div>
                  <label className="mb-1 block text-xs font-bold text-[#D7E6DC]">
                    Dispatch Phone Number (Opens directly in Phone Dialer on &quot;Call Now&quot;)
                  </label>
                  <input
                    type="text"
                    required
                    value={siteDraft.phoneDisplay}
                    onChange={(e) => setSiteDraft({ ...siteDraft, phoneDisplay: e.target.value })}
                    className="w-full rounded-xl border border-[#25523C] bg-[#07110D] px-3.5 py-2.5 text-sm font-bold text-white"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold text-[#D7E6DC]">
                    WhatsApp Number (Country code without +)
                  </label>
                  <input
                    type="text"
                    required
                    value={siteDraft.whatsappNumber}
                    onChange={(e) => setSiteDraft({ ...siteDraft, whatsappNumber: e.target.value })}
                    className="w-full rounded-xl border border-[#25523C] bg-[#07110D] px-3.5 py-2.5 text-sm text-white"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold text-[#D7E6DC]">
                    Dispatch Email
                  </label>
                  <input
                    type="email"
                    required
                    value={siteDraft.email}
                    onChange={(e) => setSiteDraft({ ...siteDraft, email: e.target.value })}
                    className="w-full rounded-xl border border-[#25523C] bg-[#07110D] px-3.5 py-2.5 text-sm text-white"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold text-[#D7E6DC]">
                    Pan-India Dispatch Office Address
                  </label>
                  <input
                    type="text"
                    required
                    value={siteDraft.officeAddress}
                    onChange={(e) => setSiteDraft({ ...siteDraft, officeAddress: e.target.value })}
                    className="w-full rounded-xl border border-[#25523C] bg-[#07110D] px-3.5 py-2.5 text-sm text-white"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold text-[#D7E6DC]">
                    Internal Settlement Benchmark
                  </label>
                  <input
                    type="number"
                    required
                    value={siteDraft.defaultRatePerLitre}
                    onChange={(e) =>
                      setSiteDraft({ ...siteDraft, defaultRatePerLitre: Number(e.target.value) })
                    }
                    className="w-full rounded-xl border border-[#25523C] bg-[#07110D] px-3.5 py-2.5 text-sm font-bold text-white"
                  />
                </div>
                <button
                  type="submit"
                  className="w-full rounded-xl bg-[#3A9D23] py-3 text-sm font-bold text-white"
                >
                  Update Live Site Settings
                </button>
              </form>
            </div>
          </div>
        )}
      </div>

      <RazorpayModal
        isOpen={Boolean(rzpInvoice)}
        onClose={() => setRzpInvoice(null)}
        amount={rzpInvoice?.amount || 0}
        title={rzpInvoice ? `${rzpInvoice.restaurantName} (${rzpInvoice.id})` : ''}
        subtitle="UCO Settlement Payout"
        mode="payout"
        onSuccess={(ref) => {
          if (rzpInvoice) adminPayInvoice(rzpInvoice.id, ref);
        }}
      />
    </div>
  );
}
