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
      if (response.ok) {
        logEntry.syncStatus = 'Synced Live';
        logEntry.details = `Appended to tab "${sheetName}"`;
      } else {
        logEntry.syncStatus = 'Webhook Error';
        logEntry.details = `HTTP ${response.status}`;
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
      return db.kitchens.map((k) => ({
        'Kitchen ID': k.id,
        'Restaurant Name': k.name,
        'Owner Name': k.ownerName,
        'Mobile Number': k.contact,
        Email: k.email,
        Location: k.location,
        'GST No': k.gst || '',
        'Rate (INR/L)': k.currentRate,
        Status: k.status,
        'Joined Date': k.joinedDate,
      }));
    case 'Partner_Applications':
      return db.partnerApplications.map((a) => ({
        'Application ID': a.id,
        'Restaurant Name': a.restaurantName,
        'Owner Name': a.ownerName,
        'Mobile Number': a.phone,
        Email: a.email || '',
        'Area / City': a.area,
        'Est. Monthly Volume': a.monthlyVolume,
        'FSSAI No': a.fssaiNo || '',
        'Approval Status': a.status,
        'Submitted At': a.submittedAt,
      }));
    case 'Pickup_Requests':
      return db.pickups.map((p) => ({
        'Pickup ID': p.id,
        'Kitchen ID': p.kitchenId,
        'Restaurant Name': p.restaurantName,
        'Owner Name': p.ownerName || '',
        'Mobile Number': p.mobile,
        Address: p.address,
        'Pickup Date': p.displayDate || p.pickupDate,
        'Quantity (L)': p.quantity,
        'Rate (INR/L)': p.rate,
        Status: p.status,
        Driver: p.driverName || '',
        Remarks: p.remarks || '',
      }));
    case 'Contact_Inquiries':
      return db.contactQueries.map((q) => ({
        'Query ID': q.id,
        From: q.from,
        'Phone Number': q.phone,
        Subject: q.subject || '',
        Message: q.message,
        Status: q.status,
        Timestamp: q.date,
      }));
    case 'Issued_Certificates':
      return db.certificates.map((c) => ({
        'Certificate ID': c.id,
        'Certificate Type': c.type,
        'Kitchen ID': c.kitchenId,
        'Restaurant Name': c.restaurantName,
        Location: c.location,
        Period: c.period,
        'Litres Diverted': c.litersDiverted,
        'CO2 Saved (kg)': c.co2SavedKg,
        'Issue Date': c.issueDate,
      }));
    case 'Career_Applications':
      return (db.careerApplications || []).map((c) => ({
        'Application ID': c.id,
        'Candidate Name': c.fullName,
        Email: c.email,
        'Phone Number': c.phone,
        'Role Applied': c.roleTitle,
        'Preferred City / State': c.cityState,
        Experience: c.experience,
        'Resume / Portfolio': c.resumeName || c.portfolioUrl || '',
        'Applied At': c.appliedAt,
      }));
    case 'Aggregator_Applications': {
      const pendingOrReviewed = (db.aggregatorApplications || []).map((a) => ({
        'Application ID': a.id,
        Name: a.name,
        'Phone Number': a.number,
        Place: a.place,
        Status: a.status,
        'Submitted At': a.submittedAt,
      }));
      if (pendingOrReviewed.length > 0) return pendingOrReviewed;
      return (db.aggregators || []).map((a) => ({
        'Application ID': a.id,
        Name: a.name,
        'Phone Number': a.number,
        Place: a.place,
        Status: a.status,
        'Submitted At': a.joinedDate || '',
      }));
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

export async function syncAllSheetsNow() {
  const db = getDb();
  const webhookUrl = (db.integrations?.googleSheetWebhookUrl || '').trim();
  if (!webhookUrl) {
    return { ok: false, error: 'Google Apps Script Web App URL is not configured yet.' };
  }

  const check = await testGoogleSheetWebhook(webhookUrl);
  if (!check.ok) {
    return { ok: false, syncedCount: 0, errors: 1, error: check.error };
  }

  let syncedCount = 0;
  let errors = 0;
  let lastError = '';

  for (const sheetName of Object.keys(SHEET_SCHEMAS)) {
    const rows = buildSheetRowsFromDb(sheetName);
    for (const rowObj of rows) {
      const res = await pushRowToGoogleSheet(sheetName, rowObj, Object.values(rowObj)[0]);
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
            error:
              'Google returned HTTP 401/403! In Apps Script: Deploy -> Manage deployments -> Edit -> set "Who has access" to "Anyone" and Deploy.',
          };
        }
      }
    }
  }

  return {
    ok: errors === 0,
    syncedCount,
    errors,
    error: errors > 0 ? `Failed ${errors} row(s): ${lastError}` : '',
  };
}
