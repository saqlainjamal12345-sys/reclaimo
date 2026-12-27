import { getDb, saveDb } from '../lib/store.js';

export const SHEET_SCHEMAS = {
  Kitchen_Signups: [
    'Kitchen ID',
    'Restaurant Name',
    'Owner Name',
    'Mobile Number',
    'Email',
    'Location',
    'GST No',
    'Rate (INR/L)',
    'Status',
    'Joined Date',
  ],
  Partner_Applications: [
    'Application ID',
    'Restaurant Name',
    'Owner Name',
    'Mobile Number',
    'Email',
    'Area / City',
    'Est. Monthly Volume',
    'FSSAI No',
    'Approval Status',
    'Submitted At',
  ],
  Pickup_Requests: [
    'Pickup ID',
    'Kitchen ID',
    'Restaurant Name',
    'Owner Name',
    'Mobile Number',
    'Address',
    'Pickup Date',
    'Quantity (L)',
    'Rate (INR/L)',
    'Status',
    'Driver',
    'Remarks',
  ],
  Contact_Inquiries: [
    'Query ID',
    'From',
    'Phone Number',
    'Subject',
    'Message',
    'Status',
    'Timestamp',
  ],
  Issued_Certificates: [
    'Certificate ID',
    'Certificate Type',
    'Kitchen ID',
    'Restaurant Name',
    'Location',
    'Period',
    'Litres Diverted',
    'CO2 Saved (kg)',
    'Issue Date',
  ],
  Career_Applications: [
    'Application ID',
    'Candidate Name',
    'Email',
    'Phone Number',
    'Role Applied',
    'Preferred City / State',
    'Experience',
    'Resume / Portfolio',
    'Applied At',
  ],
  Aggregator_Applications: [
    'Application ID',
    'Name',
    'Phone Number',
    'Place',
    'Status',
    'Submitted At',
  ],
};

export function formatSheetRow(sheetName, item) {
  switch (sheetName) {
    case 'Kitchen_Signups':
      return {
        'Kitchen ID': item.id,
        'Restaurant Name': item.name,
        'Owner Name': item.ownerName || 'Kitchen Owner',
        'Mobile Number': item.contact,
        Email: item.email || '',
        Location: item.location,
        'GST No': item.gst || '',
        'Rate (INR/L)': item.currentRate,
        Status: item.status,
        'Joined Date': item.joinedDate,
      };
    case 'Partner_Applications':
      return {
        'Application ID': item.id,
        'Restaurant Name': item.restaurantName,
        'Owner Name': item.ownerName,
        'Mobile Number': item.phone,
        Email: item.email || '',
        'Area / City': item.area,
        'Est. Monthly Volume': item.monthlyVolume,
        'FSSAI No': item.fssaiNo || '',
        'Approval Status': item.status,
        'Submitted At': item.submittedAt,
      };
    case 'Pickup_Requests':
      return {
        'Pickup ID': item.id,
        'Kitchen ID': item.kitchenId,
        'Restaurant Name': item.restaurantName,
        'Owner Name': item.ownerName || '',
        'Mobile Number': item.mobile,
        Address: item.address,
        'Pickup Date': item.displayDate || item.pickupDate,
        'Quantity (L)': item.quantity,
        'Rate (INR/L)': item.rate,
        Status: item.status,
        Driver: item.driverName || '',
        Remarks: item.remarks || '',
      };
    case 'Contact_Inquiries':
      return {
        'Query ID': item.id,
        From: item.from,
        'Phone Number': item.phone,
        Subject: item.subject || '',
        Message: item.message,
        Status: item.status,
        Timestamp: item.date,
      };
    case 'Issued_Certificates':
      return {
        'Certificate ID': item.id,
        'Certificate Type': item.type,
        'Kitchen ID': item.kitchenId,
        'Restaurant Name': item.restaurantName,
        Location: item.location,
        Period: item.period,
        'Litres Diverted': item.litersDiverted,
        'CO2 Saved (kg)': item.co2SavedKg,
        'Issue Date': item.issueDate,
      };
    case 'Career_Applications':
      return {
        'Application ID': item.id,
        'Candidate Name': item.fullName,
        Email: item.email,
        'Phone Number': item.phone,
        'Role Applied': item.roleTitle,
        'Preferred City / State': item.cityState,
        Experience: item.experience,
        'Resume / Portfolio': item.resumeName || item.portfolioUrl || '',
        'Applied At': item.appliedAt,
      };
    case 'Aggregator_Applications':
      return {
        'Application ID': item.id,
        Name: item.name,
        'Phone Number': item.number,
        Place: item.place,
        Status: item.status,
        'Submitted At': item.submittedAt || item.joinedDate || '',
      };
    default:
      return item;
  }
}

