import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  useRef,
} from 'react';
import { siteConfig } from '../data/siteConfig';

const TOKEN_STORAGE_KEY = 'reclaimo_jwt_token';
const USER_STORAGE_KEY = 'reclaimo_auth_user';
const API_BASE = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/$/, '');

function apiUrl(url) {
  if (/^https?:\/\//i.test(url)) return url;
  return `${API_BASE}${url}`;
}

const ReclaimoContext = createContext(null);

async function apiRequest(url, options = {}, token = null) {
  const headers = {
    'Content-Type': 'application/json',
    ...(options.headers || {}),
  };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  const resp = await fetch(apiUrl(url), { ...options, headers });
  const data = await resp.json().catch(() => ({}));
  if (!resp.ok) {
    const fallbackMsg =
      (resp.status === 404 || resp.status === 405) && url.startsWith('/api/')
        ? 'Backend API route is not active on this host (HTTP ' + resp.status + '). Make sure Cloudflare Pages Functions (functions/api/[[route]].js) are deployed from Git or Wrangler CLI.'
        : `Request failed (${resp.status})`;
    const err = new Error(data.error || fallbackMsg);
    err.status = resp.status;
    throw err;
  }
  return data;
}

export function ReclaimoProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem(TOKEN_STORAGE_KEY) || '');
  const [authUser, setAuthUser] = useState(() => {
    try {
      const saved = localStorage.getItem(USER_STORAGE_KEY);
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const [siteSettings, setSiteSettings] = useState({
    phoneDisplay: siteConfig.contact.phoneDisplay,
    phoneTel: '+916207079618',
    whatsappNumber: siteConfig.contact.whatsappNumber,
    email: siteConfig.contact.email,
    supportEmail: siteConfig.contact.supportEmail,
    officeAddress: siteConfig.contact.officeAddress,
    defaultRatePerLitre: 35,
  });

  const [publicData, setPublicData] = useState({
    partners: [],
    aggregators: [],
    careerOpenings: null,
    certificates: [],
  });

  const [kitchenData, setKitchenData] = useState({
    kitchen: null,
    pickups: [],
    invoices: [],
    certificates: [],
    notifications: [],
  });

  const [adminData, setAdminData] = useState({
    admin: null,
    integrations: {},
    kitchens: [],
    partnerApplications: [],
    aggregators: [],
    aggregatorApplications: [],
    pickups: [],
    invoices: [],
    certificates: [],
    employees: [],
    notifications: [],
    contactQueries: [],
    careerApplications: [],
    careerOpenings: [],
    sheetSyncLogs: [],
    messageLogs: [],
    sheetSchemas: [],
  });

  const [toast, setToast] = useState(null);
  const [authErrorModal, setAuthErrorModal] = useState('');

  const showToast = useCallback((title, message = '', type = 'success') => {
    setToast({ id: Date.now(), title, message, type });
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 5000);
    return () => clearTimeout(t);
  }, [toast]);

  const persistAuth = useCallback((newToken, userObj) => {
    setToken(newToken || '');
    setAuthUser(userObj || null);
    if (newToken && userObj) {
      localStorage.setItem(TOKEN_STORAGE_KEY, newToken);
      localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(userObj));
    } else {
      localStorage.removeItem(TOKEN_STORAGE_KEY);
      localStorage.removeItem(USER_STORAGE_KEY);
    }
  }, []);

  const logout = useCallback(() => {
    persistAuth('', null);
    setKitchenData({
      kitchen: null,
      pickups: [],
      invoices: [],
      certificates: [],
      notifications: [],
    });
    setAdminData({
      admin: null,
      integrations: {},
      kitchens: [],
      partnerApplications: [],
      aggregators: [],
      aggregatorApplications: [],
      pickups: [],
      invoices: [],
      certificates: [],
      employees: [],
      notifications: [],
      contactQueries: [],
      careerApplications: [],
      careerOpenings: [],
      sheetSyncLogs: [],
      messageLogs: [],
      sheetSchemas: [],
    });
    showToast('Logged Out', 'Signed out cleanly.', 'info');
  }, [persistAuth, showToast]);

  const refreshPublicData = useCallback(async () => {
    try {
      const data = await apiRequest('/api/public/bootstrap');
      if (data.siteSettings) setSiteSettings(data.siteSettings);
      setPublicData({
        partners: data.partners || [],
        aggregators: data.aggregators || [],
        careerOpenings: Array.isArray(data.careerOpenings) ? data.careerOpenings : [],
        certificates: data.certificates || [],
      });
    } catch {
      // Backend might be restarting
    }
  }, []);

  const refreshKitchenData = useCallback(async () => {
    if (!token || authUser?.role !== 'kitchen') return;
    try {
      const data = await apiRequest('/api/kitchen/dashboard', {}, token);
      if (data.siteSettings) setSiteSettings(data.siteSettings);
      setKitchenData({
        kitchen: data.kitchen,
        pickups: data.pickups || [],
        invoices: data.invoices || [],
        certificates: data.certificates || [],
        notifications: data.notifications || [],
      });
    } catch (err) {
      if (err.status === 401) logout();
    }
  }, [token, authUser?.role, logout]);

  const refreshAdminData = useCallback(async () => {
    if (!token || authUser?.role !== 'admin') return;
    try {
      const data = await apiRequest('/api/admin/dashboard', {}, token);
      if (data.siteSettings) setSiteSettings(data.siteSettings);
      setAdminData(data);
    } catch (err) {
      if (err.status === 401) logout();
    }
  }, [token, authUser?.role, logout]);

  // Initial Load + Role Load
  useEffect(() => {
    refreshPublicData();
  }, [refreshPublicData]);

  useEffect(() => {
    if (authUser?.role === 'kitchen') refreshKitchenData();
    if (authUser?.role === 'admin') refreshAdminData();
  }, [authUser?.role, refreshKitchenData, refreshAdminData]);

  // Live Real-Time SSE Subscription
  const refreshRefs = useRef({ refreshPublicData, refreshKitchenData, refreshAdminData });
  refreshRefs.current = { refreshPublicData, refreshKitchenData, refreshAdminData };

  useEffect(() => {
    let es;
    let pollTimer;
    let errorCount = 0;

    const syncAll = () => {
      refreshRefs.current.refreshPublicData();
      refreshRefs.current.refreshKitchenData();
      refreshRefs.current.refreshAdminData();
    };

    const startPollingFallback = () => {
      if (!pollTimer) {
        pollTimer = setInterval(syncAll, 30000);
      }
    };

    if (typeof EventSource !== 'undefined') {
      es = new EventSource(apiUrl('/api/events'));
      es.addEventListener('connected', (ev) => {
        try {
          const info = JSON.parse(ev.data || '{}');
          if (info.serverless) {
            es.close();
            startPollingFallback();
          }
        } catch {
          // ignore
        }
      });
      es.addEventListener('update', syncAll);
      es.onerror = () => {
        errorCount += 1;
        if (errorCount >= 2) {
          es.close();
          startPollingFallback();
        }
      };
    } else {
      startPollingFallback();
    }

    return () => {
      if (es) es.close();
      if (pollTimer) clearInterval(pollTimer);
    };
  }, []);

  // =========================================================================
  // AUTH ACTIONS (STRICT CREDENTIAL VALIDATION + INVALID CREDENTIALS POPUP)
  // =========================================================================
  const handleAuthFailure = (err, credentialTitle = 'Invalid Credentials') => {
    const isServerIssue =
      !err?.status || err.status === 404 || err.status === 405 || err.status >= 500;
    const title = isServerIssue ? 'API Connection Error' : credentialTitle;
    setAuthErrorModal({ title, message: err.message });
    showToast(title, err.message, 'error');
  };

  const loginKitchenPassword = async (identifier, password) => {
    try {
      const data = await apiRequest('/api/auth/kitchen/login', {
        method: 'POST',
        body: JSON.stringify({ identifier, password }),
      });
      persistAuth(data.token, {
        role: 'kitchen',
        kitchenId: data.kitchen.id,
        name: data.kitchen.name,
      });
      showToast(`Welcome, ${data.kitchen.name}!`, `Logged in as ${data.kitchen.id}`);
      return data.kitchen;
    } catch (err) {
      handleAuthFailure(err, 'Invalid Credentials');
      throw err;
    }
  };

  const sendKitchenOtp = async (identifier) => {
    try {
      const data = await apiRequest('/api/auth/kitchen/send-otp', {
        method: 'POST',
        body: JSON.stringify({ identifier }),
      });
      showToast('OTP Sent', `Verification OTP: ${data.demoOtp} (valid 5 mins)`, 'info');
      return data;
    } catch (err) {
      handleAuthFailure(err, 'Account Not Found');
      throw err;
    }
  };

  const verifyKitchenOtp = async (identifier, otp) => {
    try {
      const data = await apiRequest('/api/auth/kitchen/verify-otp', {
        method: 'POST',
        body: JSON.stringify({ identifier, otp }),
      });
      persistAuth(data.token, {
        role: 'kitchen',
        kitchenId: data.kitchen.id,
        name: data.kitchen.name,
      });
      showToast(`Welcome, ${data.kitchen.name}!`, 'OTP verified successfully.');
      return data.kitchen;
    } catch (err) {
      handleAuthFailure(err, 'Invalid OTP');
      throw err;
    }
  };

  const registerKitchen = async (form) => {
    try {
      const data = await apiRequest('/api/auth/kitchen/signup', {
        method: 'POST',
        body: JSON.stringify(form),
      });
      persistAuth(data.token, {
        role: 'kitchen',
        kitchenId: data.kitchen.id,
        name: data.kitchen.name,
      });
      showToast(
        'Kitchen Account Created!',
        `Welcome ${data.kitchen.name} (${data.kitchen.id}). Synced to Admin & Google Sheets.`
      );
      return data.kitchen;
    } catch (err) {
      handleAuthFailure(err, 'Sign Up Failed');
      throw err;
    }
  };

  const resetKitchenPassword = async (identifier, otp, newPassword) => {
    try {
      const data = await apiRequest('/api/auth/kitchen/reset-password', {
        method: 'POST',
        body: JSON.stringify({ identifier, otp, newPassword }),
      });
      showToast('Password Updated', data.message);
      return data;
    } catch (err) {
      handleAuthFailure(err, 'Reset Failed');
      throw err;
    }
  };

  const loginAdmin = async (email, password) => {
    try {
      const data = await apiRequest('/api/admin/login', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      });
      persistAuth(data.token, {
        role: 'admin',
        name: data.admin.name,
        email: data.admin.email,
      });
      showToast('Admin Logged In', `Welcome ${data.admin.name}`);
      return data.admin;
    } catch (err) {
      handleAuthFailure(err, 'Invalid Admin Credentials');
      throw err;
    }
  };

  // =========================================================================
  // PUBLIC SUBMISSIONS
  // =========================================================================
  const verifyCertificateById = async (certId) => {
    const data = await apiRequest(`/api/certificates/verify/${encodeURIComponent(certId)}`);
    return data.certificate;
  };

  const submitPublicPickup = async (payload) => {
    const data = await apiRequest(
      '/api/pickups',
      {
        method: 'POST',
        body: JSON.stringify(payload),
      },
      token
    );
    await refreshKitchenData();
    showToast(
      `Pickup Request Sent (${data.pickup.id})`,
      'Submitted to Admin Panel & synced to Google Sheet (Pickup_Requests).'
    );
    return data.pickup;
  };

  const submitPartnerApplication = async (payload) => {
    const data = await apiRequest('/api/partners/apply', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    showToast(
      'Partner Application Sent!',
      `Request ${data.application.id} queued for Admin Approval & synced to Google Sheet.`
    );
    return data.application;
  };

  const submitContactQuery = async (payload) => {
    const data = await apiRequest('/api/contact', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    showToast('Inquiry Delivered', 'Saved to Admin Inbox & synced to Contact_Inquiries sheet.');
    return data.query;
  };

  const submitCareerApplication = async (payload) => {
    const data = await apiRequest('/api/careers/apply', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    showToast(
      `Application Submitted (${data.application.id})`,
      'Sent to Reclaimo Sustainable Energy HR & synced to Career_Applications sheet.'
    );
    return data.application;
  };

  const submitAggregatorApplication = async (payload) => {
    const data = await apiRequest('/api/aggregators/apply', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    showToast(
      `Aggregator Application Sent (${data.application.id})`,
      'Queued in Admin Panel & synced live to Aggregator_Applications Google Sheet.'
    );
    return data.application;
  };

  // =========================================================================
  // KITCHEN PORTAL ACTIONS
  // =========================================================================
  const updateKitchenProfile = async (updates) => {
    const data = await apiRequest(
      '/api/kitchen/profile',
      { method: 'PUT', body: JSON.stringify(updates) },
      token
    );
    await refreshKitchenData();
    showToast('Profile Updated', 'Synced across Reclaimo portals.');
    return data.kitchen;
  };

  const scheduleKitchenPickup = async (payload) => {
    const data = await apiRequest(
      '/api/kitchen/schedule',
      { method: 'POST', body: JSON.stringify(payload) },
      token
    );
    await refreshKitchenData();
    showToast(
      `Pickup Requested (${data.pickup.id})`,
      'Sent to Admin Panel for approval & confirmation.'
    );
    return data.pickup;
  };

  const markKitchenNotificationsRead = async () => {
    if (!token || authUser?.role !== 'kitchen') return;
    await apiRequest('/api/kitchen/notifications/read', { method: 'POST' }, token);
    refreshKitchenData();
  };

  const sendKitchenSupportQuery = async (message) => {
    const data = await apiRequest(
      '/api/kitchen/support',
      { method: 'POST', body: JSON.stringify({ message }) },
      token
    );
    showToast('Support Query Sent', 'Admin team notified in real time.');
    return data.query;
  };

  // =========================================================================
  // ADMIN PANEL ACTIONS
  // =========================================================================
  const changeAdminCredentials = async (payload) => {
    try {
      const data = await apiRequest(
        '/api/admin/change-credentials',
        { method: 'POST', body: JSON.stringify(payload) },
        token
      );
      persistAuth(data.token, {
        role: 'admin',
        name: data.admin.name,
        email: data.admin.email,
      });
      await refreshAdminData();
      showToast('Admin Password & Email Updated', 'New credentials saved securely.');
      return data.admin;
    } catch (err) {
      showToast('Update Failed', err.message, 'error');
      throw err;
    }
  };

  const updateSiteSettings = async (updates) => {
    const data = await apiRequest(
      '/api/admin/settings',
      { method: 'PUT', body: JSON.stringify(updates) },
      token
    );
    setSiteSettings(data.siteSettings);
    await refreshAdminData();
    showToast('Contact & Dialer Settings Saved', 'All Call Now buttons updated site-wide.');
  };

  const updateIntegrations = async (updates) => {
    await apiRequest(
      '/api/admin/integrations',
      { method: 'PUT', body: JSON.stringify(updates) },
      token
    );
    await refreshAdminData();
    showToast('Integrations Saved', 'Google Sheets & Messaging API settings updated.');
  };

  const previewGoogleSheet = async (sheetName) => {
    return apiRequest(`/api/admin/sheets/preview/${encodeURIComponent(sheetName)}`, {}, token);
  };

  const testGoogleSheetConnection = async (webhookUrl) => {
    try {
      const res = await apiRequest(
        '/api/admin/sheets/test',
        { method: 'POST', body: JSON.stringify({ webhookUrl }) },
        token
      );
      showToast('Google Sheet Connected!', res.message);
      return res;
    } catch (err) {
      showToast('Google Sheet Connection Error', err.message, 'error');
      throw err;
    }
  };

  const syncAllGoogleSheets = async () => {
    try {
      let offset = 0;
      let totalSynced = 0;
      let totalRows = 0;
      let hasMore = true;
      let lastRes = null;

      while (hasMore) {
        const res = await apiRequest(
          '/api/admin/sheets/sync-all',
          {
            method: 'POST',
            body: JSON.stringify({
              offset,
              limit: 12,
              skipPreflight: offset > 0,
            }),
          },
          token
        );
        lastRes = res;
        totalSynced += Number(res.syncedCount || 0);
        totalRows = Number(res.totalRows || totalSynced);
        hasMore = Boolean(res.hasMore && res.nextOffset !== null && res.nextOffset !== undefined);
        offset = hasMore ? Number(res.nextOffset) : 0;
      }

      await refreshAdminData();
      showToast('Google Sheets Synced!', `Pushed ${totalSynced} rows across all 7 sheets.`);
      return { ...(lastRes || {}), syncedCount: totalSynced, totalRows };
    } catch (err) {
      showToast('Google Sheet Sync Notice', err.message, 'error');
      throw err;
    }
  };

  const reviewPartnerApplication = async (appId, payload) => {
    const data = await apiRequest(
      `/api/admin/partners/${encodeURIComponent(appId)}/review`,
      { method: 'POST', body: JSON.stringify(payload) },
      token
    );
    await refreshAdminData();
    showToast(
      payload.action === 'approve' ? 'Partner Approved & Activated!' : 'Partner Application Rejected',
      data.msgLog?.channel || 'Confirmation dispatched.'
    );
    return data;
  };

  const reviewAggregatorApplication = async (appId, payload) => {
    const data = await apiRequest(
      `/api/admin/aggregators/${encodeURIComponent(appId)}/review`,
      { method: 'POST', body: JSON.stringify(payload) },
      token
    );
    await refreshAdminData();
    await refreshPublicData();
    showToast(
      payload.action === 'approve' ? 'Aggregator Approved & Live!' : 'Aggregator Application Rejected',
      data.msgLog?.channel || 'Aggregator directory updated.'
    );
    return data;
  };

  const reviewPickupRequest = async (pickupId, payload) => {
    const data = await apiRequest(
      `/api/admin/pickups/${encodeURIComponent(pickupId)}/review`,
      { method: 'POST', body: JSON.stringify(payload) },
      token
    );
    await refreshAdminData();
    showToast(
      payload.action === 'approve' ? `Pickup ${pickupId} Approved!` : `Pickup ${pickupId} Rejected`,
      `Confirmation logged (${data.msgLog?.channel || 'In-App'})`
    );
    return data;
  };

  const adminUpdatePickup = async (pickupId, updates) => {
    const data = await apiRequest(
      `/api/admin/pickups/${encodeURIComponent(pickupId)}`,
      { method: 'PATCH', body: JSON.stringify(updates) },
      token
    );
    await refreshAdminData();
    showToast('Pickup Updated Live', `${pickupId} synced to Kitchen Dashboard.`);
    return data.pickup;
  };

  const adminUpdateKitchen = async (kitchenId, updates) => {
    const data = await apiRequest(
      `/api/admin/kitchens/${encodeURIComponent(kitchenId)}`,
      { method: 'PATCH', body: JSON.stringify(updates) },
      token
    );
    await refreshAdminData();
    showToast('Kitchen Updated', 'Rate & status synced to Kitchen Dashboard.');
    return data.kitchen;
  };

  const adminPayInvoice = async (invoiceId, razorpayRef) => {
    const data = await apiRequest(
      `/api/admin/invoices/${encodeURIComponent(invoiceId)}/pay`,
      { method: 'POST', body: JSON.stringify({ razorpayRef }) },
      token
    );
    await refreshAdminData();
    showToast('RazorpayX Payout Settled', `${invoiceId} marked Paid.`);
    return data.invoice;
  };

  const adminIssueCertificate = async (payload) => {
    const data = await apiRequest(
      '/api/admin/certificates',
      { method: 'POST', body: JSON.stringify(payload) },
      token
    );
    await refreshAdminData();
    showToast(`Certificate Issued: ${data.certificate.id}`, 'Live on Verify & Google Sheets.');
    return data.certificate;
  };

  const adminAddEmployee = async (payload) => {
    const data = await apiRequest(
      '/api/admin/employees',
      { method: 'POST', body: JSON.stringify(payload) },
      token
    );
    await refreshAdminData();
    showToast('Staff Added', `${data.employee.name} added to Pan-India Fleet.`);
    return data.employee;
  };

  const adminAddCareerOpening = async (payload) => {
    const data = await apiRequest(
      '/api/admin/careers/openings',
      { method: 'POST', body: JSON.stringify(payload) },
      token
    );
    await refreshAdminData();
    await refreshPublicData();
    showToast('Hiring Vacancy Published!', `${data.opening.title} is now live on Careers page.`);
    return data.opening;
  };

  const adminUpdateCareerOpening = async (jobId, updates) => {
    const data = await apiRequest(
      `/api/admin/careers/openings/${encodeURIComponent(jobId)}`,
      { method: 'PATCH', body: JSON.stringify(updates) },
      token
    );
    await refreshAdminData();
    await refreshPublicData();
    showToast('Vacancy Updated', `${data.opening.title} (${data.opening.status}) synced live.`);
    return data.opening;
  };

  const adminDeleteCareerOpening = async (jobId) => {
    await apiRequest(
      `/api/admin/careers/openings/${encodeURIComponent(jobId)}`,
      { method: 'DELETE' },
      token
    );
    await refreshAdminData();
    await refreshPublicData();
    showToast('Vacancy Removed', `${jobId} removed from Careers page.`, 'info');
  };

  const adminUpdateQueryStatus = async (queryId, status) => {
    const data = await apiRequest(
      `/api/admin/queries/${encodeURIComponent(queryId)}`,
      { method: 'PATCH', body: JSON.stringify({ status }) },
      token
    );
    await refreshAdminData();
    showToast('Inquiry Updated', `${queryId} marked ${data.query.status}.`);
    return data.query;
  };

  const adminBroadcastMessage = async (payload) => {
    const data = await apiRequest(
      '/api/admin/notifications/broadcast',
      { method: 'POST', body: JSON.stringify(payload) },
      token
    );
    await refreshAdminData();
    showToast('Confirmation Message Sent', data.msgLog?.channel || 'Delivered');
    return data.msgLog;
  };

  const resetDemoDatabase = async () => {
    if (authUser?.role === 'admin' && token) {
      await apiRequest('/api/admin/reset-demo', { method: 'POST' }, token);
      await refreshAdminData();
    }
    await refreshPublicData();
    showToast('Database Restored', 'Default Pan-India demo data restored.', 'info');
  };

  return (
    <ReclaimoContext.Provider
      value={{
        token,
        authUser,
        siteSettings,
        publicData,
        kitchenData,
        adminData,
        toast,
        dismissToast: () => setToast(null),
        authErrorModal,
        dismissAuthError: () => setAuthErrorModal(''),
        showToast,
        logout,
        loginKitchenPassword,
        sendKitchenOtp,
        verifyKitchenOtp,
        registerKitchen,
        resetKitchenPassword,
        loginAdmin,
        verifyCertificateById,
        submitPublicPickup,
        submitPartnerApplication,
        submitContactQuery,
        submitCareerApplication,
        submitAggregatorApplication,
        updateKitchenProfile,
        scheduleKitchenPickup,
        markKitchenNotificationsRead,
        sendKitchenSupportQuery,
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
        resetDemoDatabase,
      }}
    >
      {children}
    </ReclaimoContext.Provider>
  );
}

export function useReclaimo() {
  const ctx = useContext(ReclaimoContext);
  if (!ctx) throw new Error('useReclaimo must be used inside ReclaimoProvider');
  return ctx;
}
