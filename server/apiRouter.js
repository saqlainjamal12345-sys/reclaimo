import {
  createAuthToken,
  hashPassword,
  verifyAuthToken,
  verifyPassword,
} from './lib/auth.js';
import {
  flushPersistence,
  getDb,
  resetDbToDefaults,
  sanitizeKitchen,
  saveDb,
} from './lib/store.js';
import {
  buildSheetRowsFromDb,
  formatSheetRow,
  pushRowToGoogleSheet,
  SHEET_SCHEMAS,
  syncAllSheetsNow,
  testGoogleSheetWebhook,
} from './services/googleSheets.js';
import { sendFreeConfirmation } from './services/messaging.js';

function formatShortDate(dateStr) {
  if (!dateStr) return '';
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return dateStr;
  return d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
}

async function getAuthUserFromHeader(authorizationHeader, authSecret = null) {
  const auth = String(authorizationHeader || '');
  if (!auth.startsWith('Bearer ')) return null;
  return verifyAuthToken(auth.slice(7).trim(), authSecret);
}

function jsonRes(statusCode, body) {
  return { statusCode, body };
}

export async function dispatchApiRoute({
  method: rawMethod,
  pathname,
  authorizationHeader = '',
  body: rawBody = {},
  broadcastEvent = () => {},
  port = 5000,
  authSecret = null,
}) {
  const method = String(rawMethod || 'GET').toUpperCase();
  const body = rawBody && typeof rawBody === 'object' ? rawBody : {};

  if (pathname === '/api/health' && method === 'GET') {
    return jsonRes(200, { ok: true, service: 'Reclaimo Node.js API', port });
  }

  try {
    // 1. PUBLIC BOOTSTRAP
    if (pathname === '/api/public/bootstrap' && method === 'GET') {
      const db = getDb();
      return jsonRes(200, {
        siteSettings: db.siteSettings,
        partners: db.kitchens.filter((k) => k.status === 'Active').map(sanitizeKitchen),
        aggregators: (db.aggregators || []).filter((a) => a.status !== 'Suspended'),
        careerOpenings: (db.careerOpenings || []).filter((j) => j.status !== 'Closed'),
        certificates: db.certificates,
      });
    }

    // 2. CERTIFICATE PUBLIC VERIFICATION
    if (pathname.startsWith('/api/certificates/verify/') && method === 'GET') {
      const certId = decodeURIComponent(pathname.replace('/api/certificates/verify/', '')).trim();
      const db = getDb();
      const cert = db.certificates.find((c) => c.id.toLowerCase() === certId.toLowerCase());
      if (!cert) return jsonRes(404, { error: 'Certificate ID not found' });
      return jsonRes(200, { certificate: cert });
    }

    // 3. KITCHEN LOGIN (STRICT CREDENTIAL VALIDATION)
    if (pathname === '/api/auth/kitchen/login' && method === 'POST') {
      const identifier = String(body.identifier || '').trim().toLowerCase();
      const password = String(body.password || '');

      if (!identifier || !password) {
        return jsonRes(400, { error: 'Please enter both Email/Mobile/Kitchen ID and Password.' });
      }

      const db = getDb();
      const normalizedPhone = identifier.replace(/\s+/g, '');
      const kitchen = db.kitchens.find(
        (k) =>
          k.id.toLowerCase() === identifier ||
          k.email.toLowerCase() === identifier ||
          k.contact.replace(/\s+/g, '').toLowerCase() === normalizedPhone
      );

      if (!kitchen || !(await verifyPassword(password, kitchen.passwordHash))) {
        return jsonRes(401, {
          error: 'Invalid credentials! Email/Mobile or Password does not match our records.',
        });
      }

      if (kitchen.status !== 'Active') {
        return jsonRes(403, {
          error: `Your kitchen account (${kitchen.id}) is currently "${kitchen.status}". Awaiting Admin approval.`,
        });
      }

      const token = await createAuthToken(
        { role: 'kitchen', kitchenId: kitchen.id, name: kitchen.name },
        undefined,
        authSecret
      );
      return jsonRes(200, { token, kitchen: sanitizeKitchen(kitchen) });
    }

    // 4. KITCHEN OTP SEND & VERIFY
    if (pathname === '/api/auth/kitchen/send-otp' && method === 'POST') {
      const identifier = String(body.identifier || '').trim().toLowerCase();
      const db = getDb();
      const normalizedPhone = identifier.replace(/\s+/g, '');
      const kitchen = db.kitchens.find(
        (k) =>
          k.id.toLowerCase() === identifier ||
          k.email.toLowerCase() === identifier ||
          k.contact.replace(/\s+/g, '').toLowerCase() === normalizedPhone
      );
      if (!kitchen) {
        return jsonRes(404, {
          error: 'No registered kitchen matches that Email, Mobile Number, or Kitchen ID.',
        });
      }
      const otp = String(Math.floor(100000 + Math.random() * 900000));
      db.otpStore = db.otpStore || {};
      db.otpStore[kitchen.id] = { otp, expiresAt: Date.now() + 5 * 60 * 1000 };
      saveDb(db);

      await sendFreeConfirmation({
        recipientPhone: kitchen.contact,
        recipientEmail: kitchen.email,
        recipientName: kitchen.name,
        subject: 'Reclaimo Login OTP',
        message: `Your Reclaimo Kitchen Dashboard OTP is ${otp} (valid for 5 minutes).`,
      });

      return jsonRes(200, {
        ok: true,
        kitchenId: kitchen.id,
        demoOtp: otp,
        message: `OTP sent to ${kitchen.contact} / ${kitchen.email}`,
      });
    }

    if (pathname === '/api/auth/kitchen/verify-otp' && method === 'POST') {
      const identifier = String(body.identifier || '').trim().toLowerCase();
      const otp = String(body.otp || '').trim();
      const db = getDb();
      const normalizedPhone = identifier.replace(/\s+/g, '');
      const kitchen = db.kitchens.find(
        (k) =>
          k.id.toLowerCase() === identifier ||
          k.email.toLowerCase() === identifier ||
          k.contact.replace(/\s+/g, '').toLowerCase() === normalizedPhone
      );
      const record = kitchen && db.otpStore?.[kitchen.id];
      if (!kitchen || !record || record.otp !== otp || record.expiresAt < Date.now()) {
        return jsonRes(401, { error: 'Invalid or expired OTP. Please try again.' });
      }
      delete db.otpStore[kitchen.id];
      saveDb(db);
      const token = await createAuthToken(
        { role: 'kitchen', kitchenId: kitchen.id, name: kitchen.name },
        undefined,
        authSecret
      );
      return jsonRes(200, { token, kitchen: sanitizeKitchen(kitchen) });
    }

    // 5. KITCHEN SIGN UP -> CREATES REAL CREDENTIALS + SYNCS TO GOOGLE SHEET "Kitchen_Signups"
    if (pathname === '/api/auth/kitchen/signup' && method === 'POST') {
      const name = String(body.name || '').trim();
      const ownerName = String(body.ownerName || '').trim();
      const contact = String(body.contact || '').trim();
      const email = String(body.email || '').trim().toLowerCase();
      const location = String(body.location || '').trim();
      const gst = String(body.gst || '').trim();
      const password = String(body.password || '');

      if (!name || !contact || !email || !location || password.length < 6) {
        return jsonRes(400, {
          error: 'Please fill Restaurant Name, Mobile, Email, Location, and a Password (min 6 chars).',
        });
      }

      const db = getDb();
      const dup = db.kitchens.find(
        (k) =>
          k.email.toLowerCase() === email ||
          k.contact.replace(/\s+/g, '') === contact.replace(/\s+/g, '')
      );
      if (dup) {
        return jsonRes(409, {
          error: 'An account with this Email or Mobile Number already exists. Please sign in.',
        });
      }

      const newId = `KCHN-00${130 + db.kitchens.length}`;
      const newKitchen = {
        id: newId,
        name,
        ownerName: ownerName || 'Kitchen Owner',
        location,
        contact,
        email,
        passwordHash: await hashPassword(password),
        gst: gst || 'Optional',
        fssai: 'Pending RUCO Verification',
        currentRate: db.siteSettings?.defaultRatePerLitre || 35,
        category: 'Partner Restaurant',
        status: 'Active',
        joinedDate: new Date().toISOString().slice(0, 10),
      };

      db.kitchens = [newKitchen, ...db.kitchens];
      db.notifications = [
        {
          id: `NTF-${Date.now()}`,
          targetKitchenId: 'ADMIN',
          title: `New Kitchen Signed Up: ${newKitchen.name}`,
          message: `${newKitchen.id} • ${newKitchen.location} • ${newKitchen.contact}`,
          channel: 'Signup Portal',
          timestamp: 'Just now',
          read: false,
        },
        ...db.notifications,
      ];
      saveDb(db);

      await pushRowToGoogleSheet(
        'Kitchen_Signups',
        formatSheetRow('Kitchen_Signups', newKitchen),
        newKitchen.id
      );

      await sendFreeConfirmation({
        recipientPhone: newKitchen.contact,
        recipientEmail: newKitchen.email,
        recipientName: newKitchen.name,
        subject: 'Welcome to Reclaimo Partner Network!',
        message: `Hi ${newKitchen.ownerName}, your Kitchen Account ${newKitchen.id} (${newKitchen.name}) is active. Sign in anytime using ${newKitchen.email}.`,
        kitchenId: newKitchen.id,
      });

      broadcastEvent('KITCHEN_SIGNED_UP', { kitchenId: newKitchen.id });
      const token = await createAuthToken(
        { role: 'kitchen', kitchenId: newKitchen.id, name: newKitchen.name },
        undefined,
        authSecret
      );
      return jsonRes(201, { token, kitchen: sanitizeKitchen(newKitchen) });
    }

    // 6. KITCHEN RESET PASSWORD
    if (pathname === '/api/auth/kitchen/reset-password' && method === 'POST') {
      const identifier = String(body.identifier || '').trim().toLowerCase();
      const otp = String(body.otp || '').trim();
      const newPassword = String(body.newPassword || '');
      if (newPassword.length < 6) {
        return jsonRes(400, { error: 'New password must be at least 6 characters.' });
      }
      const db = getDb();
      const normalizedPhone = identifier.replace(/\s+/g, '');
      const kitchen = db.kitchens.find(
        (k) =>
          k.id.toLowerCase() === identifier ||
          k.email.toLowerCase() === identifier ||
          k.contact.replace(/\s+/g, '').toLowerCase() === normalizedPhone
      );
      const record = kitchen && db.otpStore?.[kitchen.id];
      if (!kitchen || !record || record.otp !== otp || record.expiresAt < Date.now()) {
        return jsonRes(401, { error: 'Invalid or expired OTP.' });
      }
      kitchen.passwordHash = await hashPassword(newPassword);
      delete db.otpStore[kitchen.id];
      saveDb(db);
      return jsonRes(200, { ok: true, message: 'Password updated successfully. You can now sign in.' });
    }

    // 7. ADMIN LOGIN (STRICT PASSWORD CHECK)
    if (pathname === '/api/admin/login' && method === 'POST') {
      const email = String(body.email || '').trim().toLowerCase();
      const password = String(body.password || '');
      const db = getDb();
      const admin = db.adminAccount;

      if (
        !email ||
        !password ||
        email !== admin.email.toLowerCase() ||
        !(await verifyPassword(password, admin.passwordHash))
      ) {
        return jsonRes(401, {
          error: 'Invalid Admin credentials! Check your Admin Email and Password.',
        });
      }

      const token = await createAuthToken(
        {
          role: 'admin',
          adminId: admin.id,
          email: admin.email,
          name: admin.name,
        },
        undefined,
        authSecret
      );
      return jsonRes(200, {
        token,
        admin: { id: admin.id, name: admin.name, email: admin.email },
      });
    }

    // 8. SCHEDULE PICKUP REQUEST
    if (pathname === '/api/pickups' && method === 'POST') {
      const user = await getAuthUserFromHeader(authorizationHeader, authSecret);
      if (!user || (user.role !== 'kitchen' && user.role !== 'admin')) {
        return jsonRes(401, {
          error: 'Please Sign Up or Sign In to your Kitchen Account first before scheduling a UCO pickup.',
        });
      }

      const db = getDb();
      const loggedKitchen =
        user.role === 'kitchen' ? db.kitchens.find((k) => k.id === user.kitchenId) : null;

      const restaurantName = String(body.restaurantName || loggedKitchen?.name || '').trim();
      const ownerName = String(body.ownerName || loggedKitchen?.ownerName || '').trim();
      const mobile = String(body.mobile || loggedKitchen?.contact || '').trim();
      const address = String(body.address || loggedKitchen?.location || '').trim();
      const quantity = Number(body.quantity || 0);
      const preferredDate = String(body.preferredDate || '').trim();
      const remarks = String(body.remarks || '').trim();
      const oilImages = Array.isArray(body.oilImages) ? body.oilImages.slice(0, 4) : [];

      if (!restaurantName || !mobile || !address || !quantity || !preferredDate) {
        return jsonRes(400, { error: 'Please complete all required pickup request fields.' });
      }

      const matchedKitchen =
        loggedKitchen ||
        db.kitchens.find((k) => k.name.toLowerCase() === restaurantName.toLowerCase());
      const kitchenId = matchedKitchen ? matchedKitchen.id : user.kitchenId || 'GUEST-IN';

      const pickup = {
        id: `PKP-${1000 + db.pickups.length + 1}`,
        kitchenId,
        restaurantName,
        ownerName: ownerName || 'Kitchen Manager',
        mobile,
        address,
        pickupDate: preferredDate,
        displayDate: formatShortDate(preferredDate),
        rate: matchedKitchen ? matchedKitchen.currentRate : db.siteSettings?.defaultRatePerLitre || 35,
        quantity,
        status: 'Pending Approval',
        trackingStage: 0,
        driverName: 'Awaiting Admin Approval',
        tpcReading: 'Pending',
        remarks: remarks || 'Public pickup request',
        oilImages,
      };

      db.pickups = [pickup, ...db.pickups];
      db.notifications = [
        {
          id: `NTF-${Date.now()}`,
          targetKitchenId: 'ADMIN',
          title: `Pickup Approval Needed: ${pickup.restaurantName}`,
          message: `${pickup.quantity} L requested for ${pickup.displayDate} at ${pickup.address}.`,
          channel: 'Pickup Queue',
          timestamp: 'Just now',
          read: false,
        },
        ...db.notifications,
      ];
      saveDb(db);

      await pushRowToGoogleSheet(
        'Pickup_Requests',
        formatSheetRow('Pickup_Requests', pickup),
        pickup.id
      );

      broadcastEvent('PICKUP_CREATED', { pickupId: pickup.id });
      return jsonRes(201, { pickup });
    }

    // 9. PARTNER APPLICATION
    if (pathname === '/api/partners/apply' && method === 'POST') {
      const restaurantName = String(body.restaurantName || '').trim();
      const ownerName = String(body.ownerName || '').trim();
      const phone = String(body.phone || '').trim();
      const email = String(body.email || '').trim();
      const area = String(body.area || '').trim();
      const monthlyVolume = String(body.monthlyVolume || '100–250 Litres');
      const fssaiNo = String(body.fssaiNo || '').trim();

      if (!restaurantName || !ownerName || !phone || !area) {
        return jsonRes(400, { error: 'Please fill Restaurant Name, Owner Name, Mobile & Area.' });
      }

      const db = getDb();
      const application = {
        id: `APP-${3000 + db.partnerApplications.length + 1}`,
        restaurantName,
        ownerName,
        phone,
        email,
        area,
        monthlyVolume,
        fssaiNo,
        status: 'Pending',
        submittedAt: new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' }),
      };

      db.partnerApplications = [application, ...db.partnerApplications];
      db.notifications = [
        {
          id: `NTF-${Date.now()}`,
          targetKitchenId: 'ADMIN',
          title: `New Partner Application: ${application.restaurantName}`,
          message: `${application.area} • ${application.monthlyVolume} • ${application.phone}`,
          channel: 'Partner Desk',
          timestamp: 'Just now',
          read: false,
        },
        ...db.notifications,
      ];
      saveDb(db);

      await pushRowToGoogleSheet(
        'Partner_Applications',
        formatSheetRow('Partner_Applications', application),
        application.id
      );

      broadcastEvent('PARTNER_APPLIED', { applicationId: application.id });
      return jsonRes(201, { application });
    }

    // 10. CONTACT FORM
    if (pathname === '/api/contact' && method === 'POST') {
      const from = String(body.from || '').trim();
      const phone = String(body.phone || '').trim();
      const subject = String(body.subject || 'Website Inquiry').trim();
      const message = String(body.message || '').trim();
      if (!from || !phone || !message) {
        return jsonRes(400, { error: 'Name, Phone and Message are required.' });
      }
      const db = getDb();
      const query = {
        id: `QRY-${200 + db.contactQueries.length + 1}`,
        from,
        phone,
        subject,
        message,
        date: new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' }),
        status: 'Open',
      };
      db.contactQueries = [query, ...db.contactQueries];
      saveDb(db);

      await pushRowToGoogleSheet(
        'Contact_Inquiries',
        formatSheetRow('Contact_Inquiries', query),
        query.id
      );

      broadcastEvent('QUERY_CREATED', { queryId: query.id });
      return jsonRes(201, { query });
    }

    // 10B. CAREERS APPLICATION
    if (pathname === '/api/careers/apply' && method === 'POST') {
      const fullName = String(body.fullName || '').trim();
      const email = String(body.email || '').trim();
      const phone = String(body.phone || '').trim();
      const roleTitle = String(body.roleTitle || '').trim();
      const cityState = String(body.cityState || 'Pan-India').trim();
      const experience = String(body.experience || '').trim();
      const portfolioUrl = String(body.portfolioUrl || '').trim();
      const resumeName = String(body.resumeName || '').trim();
      const coverNote = String(body.coverNote || '').trim();

      if (!fullName || !email || !phone || !roleTitle) {
        return jsonRes(400, {
          error: 'Please enter Full Name, Email, Mobile Number, and Role.',
        });
      }

      const db = getDb();
      const appEntry = {
        id: `CAR-${500 + (db.careerApplications || []).length + 1}`,
        fullName,
        email,
        phone,
        roleTitle,
        cityState,
        experience: experience || 'Fresher / Open',
        portfolioUrl,
        resumeName,
        coverNote,
        status: 'Received',
        appliedAt: new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' }),
      };

      db.careerApplications = [appEntry, ...(db.careerApplications || [])];
      db.notifications = [
        {
          id: `NTF-${Date.now()}`,
          targetKitchenId: 'ADMIN',
          title: `New Career Application: ${appEntry.roleTitle}`,
          message: `${appEntry.fullName} (${appEntry.cityState}) • ${appEntry.phone}`,
          channel: 'Careers Portal',
          timestamp: 'Just now',
          read: false,
        },
        ...db.notifications,
      ];
      saveDb(db);

      await pushRowToGoogleSheet(
        'Career_Applications',
        formatSheetRow('Career_Applications', appEntry),
        appEntry.id
      );

      broadcastEvent('CAREER_APPLIED', { id: appEntry.id });
      return jsonRes(201, { application: appEntry });
    }

    // 10C. AGGREGATOR REGISTRATION
    if (pathname === '/api/aggregators/apply' && method === 'POST') {
      const name = String(body.name || '').trim();
      const number = String(body.number || body.phone || '').trim();
      const place = String(body.place || body.area || '').trim();

      if (!name || !number || !place) {
        return jsonRes(400, {
          error: 'Please fill Name, Phone Number, and Place.',
        });
      }

      const db = getDb();
      const application = {
        id: `AGG-APP-${200 + (db.aggregatorApplications || []).length + 1}`,
        name,
        number,
        place,
        status: 'Pending',
        submittedAt: new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' }),
      };

      db.aggregatorApplications = [application, ...(db.aggregatorApplications || [])];
      db.notifications = [
        {
          id: `NTF-${Date.now()}`,
          targetKitchenId: 'ADMIN',
          title: `New Aggregator Request: ${application.name}`,
          message: `${application.place} • ${application.number}`,
          channel: 'Aggregator Portal',
          timestamp: 'Just now',
          read: false,
        },
        ...db.notifications,
      ];
      saveDb(db);

      await pushRowToGoogleSheet(
        'Aggregator_Applications',
        formatSheetRow('Aggregator_Applications', application),
        application.id
      );

      broadcastEvent('AGGREGATOR_APPLIED', { applicationId: application.id });
      return jsonRes(201, { application });
    }

    // =========================================================================
    // PROTECTED KITCHEN ROUTES
    // =========================================================================
    if (pathname.startsWith('/api/kitchen/')) {
      const user = await getAuthUserFromHeader(authorizationHeader, authSecret);
      if (!user || user.role !== 'kitchen') {
        return jsonRes(401, { error: 'Kitchen login required.' });
      }
      const db = getDb();
      const kitchen = db.kitchens.find((k) => k.id === user.kitchenId);
      if (!kitchen) return jsonRes(404, { error: 'Kitchen account not found.' });

      if (pathname === '/api/kitchen/dashboard' && method === 'GET') {
        return jsonRes(200, {
          kitchen: sanitizeKitchen(kitchen),
          pickups: db.pickups.filter((p) => p.kitchenId === kitchen.id),
          invoices: db.invoices.filter((i) => i.kitchenId === kitchen.id),
          certificates: db.certificates.filter((c) => c.kitchenId === kitchen.id),
          notifications: db.notifications.filter((n) => n.targetKitchenId === kitchen.id),
          siteSettings: db.siteSettings,
        });
      }

      if (pathname === '/api/kitchen/profile' && method === 'PUT') {
        if (body.name) kitchen.name = String(body.name).trim();
        if (body.contact) kitchen.contact = String(body.contact).trim();
        if (body.location) kitchen.location = String(body.location).trim();
        if (body.gst !== undefined) kitchen.gst = String(body.gst).trim();
        saveDb(db);
        broadcastEvent('KITCHEN_UPDATED', { kitchenId: kitchen.id });
        return jsonRes(200, { kitchen: sanitizeKitchen(kitchen) });
      }

      if (pathname === '/api/kitchen/schedule' && method === 'POST') {
        const preferredDate = String(body.preferredDate || '').trim();
        const quantity = Number(body.quantity || 0);
        const remarks = String(body.remarks || '').trim();
        if (!preferredDate || !quantity) {
          return jsonRes(400, { error: 'Preferred date and quantity are required.' });
        }
        const pickup = {
          id: `PKP-${1000 + db.pickups.length + 1}`,
          kitchenId: kitchen.id,
          restaurantName: kitchen.name,
          ownerName: kitchen.ownerName,
          mobile: kitchen.contact,
          address: kitchen.location,
          pickupDate: preferredDate,
          displayDate: formatShortDate(preferredDate),
          rate: kitchen.currentRate,
          quantity,
          status: 'Pending Approval',
          trackingStage: 0,
          driverName: 'Awaiting Admin Approval',
          tpcReading: 'Pending',
          remarks: remarks || 'Kitchen portal pickup request',
          oilImages: [],
        };
        db.pickups = [pickup, ...db.pickups];
        db.notifications = [
          {
            id: `NTF-${Date.now()}`,
            targetKitchenId: 'ADMIN',
            title: `Kitchen Pickup Request: ${kitchen.name}`,
            message: `${pickup.quantity} L requested for ${pickup.displayDate}. Approve in Pickup Management.`,
            channel: 'Kitchen Portal',
            timestamp: 'Just now',
            read: false,
          },
          ...db.notifications,
        ];
        saveDb(db);

        await pushRowToGoogleSheet(
          'Pickup_Requests',
          formatSheetRow('Pickup_Requests', pickup),
          pickup.id
        );

        broadcastEvent('PICKUP_CREATED', { pickupId: pickup.id, kitchenId: kitchen.id });
        return jsonRes(201, { pickup });
      }

      if (pathname === '/api/kitchen/notifications/read' && method === 'POST') {
        db.notifications = db.notifications.map((n) =>
          n.targetKitchenId === kitchen.id ? { ...n, read: true } : n
        );
        saveDb(db);
        return jsonRes(200, { ok: true });
      }

      if (pathname === '/api/kitchen/support' && method === 'POST') {
        const message = String(body.message || '').trim();
        if (!message) return jsonRes(400, { error: 'Message is required.' });
        const query = {
          id: `QRY-${200 + db.contactQueries.length + 1}`,
          from: `${kitchen.id} • ${kitchen.name}`,
          phone: kitchen.contact,
          subject: 'Kitchen Dashboard Support Request',
          message,
          date: new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' }),
          status: 'Open',
        };
        db.contactQueries = [query, ...db.contactQueries];
        saveDb(db);
        await pushRowToGoogleSheet(
          'Contact_Inquiries',
          formatSheetRow('Contact_Inquiries', query),
          query.id
        );
        broadcastEvent('QUERY_CREATED', { queryId: query.id });
        return jsonRes(201, { query });
      }
    }

    // =========================================================================
    // PROTECTED ADMIN ROUTES
    // =========================================================================
    if (pathname.startsWith('/api/admin/')) {
      const user = await getAuthUserFromHeader(authorizationHeader, authSecret);
      if (!user || user.role !== 'admin') {
        return jsonRes(401, { error: 'Admin authentication required.' });
      }
      const db = getDb();

      if (pathname === '/api/admin/dashboard' && method === 'GET') {
        return jsonRes(200, {
          admin: {
            id: db.adminAccount.id,
            name: db.adminAccount.name,
            email: db.adminAccount.email,
            updatedAt: db.adminAccount.updatedAt,
          },
          siteSettings: db.siteSettings,
          integrations: db.integrations,
          kitchens: db.kitchens.map(sanitizeKitchen),
          partnerApplications: db.partnerApplications,
          aggregators: db.aggregators || [],
          aggregatorApplications: db.aggregatorApplications || [],
          pickups: db.pickups,
          invoices: db.invoices,
          certificates: db.certificates,
          employees: db.employees,
          notifications: db.notifications,
          contactQueries: db.contactQueries,
          careerApplications: db.careerApplications || [],
          careerOpenings: db.careerOpenings || [],
          sheetSyncLogs: db.sheetSyncLogs,
          messageLogs: db.messageLogs,
          sheetSchemas: Object.keys(SHEET_SCHEMAS),
        });
      }

      if (pathname === '/api/admin/change-credentials' && method === 'POST') {
        const currentPassword = String(body.currentPassword || '');
        const newEmail = String(body.newEmail || db.adminAccount.email).trim().toLowerCase();
        const newName = String(body.newName || db.adminAccount.name).trim();
        const newPassword = String(body.newPassword || '');

        if (!(await verifyPassword(currentPassword, db.adminAccount.passwordHash))) {
          return jsonRes(401, { error: 'Current Admin password is incorrect.' });
        }
        if (newPassword && newPassword.length < 6) {
          return jsonRes(400, { error: 'New Admin password must be at least 6 characters.' });
        }

        db.adminAccount.email = newEmail;
        db.adminAccount.name = newName;
        if (newPassword) {
          db.adminAccount.passwordHash = await hashPassword(newPassword);
        }
        db.adminAccount.updatedAt = new Date().toISOString();
        saveDb(db);

        const token = await createAuthToken(
          {
            role: 'admin',
            adminId: db.adminAccount.id,
            email: db.adminAccount.email,
            name: db.adminAccount.name,
          },
          undefined,
          authSecret
        );
        return jsonRes(200, {
          ok: true,
          token,
          admin: {
            id: db.adminAccount.id,
            name: db.adminAccount.name,
            email: db.adminAccount.email,
          },
        });
      }

      if (pathname === '/api/admin/settings' && method === 'PUT') {
        const phoneDisplay = String(body.phoneDisplay || db.siteSettings.phoneDisplay).trim();
        const cleanedDigits = phoneDisplay.replace(/[^\d+]/g, '');
        db.siteSettings = {
          ...db.siteSettings,
          ...body,
          phoneDisplay,
          phoneTel: cleanedDigits.startsWith('+') ? cleanedDigits : `+${cleanedDigits}`,
          whatsappNumber: String(body.whatsappNumber || cleanedDigits).replace(/\D/g, ''),
        };
        saveDb(db);
        broadcastEvent('SETTINGS_UPDATED', db.siteSettings);
        return jsonRes(200, { siteSettings: db.siteSettings });
      }

      if (pathname === '/api/admin/integrations' && method === 'PUT') {
        db.integrations = { ...db.integrations, ...body };
        saveDb(db);
        return jsonRes(200, { integrations: db.integrations });
      }

      if (pathname.startsWith('/api/admin/sheets/preview/') && method === 'GET') {
        const sheetName = decodeURIComponent(pathname.replace('/api/admin/sheets/preview/', ''));
        return jsonRes(200, {
          sheetName,
          headers: SHEET_SCHEMAS[sheetName] || [],
          rows: buildSheetRowsFromDb(sheetName),
        });
      }

      if (pathname === '/api/admin/sheets/test' && method === 'POST') {
        const result = await testGoogleSheetWebhook(body.webhookUrl);
        return jsonRes(result.ok ? 200 : 400, result);
      }

      if (pathname === '/api/admin/sheets/sync-all' && method === 'POST') {
        const result = await syncAllSheetsNow({
          offset: body?.offset,
          limit: body?.limit,
          skipPreflight: body?.skipPreflight,
        });
        broadcastEvent('SHEETS_SYNCED', result);
        return jsonRes(result.ok ? 200 : 400, result);
      }

      const partnerMatch = pathname.match(/^\/api\/admin\/partners\/([^/]+)\/review$/);
      if (partnerMatch && method === 'POST') {
        const appId = decodeURIComponent(partnerMatch[1]);
        const action = body.action;
        const app = db.partnerApplications.find((a) => a.id === appId);
        if (!app) return jsonRes(404, { error: 'Partner application not found.' });

        if (action === 'approve') {
          app.status = 'Approved';
          app.reviewedAt = new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' });
          const rate = Number(body.rate || db.siteSettings?.defaultRatePerLitre || 35);
          const initialPassword = String(body.initialPassword || 'Partner@123');
          const newId = `KCHN-00${130 + db.kitchens.length}`;

          const existing = db.kitchens.find(
            (k) =>
              (app.email && k.email.toLowerCase() === app.email.toLowerCase()) ||
              k.contact.replace(/\s+/g, '') === app.phone.replace(/\s+/g, '')
          );

          let createdKitchen = existing;
          if (!existing) {
            createdKitchen = {
              id: newId,
              name: app.restaurantName,
              ownerName: app.ownerName,
              location: app.area,
              contact: app.phone,
              email: app.email || `${newId.toLowerCase()}@reclaimo.in`,
              passwordHash: await hashPassword(initialPassword),
              gst: 'Optional',
              fssai: app.fssaiNo || 'RUCO Enrolled',
              currentRate: rate,
              category: 'Approved Partner',
              status: 'Active',
              joinedDate: new Date().toISOString().slice(0, 10),
            };
            db.kitchens = [createdKitchen, ...db.kitchens];
          }
          saveDb(db);

          await pushRowToGoogleSheet(
            'Partner_Applications',
            formatSheetRow('Partner_Applications', app),
            app.id
          );

          await pushRowToGoogleSheet(
            'Kitchen_Signups',
            formatSheetRow('Kitchen_Signups', createdKitchen),
            createdKitchen.id
          );

          const msgLog = await sendFreeConfirmation({
            recipientPhone: app.phone,
            recipientEmail: app.email,
            recipientName: app.restaurantName,
            subject: 'Reclaimo Partner Application Approved!',
            message: `Congratulations ${app.ownerName}! ${app.restaurantName} is approved (Kitchen ID: ${createdKitchen.id}, Rate: Rs.${rate}/L). Login email: ${createdKitchen.email} | Temp Password: ${initialPassword}`,
            kitchenId: createdKitchen.id,
          });

          broadcastEvent('PARTNER_APPROVED', { applicationId: app.id, kitchenId: createdKitchen.id });
          return jsonRes(200, { application: app, kitchen: sanitizeKitchen(createdKitchen), msgLog });
        }

        app.status = 'Rejected';
        app.rejectionReason = String(body.reason || 'Details incomplete');
        app.reviewedAt = new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' });
        saveDb(db);

        await pushRowToGoogleSheet(
          'Partner_Applications',
          formatSheetRow('Partner_Applications', app),
          app.id
        );

        const msgLog = await sendFreeConfirmation({
          recipientPhone: app.phone,
          recipientEmail: app.email,
          recipientName: app.restaurantName,
          subject: 'Reclaimo Partner Application Update',
          message: `Hello ${app.ownerName}, your partner application (${app.id}) could not be approved at this time (${app.rejectionReason}). Call ${db.siteSettings.phoneDisplay} for assistance.`,
        });

        broadcastEvent('PARTNER_REJECTED', { applicationId: app.id });
        return jsonRes(200, { application: app, msgLog });
      }

      const aggMatch = pathname.match(/^\/api\/admin\/aggregators\/([^/]+)\/review$/);
      if (aggMatch && method === 'POST') {
        const appId = decodeURIComponent(aggMatch[1]);
        const action = body.action;
        const app = (db.aggregatorApplications || []).find((a) => a.id === appId);
        if (!app) return jsonRes(404, { error: 'Aggregator application not found.' });

        if (action === 'approve') {
          app.status = 'Approved';
          app.reviewedAt = new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' });

          const list = db.aggregators || [];
          const existing = list.find(
            (a) =>
              a.name.toLowerCase() === app.name.toLowerCase() ||
              a.number.replace(/\s+/g, '') === app.number.replace(/\s+/g, '')
          );

          let createdAgg = existing;
          if (!existing) {
            createdAgg = {
              id: `AGG-${101 + list.length}`,
              name: app.name,
              number: app.number,
              place: app.place,
              status: 'Registered & Active',
              joinedDate: new Date().toISOString().slice(0, 10),
            };
            db.aggregators = [createdAgg, ...list];
          }
          saveDb(db);

          await pushRowToGoogleSheet(
            'Aggregator_Applications',
            formatSheetRow('Aggregator_Applications', { ...app, status: 'Approved & Registered' }),
            app.id
          );

          const msgLog = await sendFreeConfirmation({
            recipientPhone: app.number,
            recipientName: app.name,
            subject: 'Reclaimo Sustainable Energy — Aggregator Approved!',
            message: `Namaste ${app.name}! Your UCO Aggregator registration (${createdAgg.id}) for ${app.place} is now active on Reclaimo Sustainable Energy.`,
          });

          broadcastEvent('AGGREGATOR_APPROVED', { applicationId: app.id, aggregatorId: createdAgg.id });
          return jsonRes(200, { application: app, aggregator: createdAgg, msgLog });
        }

        app.status = 'Rejected';
        app.reviewedAt = new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' });
        saveDb(db);
        await pushRowToGoogleSheet(
          'Aggregator_Applications',
          formatSheetRow('Aggregator_Applications', app),
          app.id
        );
        broadcastEvent('AGGREGATOR_REJECTED', { applicationId: app.id });
        return jsonRes(200, { application: app });
      }

      const pickupReviewMatch = pathname.match(/^\/api\/admin\/pickups\/([^/]+)\/review$/);
      if (pickupReviewMatch && method === 'POST') {
        const pickupId = decodeURIComponent(pickupReviewMatch[1]);
        const action = body.action;
        const pickup = db.pickups.find((p) => p.id === pickupId);
        if (!pickup) return jsonRes(404, { error: 'Pickup not found.' });

        if (action === 'approve') {
          pickup.status = 'Scheduled';
          pickup.trackingStage = 1;
          if (body.driverName) pickup.driverName = String(body.driverName);
          if (body.rate) pickup.rate = Number(body.rate);
          saveDb(db);

          await pushRowToGoogleSheet(
            'Pickup_Requests',
            formatSheetRow('Pickup_Requests', pickup),
            pickup.id
          );

          const msgLog = await sendFreeConfirmation({
            recipientPhone: pickup.mobile,
            recipientEmail: db.kitchens.find((k) => k.id === pickup.kitchenId)?.email,
            recipientName: pickup.restaurantName,
            subject: `UCO Pickup Confirmed (${pickup.id})`,
            message: `Namaste ${pickup.ownerName || pickup.restaurantName}! Your Reclaimo UCO pickup (${pickup.id}) for ~${pickup.quantity}L on ${pickup.displayDate} is APPROVED & Scheduled. Driver: ${pickup.driverName}. Rate: Rs.${pickup.rate}/L.`,
            kitchenId: pickup.kitchenId,
          });

          broadcastEvent('PICKUP_UPDATED', { pickupId: pickup.id });
          return jsonRes(200, { pickup, msgLog });
        }

        pickup.status = 'Rejected';
        pickup.trackingStage = 0;
        pickup.remarks = String(body.reason || 'Slot unavailable — please reschedule');
        saveDb(db);

        await pushRowToGoogleSheet(
          'Pickup_Requests',
          formatSheetRow('Pickup_Requests', pickup),
          pickup.id
        );

        const msgLog = await sendFreeConfirmation({
          recipientPhone: pickup.mobile,
          recipientName: pickup.restaurantName,
          subject: `Pickup Request Update (${pickup.id})`,
          message: `Hello ${pickup.restaurantName}, your pickup ${pickup.id} for ${pickup.displayDate} could not be confirmed (${pickup.remarks}). Please contact ${db.siteSettings.phoneDisplay}.`,
          kitchenId: pickup.kitchenId,
        });

        broadcastEvent('PICKUP_UPDATED', { pickupId: pickup.id });
        return jsonRes(200, { pickup, msgLog });
      }

      if (pathname.startsWith('/api/admin/pickups/') && method === 'PATCH') {
        const pickupId = decodeURIComponent(pathname.replace('/api/admin/pickups/', ''));
        const pickup = db.pickups.find((p) => p.id === pickupId);
        if (!pickup) return jsonRes(404, { error: 'Pickup not found.' });

        const prevStatus = pickup.status;
        Object.assign(pickup, body);
        if (body.pickupDate) pickup.displayDate = formatShortDate(body.pickupDate);
        if (pickup.status === 'Scheduled') pickup.trackingStage = 1;
        if (pickup.status === 'En Route') pickup.trackingStage = 2;
        if (pickup.status === 'Testing') pickup.trackingStage = 3;
        if (pickup.status === 'Completed') pickup.trackingStage = 4;

        if (pickup.status === 'Completed') {
          const exists = db.invoices.some((i) => i.pickupId === pickup.id);
          if (!exists) {
            const amount = Math.round(Number(pickup.quantity) * Number(pickup.rate));
            db.invoices = [
              {
                id: `INV-${new Date().getFullYear()}-${1000 + db.invoices.length + 1}`,
                pickupId: pickup.id,
                kitchenId: pickup.kitchenId,
                restaurantName: pickup.restaurantName,
                date: pickup.displayDate,
                quantity: Number(pickup.quantity),
                rate: Number(pickup.rate),
                amount,
                paymentStatus: 'Pending Payout',
                razorpayRef: 'Awaiting RazorpayX Settlement',
              },
              ...db.invoices,
            ];
          }
        }
        saveDb(db);

        await pushRowToGoogleSheet(
          'Pickup_Requests',
          formatSheetRow('Pickup_Requests', pickup),
          pickup.id
        );

        if (body.status && body.status !== prevStatus) {
          await sendFreeConfirmation({
            recipientPhone: pickup.mobile,
            recipientName: pickup.restaurantName,
            subject: `Pickup ${pickup.id} Status: ${pickup.status}`,
            message: `Reclaimo Dispatch Update: Pickup ${pickup.id} is now ${pickup.status} (${pickup.quantity}L @ Rs.${pickup.rate}/L).`,
            kitchenId: pickup.kitchenId,
          });
        }

        broadcastEvent('PICKUP_UPDATED', { pickupId: pickup.id });
        return jsonRes(200, { pickup });
      }

      if (pathname.startsWith('/api/admin/kitchens/') && method === 'PATCH') {
        const kitchenId = decodeURIComponent(pathname.replace('/api/admin/kitchens/', ''));
        const kitchen = db.kitchens.find((k) => k.id === kitchenId);
        if (!kitchen) return jsonRes(404, { error: 'Kitchen not found.' });
        if (body.currentRate !== undefined) kitchen.currentRate = Number(body.currentRate);
        if (body.status) kitchen.status = String(body.status);
        saveDb(db);
        await pushRowToGoogleSheet(
          'Kitchen_Signups',
          formatSheetRow('Kitchen_Signups', kitchen),
          kitchen.id
        );
        broadcastEvent('KITCHEN_UPDATED', { kitchenId: kitchen.id });
        return jsonRes(200, { kitchen: sanitizeKitchen(kitchen) });
      }

      const invPayMatch = pathname.match(/^\/api\/admin\/invoices\/([^/]+)\/pay$/);
      if (invPayMatch && method === 'POST') {
        const invId = decodeURIComponent(invPayMatch[1]);
        const inv = db.invoices.find((i) => i.id === invId);
        if (!inv) return jsonRes(404, { error: 'Invoice not found.' });
        inv.paymentStatus = 'Paid via RazorpayX';
        inv.razorpayRef = String(body.razorpayRef || `pay_RZP_${Date.now()}`);
        saveDb(db);

        const kitchen = db.kitchens.find((k) => k.id === inv.kitchenId);
        if (kitchen) {
          await sendFreeConfirmation({
            recipientPhone: kitchen.contact,
            recipientEmail: kitchen.email,
            recipientName: kitchen.name,
            subject: `Payout Credited — ${inv.id}`,
            message: `Rs.${inv.amount} paid via RazorpayX (Ref: ${inv.razorpayRef}) for ${inv.quantity}L UCO collected on ${inv.date}.`,
            kitchenId: kitchen.id,
          });
        }

        broadcastEvent('INVOICE_PAID', { invoiceId: inv.id });
        return jsonRes(200, { invoice: inv });
      }

      if (pathname === '/api/admin/certificates' && method === 'POST') {
        const kitchen = db.kitchens.find((k) => k.id === body.kitchenId) || db.kitchens[0];
        const type = String(body.type || 'UCO Collection Certificate');
        const prefixMap = {
          'UCO Collection Certificate': 'UCO',
          'Pickup Acknowledgement': 'ACK',
          'Sustainability Certificate': 'SUS',
          'Recycling Compliance Certificate': 'COMP',
          'Partner Restaurant Appreciation Certificate': 'APP',
        };
        const code = prefixMap[type] || 'UCO';
        const liters = Number(body.litersDiverted || 100);
        const cert = {
          id: `RCL-${code}-2026-${Math.floor(1000 + Math.random() * 8999)}`,
          type,
          kitchenId: kitchen.id,
          restaurantName: kitchen.name,
          location: kitchen.location,
          period: String(body.period || 'Current Cycle'),
          issueDate: formatShortDate(new Date().toISOString().slice(0, 10)),
          litersDiverted: liters,
          co2SavedKg: Math.round(liters * 2.5),
          status: 'Verified & Active',
        };
        db.certificates = [cert, ...db.certificates];
        saveDb(db);

        await pushRowToGoogleSheet(
          'Issued_Certificates',
          formatSheetRow('Issued_Certificates', cert),
          cert.id
        );

        await sendFreeConfirmation({
          recipientPhone: kitchen.contact,
          recipientEmail: kitchen.email,
          recipientName: kitchen.name,
          subject: `New Certificate Issued: ${cert.id}`,
          message: `Your ${cert.type} (${cert.id}) for ${cert.litersDiverted}L UCO is now live and verifiable on Reclaimo.`,
          kitchenId: kitchen.id,
        });

        broadcastEvent('CERT_ISSUED', { certId: cert.id });
        return jsonRes(201, { certificate: cert });
      }

      if (pathname === '/api/admin/employees' && method === 'POST') {
        const emp = {
          id: `EMP-0${db.employees.length + 1}`,
          name: String(body.name || 'Staff Member'),
          role: String(body.role || 'Collection Executive'),
          zone: String(body.zone || 'Pan-India Regional Hub'),
          vehicle: String(body.vehicle || 'IN-RUCO-01'),
          phone: String(body.phone || ''),
          status: String(body.status || 'Active'),
        };
        db.employees = [emp, ...db.employees];
        saveDb(db);
        broadcastEvent('EMPLOYEE_ADDED', { id: emp.id });
        return jsonRes(201, { employee: emp });
      }

      if (pathname === '/api/admin/careers/openings' && method === 'POST') {
        const title = String(body.title || '').trim();
        const department = String(body.department || 'Operations').trim();
        const location = String(body.location || 'Pan-India').trim();
        const type = String(body.type || 'Full-Time').trim();
        const experience = String(body.experience || '1–3 Years').trim();
        const summary = String(body.summary || '').trim();
        if (!title || !summary) {
          return jsonRes(400, { error: 'Job Title and Role Summary are required.' });
        }
        const openings = db.careerOpenings || [];
        const maxNum = openings.reduce((acc, j) => {
          const m = String(j.id || '').match(/(\d+)$/);
          return m ? Math.max(acc, Number(m[1])) : acc;
        }, 100);
        const job = {
          id: `JOB-${maxNum + 1}`,
          title,
          department,
          location,
          type,
          experience,
          summary,
          status: 'Open',
          postedAt: new Date().toISOString().slice(0, 10),
        };
        db.careerOpenings = [job, ...openings];
        saveDb(db);
        broadcastEvent('CAREER_OPENINGS_UPDATED', { id: job.id });
        return jsonRes(201, { opening: job });
      }

      if (pathname.startsWith('/api/admin/careers/openings/') && method === 'PATCH') {
        const jobId = decodeURIComponent(pathname.replace('/api/admin/careers/openings/', ''));
        const openings = db.careerOpenings || [];
        const job = openings.find((j) => j.id === jobId);
        if (!job) return jsonRes(404, { error: 'Job opening not found.' });
        if (body.title !== undefined) job.title = String(body.title).trim();
        if (body.department !== undefined) job.department = String(body.department).trim();
        if (body.location !== undefined) job.location = String(body.location).trim();
        if (body.type !== undefined) job.type = String(body.type).trim();
        if (body.experience !== undefined) job.experience = String(body.experience).trim();
        if (body.summary !== undefined) job.summary = String(body.summary).trim();
        if (body.status !== undefined) job.status = String(body.status);
        saveDb(db);
        broadcastEvent('CAREER_OPENINGS_UPDATED', { id: job.id });
        return jsonRes(200, { opening: job });
      }

      if (pathname.startsWith('/api/admin/careers/openings/') && method === 'DELETE') {
        const jobId = decodeURIComponent(pathname.replace('/api/admin/careers/openings/', ''));
        const openings = db.careerOpenings || [];
        db.careerOpenings = openings.filter((j) => j.id !== jobId);
        saveDb(db);
        broadcastEvent('CAREER_OPENINGS_UPDATED', { id: jobId });
        return jsonRes(200, { ok: true, id: jobId });
      }

      if (pathname.startsWith('/api/admin/queries/') && method === 'PATCH') {
        const qryId = decodeURIComponent(pathname.replace('/api/admin/queries/', ''));
        const query = (db.contactQueries || []).find((q) => q.id === qryId);
        if (!query) return jsonRes(404, { error: 'Query not found.' });
        query.status = String(body.status || 'Resolved');
        saveDb(db);
        await pushRowToGoogleSheet(
          'Contact_Inquiries',
          formatSheetRow('Contact_Inquiries', query),
          query.id
        );
        broadcastEvent('QUERY_UPDATED', { id: query.id });
        return jsonRes(200, { query });
      }

      if (pathname === '/api/admin/notifications/broadcast' && method === 'POST') {
        const kitchen = db.kitchens.find((k) => k.id === body.targetKitchenId);
        const msgLog = await sendFreeConfirmation({
          recipientPhone: kitchen?.contact || body.recipientPhone,
          recipientEmail: kitchen?.email,
          recipientName: kitchen?.name || 'Partner',
          subject: String(body.title || 'Reclaimo Update'),
          message: String(body.message || ''),
          kitchenId: kitchen?.id || body.targetKitchenId,
        });
        broadcastEvent('NOTIFICATION_SENT', { id: msgLog.id });
        return jsonRes(200, { msgLog });
      }

      if (pathname === '/api/admin/reset-demo' && method === 'POST') {
        resetDbToDefaults();
        broadcastEvent('DEMO_RESET', {});
        return jsonRes(200, { ok: true });
      }
    }

    return jsonRes(404, { error: 'Route not found' });
  } catch (err) {
    return jsonRes(500, { error: err?.message || 'Internal server error' });
  } finally {
    await flushPersistence();
  }
}