export async function pushRowToGoogleSheet(sheetName, rowObj, recordId) {
  const db = getDb();
  const webhookUrl = (db.integrations?.googleSheetWebhookUrl || '').trim();
  const headers = SHEET_SCHEMAS[sheetName] || Object.keys(rowObj);

  const logEntry = {
    id: `GS-${Date.now()}-${Math.floor(Math.random() * 999)}`,
    sheetName,
    recordId: String(recordId || ''),
    syncStatus: webhookUrl ? 'Syncing' : 'Queued (Paste Webhook URL)',
    details: '',
    row: rowObj,
    timestamp: new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' }),
  };

  if (webhookUrl) {
    try {
      const response = await fetch(webhookUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sheetName, headers, row: rowObj }),
        redirect: 'follow',
      });
      const text = await response.text();
      let parsed = null;
      try {
        parsed = JSON.parse(text);
      } catch {
        // Non-JSON response
      }
      const isHtmlAuth = text.includes('ServiceLogin') || text.includes('accounts.google.com');
      if (response.ok && !isHtmlAuth && (parsed === null || parsed.ok !== false)) {
        logEntry.syncStatus = 'Synced Live';
        logEntry.details = `${parsed?.mode === 'updated' ? 'Updated' : 'Appended'} in tab "${sheetName}"`;
      } else {
        logEntry.syncStatus = 'Webhook Error';
        logEntry.details = parsed?.error || (isHtmlAuth ? 'Google Auth required (set Who has access: Anyone)' : `HTTP ${response.status}`);
      }
    } catch (err) {
      logEntry.syncStatus = 'Webhook Error';
      logEntry.details = err?.message || 'Network failure';
    }
  } else {
    logEntry.details = `Stored locally under "${sheetName}". Add Google Apps Script URL in Admin to auto-push.`;
  }

  db.sheetSyncLogs = [logEntry, ...(db.sheetSyncLogs || [])].slice(0, 120);
  saveDb(db);
  return logEntry;
}

export function buildSheetRowsFromDb(sheetName) {
  const db = getDb();
  switch (sheetName) {
    case 'Kitchen_Signups':
      return db.kitchens.map((k) => formatSheetRow('Kitchen_Signups', k));
    case 'Partner_Applications':
      return db.partnerApplications.map((a) => formatSheetRow('Partner_Applications', a));
    case 'Pickup_Requests':
      return db.pickups.map((p) => formatSheetRow('Pickup_Requests', p));
    case 'Contact_Inquiries':
      return db.contactQueries.map((q) => formatSheetRow('Contact_Inquiries', q));
    case 'Issued_Certificates':
      return db.certificates.map((c) => formatSheetRow('Issued_Certificates', c));
    case 'Career_Applications':
      return (db.careerApplications || []).map((c) => formatSheetRow('Career_Applications', c));
    case 'Aggregator_Applications': {
      const pendingOrReviewed = (db.aggregatorApplications || []).map((a) =>
        formatSheetRow('Aggregator_Applications', a)
      );
      if (pendingOrReviewed.length > 0) return pendingOrReviewed;
      return (db.aggregators || []).map((a) => formatSheetRow('Aggregator_Applications', a));
    }
    default:
      return [];
  }
}

export async function testGoogleSheetWebhook(customUrl = null) {
  const db = getDb();
  const webhookUrl = String(customUrl ?? db.integrations?.googleSheetWebhookUrl ?? '').trim();
  if (!webhookUrl) {
    return { ok: false, status: 0, error: 'Please paste your Google Apps Script Web App URL first.' };
  }
  if (!webhookUrl.includes('/exec')) {
    return {
      ok: false,
      status: 400,
      error: 'URL must end with /exec (Web App URL from Deploy -> New deployment -> Web app).',
    };
  }
  try {
    const resp = await fetch(webhookUrl, { method: 'GET', redirect: 'follow' });
    if (resp.status === 401 || resp.status === 403) {
      return {
        ok: false,
        status: resp.status,
        error:
          'Google returned HTTP 401/403 Unauthorized! In Apps Script click Deploy -> Manage deployments -> Edit (pencil icon) -> set "Who has access" to "Anyone" (NOT "Only myself" or "Anyone with Google account"), then click Deploy.',
      };
    }
    const text = await resp.text();
    if (text.includes('accounts.google.com') || text.includes('ServiceLogin')) {
      return {
        ok: false,
        status: 401,
        error:
          'Google redirected to Sign-In! Your Apps Script is still restricted to "Only myself" or "Anyone with Google account". Click Deploy -> New deployment -> Web app -> set "Who has access" to "Anyone" (using a @gmail.com account) -> Deploy, and paste the NEW /exec URL.',
      };
    }
    let parsed = null;
    try {
      parsed = JSON.parse(text);
    } catch {
      // Non-JSON response
    }
    if (!resp.ok || !parsed?.ok) {
      return {
        ok: false,
        status: resp.status,
        error: text.includes('doGet')
          ? 'Apps Script is missing doGet(). Copy the updated Code.gs and click Deploy -> New deployment.'
          : 'Apps Script did not return JSON { ok: true }. Save Code.gs, click Deploy -> New deployment -> Who has access: Anyone, and paste the new URL.',
      };
    }
    return { ok: true, status: resp.status, message: 'Google Apps Script Bridge Connected & Publicly Accessible!' };
  } catch (err) {
    return { ok: false, status: 0, error: `Connection error: ${err?.message || 'Unknown error'}` };
  }
}

export async function syncAllSheetsNow(options = {}) {
  const db = getDb();
  const webhookUrl = (db.integrations?.googleSheetWebhookUrl || '').trim();
  if (!webhookUrl) {
    return { ok: false, error: 'Google Apps Script Web App URL is not configured yet.' };
  }

  const safeOffset = Math.max(0, Number(options?.offset) || 0);
  const rawLimit = options?.limit !== undefined && options?.limit !== null ? Number(options.limit) : null;
  const safeLimit = rawLimit && Number.isFinite(rawLimit) && rawLimit > 0 ? Math.floor(rawLimit) : null;
  const skipPreflight = Boolean(options?.skipPreflight) || safeOffset > 0;

  if (!skipPreflight) {
    const check = await testGoogleSheetWebhook(webhookUrl);
    if (!check.ok) {
      return { ok: false, syncedCount: 0, errors: 1, totalRows: 0, hasMore: false, nextOffset: null, error: check.error };
    }
  }

  const allEntries = [];
  for (const sheetName of Object.keys(SHEET_SCHEMAS)) {
    const rows = buildSheetRowsFromDb(sheetName);
    for (const rowObj of rows) {
      allEntries.push({ sheetName, rowObj, recordId: Object.values(rowObj)[0] });
    }
  }

  const totalRows = allEntries.length;
  const batch = safeLimit ? allEntries.slice(safeOffset, safeOffset + safeLimit) : allEntries.slice(safeOffset);

  let syncedCount = 0;
  let errors = 0;
  let lastError = '';

  for (const entry of batch) {
    const res = await pushRowToGoogleSheet(entry.sheetName, entry.rowObj, entry.recordId);
    if (res.syncStatus === 'Synced Live') {
      syncedCount += 1;
    } else {
      errors += 1;
      lastError = res.details || res.syncStatus;
      if (lastError.includes('401') || lastError.includes('403')) {
        return {
          ok: false,
          syncedCount,
          errors,
          totalRows,
          offset: safeOffset,
          processed: batch.length,
          nextOffset: null,
          hasMore: false,
          error:
            'Google returned HTTP 401/403! In Apps Script: Deploy -> Manage deployments -> Edit -> set "Who has access" to "Anyone" and Deploy.',
        };
      }
    }
  }

  const nextOffset = safeOffset + batch.length < totalRows ? safeOffset + batch.length : null;
  return {
    ok: errors === 0,
    syncedCount,
    errors,
    totalRows,
    offset: safeOffset,
    processed: batch.length,
    nextOffset,
    hasMore: nextOffset !== null,
    error: errors > 0 ? `Failed ${errors} row(s): ${lastError}` : '',
  };
}
