const ADMIN_SEED_HASH =
  'pbkdf2$100000$04af548c1cd33ca0e77d391a9aaabb01$cebd7c8414b4c09455ce02b547e55a308ebd234244c97c11d4e250bb19d68b3a';
const KITCHEN_SEED_HASH =
  'pbkdf2$100000$69515ae0634a25471e21fd847f4929ef$f18b88729a91d426b2ff60504291740423b73f3fb5ae84ebb66c64cb0d8b4bef';

export function buildInitialData() {
  return {
    adminAccount: {
      id: 'ADMIN-01',
      name: 'Reclaimo Sustainable Energy Admin',
      email: 'reclaimo.energy@gmail.com',
      passwordHash: ADMIN_SEED_HASH,
      updatedAt: new Date().toISOString(),
    },

    siteSettings: {
      phoneDisplay: '+91 62070 79618',
      phoneTel: '+916207079618',
      whatsappNumber: '916207079618',
      email: 'reclaimo.energy@gmail.com',
      supportEmail: 'reclaimo.energy@gmail.com',
      officeAddress: 'Pan-India Operations & National Dispatch Hub, New Delhi, India',
      defaultRatePerLitre: 35,
    },

    integrations: {
      googleSheetWebhookUrl: '',
      googleSheetName: 'Reclaimo Operations Master Sheet',
      brevoApiKey: '',
      brevoSenderEmail: 'reclaimo.energy@gmail.com',
      brevoSenderName: 'Reclaimo Sustainable Energy',
      telegramBotToken: '',
      telegramChatId: '',
      callmebotApiKey: '',
      callmebotDefaultPhone: '',
    },

    kitchens: [
      {
        id: 'KCHN-00131',
        name: 'Shree Shyam Bhandar',
        ownerName: 'Ramesh Agrawal',
        location: 'Varanasi, Uttar Pradesh',
        contact: '+91 9415223344',
        email: 'kitchen@shreeshyambhandar.in',
        passwordHash: KITCHEN_SEED_HASH,
        gst: '09AAACS1122K1Z4',
        fssai: '12724055000311',
        currentRate: 36,
        category: 'Traditional Sweets & Namkeen',
        status: 'Active',
        joinedDate: '2024-04-12',
      },
      {
        id: 'KCHN-00123',
        name: 'XYZ Restaurant',
        ownerName: 'Rajesh Rawat',
        location: 'Rajpur Road, Dehradun',
        contact: '+91 9412055667',
        email: 'kitchen@xyzrestaurant.in',
        passwordHash: KITCHEN_SEED_HASH,
        gst: '05AAACX1234M1Z5',
        fssai: '12624005000412',
        currentRate: 36,
        category: 'Fine Dining & North Indian',
        status: 'Active',
        joinedDate: '2024-06-15',
      },
      {
        id: 'KCHN-00132',
        name: 'Surbhi Sweets',
        ownerName: 'Mahesh Gupta',
        location: 'Varanasi, Uttar Pradesh',
        contact: '+91 9450112233',
        email: 'ops@surbhisweets.in',
        passwordHash: KITCHEN_SEED_HASH,
        gst: '09AAACS5544M1Z9',
        fssai: '12724055000518',
        currentRate: 36,
        category: 'Heritage Sweet House & Catering',
        status: 'Active',
        joinedDate: '2024-05-18',
      },
      {
        id: 'KCHN-00124',
        name: 'Doon Heritage Hotel',
        ownerName: 'Chef Raghavendra Nair',
        location: 'Chakrata Road, Dehradun',
        contact: '+91 9811223344',
        email: 'chef@doonheritage.in',
        passwordHash: KITCHEN_SEED_HASH,
        gst: '05AAACD9821K1Z2',
        fssai: '12623008001120',
        currentRate: 38,
        category: '4-Star Hospitality',
        status: 'Active',
        joinedDate: '2023-11-04',
      },
      {
        id: 'KCHN-00133',
        name: 'Govind Sweets',
        ownerName: 'Dinesh Kesari',
        location: 'Varanasi, Uttar Pradesh',
        contact: '+91 9415889900',
        email: 'contact@govindsweets.in',
        passwordHash: KITCHEN_SEED_HASH,
        gst: '09AAACG7788N1Z1',
        fssai: '12724055000812',
        currentRate: 36,
        category: 'Mithai & Bulk Kitchen',
        status: 'Active',
        joinedDate: '2024-07-02',
      },
      {
        id: 'KCHN-00126',
        name: 'Ganga View Cloud Kitchen',
        ownerName: 'Ananya Deshmukh',
        location: 'GMS Road, Dehradun',
        contact: '+91 9897112233',
        email: 'ops@gangaviewkitchens.in',
        passwordHash: KITCHEN_SEED_HASH,
        gst: '05AAACG4419P1Z1',
        fssai: '12624009000315',
        currentRate: 37,
        category: 'Cloud Kitchen Hub',
        status: 'Active',
        joinedDate: '2024-08-10',
      },
    ],

    partnerApplications: [
      {
        id: 'APP-3001',
        restaurantName: 'Doon Spice Courtyard',
        ownerName: 'Harish Joshi',
        phone: '+91 9756123450',
        email: 'owner@doonspice.in',
        area: 'Sahastradhara Road, Dehradun',
        monthlyVolume: '250–600 Litres',
        fssaiNo: '12625004000789',
        status: 'Pending',
        submittedAt: 'Today, 10:40 AM',
      },
    ],

    pickups: [
      {
        id: 'PKP-1001',
        kitchenId: 'KCHN-00123',
        restaurantName: 'XYZ Restaurant',
        ownerName: 'Rajesh Rawat',
        mobile: '+91 9412055667',
        address: 'Rajpur Road, Dehradun',
        pickupDate: '2025-07-12',
        displayDate: '12 Jul 2025',
        rate: 34,
        quantity: 60,
        status: 'Completed',
        trackingStage: 4,
        driverName: 'Manoj Negi (UK07 CC 4567)',
        tpcReading: '18.2%',
        remarks: 'Drum #D-14 clean swap',
        oilImages: [],
      },
      {
        id: 'PKP-1002',
        kitchenId: 'KCHN-00123',
        restaurantName: 'XYZ Restaurant',
        ownerName: 'Rajesh Rawat',
        mobile: '+91 9412055667',
        address: 'Rajpur Road, Dehradun',
        pickupDate: '2025-08-18',
        displayDate: '18 Aug 2025',
        rate: 35,
        quantity: 80,
        status: 'Completed',
        trackingStage: 4,
        driverName: 'Manoj Negi (UK07 CC 4567)',
        tpcReading: '19.4%',
        remarks: 'Monthly routine pickup',
        oilImages: [],
      },
      {
        id: 'PKP-1003',
        kitchenId: 'KCHN-00123',
        restaurantName: 'XYZ Restaurant',
        ownerName: 'Rajesh Rawat',
        mobile: '+91 9412055667',
        address: 'Rajpur Road, Dehradun',
        pickupDate: '2025-09-22',
        displayDate: '22 Sep 2025',
        rate: 35.67,
        quantity: 90,
        status: 'Completed',
        trackingStage: 4,
        driverName: 'Pradeep Chauhan (UK07 TA 1120)',
        tpcReading: '17.5%',
        remarks: 'Festive fryer cleanout',
        oilImages: [],
      },
      {
        id: 'PKP-1004',
        kitchenId: 'KCHN-00123',
        restaurantName: 'XYZ Restaurant',
        ownerName: 'Rajesh Rawat',
        mobile: '+91 9412055667',
        address: 'Rajpur Road, Dehradun',
        pickupDate: '2025-10-10',
        displayDate: '10 Oct 2025',
        rate: 35,
        quantity: 20,
        status: 'Completed',
        trackingStage: 4,
        driverName: 'Manoj Negi (UK07 CC 4567)',
        tpcReading: '16.8%',
        remarks: 'Morning gate pickup',
        oilImages: [],
      },
      {
        id: 'PKP-1005',
        kitchenId: 'KCHN-00123',
        restaurantName: 'XYZ Restaurant',
        ownerName: 'Rajesh Rawat',
        mobile: '+91 9412055667',
        address: 'Rajpur Road, Dehradun',
        pickupDate: '2025-10-25',
        displayDate: '25 Oct 2025',
        rate: 36,
        quantity: 35,
        status: 'Scheduled',
        trackingStage: 1,
        driverName: 'Manoj Negi (UK07 CC 4567)',
        tpcReading: 'Pending',
        remarks: 'Scheduled bi-weekly Rajpur Road slot',
        oilImages: [],
      },
      {
        id: 'PKP-1006',
        kitchenId: 'KCHN-00124',
        restaurantName: 'Doon Heritage Hotel',
        ownerName: 'Chef Raghavendra Nair',
        mobile: '+91 9811223344',
        address: 'Chakrata Road, Dehradun',
        pickupDate: '2025-10-14',
        displayDate: '14 Oct 2025',
        rate: 38,
        quantity: 180,
        status: 'Completed',
        trackingStage: 4,
        driverName: 'Pradeep Chauhan (UK07 TA 1120)',
        tpcReading: '18.9%',
        remarks: 'Banquet fryer tanks',
        oilImages: [],
      },
      {
        id: 'PKP-1007',
        kitchenId: 'KCHN-00125',
        restaurantName: 'Pahadi Tadka Kitchen',
        ownerName: 'Sandeep Bisht',
        mobile: '+91 9760554433',
        address: 'Jakhan, Dehradun',
        pickupDate: '2025-10-26',
        displayDate: '26 Oct 2025',
        rate: 36,
        quantity: 95,
        status: 'En Route',
        trackingStage: 2,
        driverName: 'Manoj Negi (UK07 CC 4567)',
        tpcReading: 'Pending',
        remarks: 'Back service lane entry',
        oilImages: [],
      },
      {
        id: 'PKP-1008',
        kitchenId: 'KCHN-00126',
        restaurantName: 'Ganga View Cloud Kitchen',
        ownerName: 'Ananya Deshmukh',
        mobile: '+91 9897112233',
        address: 'GMS Road, Dehradun',
        pickupDate: '2025-10-12',
        displayDate: '12 Oct 2025',
        rate: 37,
        quantity: 145,
        status: 'Completed',
        trackingStage: 4,
        driverName: 'Suraj Gusain (UK07 CB 8821)',
        tpcReading: '17.1%',
        remarks: '3 x 50L sealed drums',
        oilImages: [],
      },
    ],

    certificates: [
      {
        id: 'RCL-UCO-2026-0101',
        type: 'UCO Collection Certificate',
        kitchenId: 'KCHN-00123',
        restaurantName: 'XYZ Restaurant',
        location: 'Rajpur Road, Dehradun',
        period: 'Q3–Q4 2025 Batch',
        issueDate: '10 Oct 2025',
        litersDiverted: 250,
        co2SavedKg: 625,
        status: 'Verified & Active',
      },
      {
        id: 'RCL-SUS-2026-0102',
        type: 'Sustainability Certificate',
        kitchenId: 'KCHN-00124',
        restaurantName: 'Doon Heritage Hotel',
        location: 'Chakrata Road, Dehradun',
        period: 'October 2025',
        issueDate: '15 Oct 2025',
        litersDiverted: 640,
        co2SavedKg: 1600,
        status: 'Verified & Active',
      },
      {
        id: 'RCL-COMP-2026-0103',
        type: 'Recycling Compliance Certificate',
        kitchenId: 'KCHN-00126',
        restaurantName: 'Ganga View Cloud Kitchen',
        location: 'GMS Road, Dehradun',
        period: 'FY 2025–26 Audit',
        issueDate: '12 Oct 2025',
        litersDiverted: 520,
        co2SavedKg: 1300,
        status: 'Verified & Active',
      },
      {
        id: 'RCL-APP-2026-0104',
        type: 'Partner Restaurant Appreciation Certificate',
        kitchenId: 'KCHN-00127',
        restaurantName: 'Mussoorie Mist Resort',
        location: 'Mussoorie Road, Dehradun',
        period: 'Annual Green Award 2025',
        issueDate: '01 Oct 2025',
        litersDiverted: 780,
        co2SavedKg: 1950,
        status: 'Verified & Active',
      },
      {
        id: 'RCL-ACK-2026-0105',
        type: 'Pickup Acknowledgement',
        kitchenId: 'KCHN-00123',
        restaurantName: 'XYZ Restaurant',
        location: 'Rajpur Road, Dehradun',
        period: 'Batch PKP-1004',
        issueDate: '10 Oct 2025',
        litersDiverted: 20,
        co2SavedKg: 50,
        status: 'Verified & Active',
      },
    ],

    invoices: [
      {
        id: 'INV-2025-1004',
        pickupId: 'PKP-1004',
        kitchenId: 'KCHN-00123',
        restaurantName: 'XYZ Restaurant',
        date: '10 Oct 2025',
        quantity: 20,
        rate: 35,
        amount: 700,
        paymentStatus: 'Paid via RazorpayX',
        razorpayRef: 'pay_RZP_991428DDN',
      },
      {
        id: 'INV-2025-1003',
        pickupId: 'PKP-1003',
        kitchenId: 'KCHN-00123',
        restaurantName: 'XYZ Restaurant',
        date: '22 Sep 2025',
        quantity: 90,
        rate: 35.67,
        amount: 3210,
        paymentStatus: 'Paid via RazorpayX',
        razorpayRef: 'pay_RZP_882190DDN',
      },
      {
        id: 'INV-2025-1006',
        pickupId: 'PKP-1006',
        kitchenId: 'KCHN-00124',
        restaurantName: 'Doon Heritage Hotel',
        date: '14 Oct 2025',
        quantity: 180,
        rate: 38,
        amount: 6840,
        paymentStatus: 'Paid via RazorpayX',
        razorpayRef: 'pay_RZP_774312DDN',
      },
      {
        id: 'INV-2025-1008',
        pickupId: 'PKP-1008',
        kitchenId: 'KCHN-00126',
        restaurantName: 'Ganga View Cloud Kitchen',
        date: '12 Oct 2025',
        quantity: 145,
        rate: 37,
        amount: 5365,
        paymentStatus: 'Pending Payout',
        razorpayRef: 'Pending Settlement',
      },
    ],

    employees: [
      {
        id: 'EMP-01',
        name: 'Manoj Negi',
        role: 'Senior Collection Driver',
        zone: 'North India Route Hub',
        vehicle: 'UP65 CC 4567',
        phone: '+91 97190 11223',
        status: 'On Route',
      },
      {
        id: 'EMP-02',
        name: 'Pradeep Chauhan',
        role: 'Collection Executive',
        zone: 'Varanasi & Lucknow Sector',
        vehicle: 'UP65 TA 1120',
        phone: '+91 97190 44556',
        status: 'Active',
      },
      {
        id: 'EMP-03',
        name: 'Suraj Gusain',
        role: 'Bulk Tanker Driver',
        zone: 'Pan-India Bio-Refinery Logistics',
        vehicle: 'DL01 CB 8821',
        phone: '+91 97190 77889',
        status: 'On Route',
      },
      {
        id: 'EMP-04',
        name: 'Dr. Meera Bisht',
        role: 'Lab Quality Chemist',
        zone: 'Central Bio-Refinery Quality Lab',
        vehicle: 'Lab Lead',
        phone: '+91 98370 99001',
        status: 'Active',
      },
    ],

    careerApplications: [],

    notifications: [
      {
        id: 'NTF-1',
        targetKitchenId: 'KCHN-00123',
        title: 'Upcoming UCO Pickup Reminder',
        message: 'Your next pickup is due on 25 Oct 2025 (Rate locked at ₹36/L).',
        channel: 'SMS + Email',
        timestamp: 'Today, 09:30 AM',
        read: false,
      },
      {
        id: 'NTF-2',
        targetKitchenId: 'KCHN-00123',
        title: 'Payout Credited — INV-2025-1004',
        message: '₹700 settled via RazorpayX for 20 L UCO collected on 10 Oct 2025.',
        channel: 'Email + WhatsApp',
        timestamp: '10 Oct 2025',
        read: true,
      },
    ],

    aggregators: [
      {
        id: 'AGG-101',
        name: 'Kashi Biofuel & UCO Network',
        number: '+91 98395 61204',
        place: 'Varanasi, Uttar Pradesh',
        status: 'Registered & Active',
        joinedDate: '2025-10-18',
      },
      {
        id: 'AGG-102',
        name: 'Himalayan Eco Oil Collectors',
        number: '+91 97604 88192',
        place: 'Dehradun, Uttarakhand',
        status: 'Registered & Active',
        joinedDate: '2025-11-04',
      },
      {
        id: 'AGG-103',
        name: 'Awadh Clean Energy Logistics',
        number: '+91 99352 44019',
        place: 'Lucknow, Uttar Pradesh',
        status: 'Registered & Active',
        joinedDate: '2025-12-11',
      },
      {
        id: 'AGG-104',
        name: 'Rajputana Bio-Feedstock Hub',
        number: '+91 98290 73155',
        place: 'Jaipur, Rajasthan',
        status: 'Registered & Active',
        joinedDate: '2026-01-22',
      },
    ],

    aggregatorApplications: [],

    careerOpenings: [
      {
        id: 'JOB-101',
        title: 'Fleet & Route Operations Coordinator',
        department: 'Logistics & Supply Chain',
        location: 'Varanasi & Lucknow, UP',
        type: 'Full-Time',
        experience: '2–5 Years',
        summary: 'Coordinate daily sealed UCO drum pickup routes, driver dispatch SLAs, and partner kitchen scheduling.',
        status: 'Open',
        postedAt: '2026-12-01',
      },
      {
        id: 'JOB-102',
        title: 'B2B Hospitality Partnerships Manager',
        department: 'Partner Growth',
        location: 'Pan-India (Delhi NCR / Mumbai / Bengaluru)',
        type: 'Full-Time',
        experience: '3–6 Years',
        summary: 'Onboard multi-city hotel chains, sweet houses, QSR brands, and cloud kitchens into our RUCO network.',
        status: 'Open',
        postedAt: '2026-12-02',
      },
      {
        id: 'JOB-103',
        title: 'Biodiesel Quality & TPC Lab Chemist',
        department: 'Quality & Refining',
        location: 'Regional Bio-Refinery Hubs (Pan-India)',
        type: 'Full-Time',
        experience: '1–4 Years',
        summary: 'Perform FFA, moisture, TPC, and IS 15607 fuel parameter testing across incoming UCO batches.',
        status: 'Open',
        postedAt: '2026-12-03',
      },
      {
        id: 'JOB-104',
        title: 'Field Collection & Kitchen Audit Executive',
        department: 'Field Operations',
        location: 'Multiple Cities (Varanasi / Dehradun / Jaipur)',
        type: 'Full-Time',
        experience: '1–3 Years',
        summary: 'Execute clean drum swaps, digital weighing slips, and on-site TPC probes at partner restaurants.',
        status: 'Open',
        postedAt: '2026-12-04',
      },
      {
        id: 'JOB-105',
        title: 'FSSAI RUCO Compliance & ESG Analyst',
        department: 'Compliance & Legal',
        location: 'Hybrid / Pan-India',
        type: 'Full-Time',
        experience: '2–4 Years',
        summary: 'Manage state PCB authorizations, RUCO audits, and enterprise carbon-savings reports.',
        status: 'Open',
        postedAt: '2026-12-05',
      },
      {
        id: 'JOB-106',
        title: 'IoT & Full-Stack Operations Engineer',
        department: 'Engineering',
        location: 'Remote / Pan-India',
        type: 'Full-Time',
        experience: '2–5 Years',
        summary: 'Scale our Kitchen Dashboard, Admin Dispatch Console, automated Google/ERP pipelines, and smart drum sensors.',
        status: 'Open',
        postedAt: '2026-12-06',
      },
    ],

    contactQueries: [
      {
        id: 'QRY-201',
        from: 'KCHN-00123 • XYZ Restaurant',
        phone: '+91 9412055667',
        subject: 'Additional 50L Sealed Drum Request',
        message:
          'We have a weekend catering order—please send one extra 50L drum with the upcoming van.',
        date: 'Today, 11:05 AM',
        status: 'Open',
      },
    ],

    sheetSyncLogs: [],
    messageLogs: [],
    otpStore: {},
  };
}

let dbCache = null;
let persistenceAdapter = null;
let pendingWritePromise = Promise.resolve();
let dirtyFlag = false;

export function setPersistenceAdapter(adapter) {
  persistenceAdapter = adapter;
}

export function hydrateMemoryDb(seedObj) {
  dbCache = { ...buildInitialData(), ...(seedObj || {}) };
  dirtyFlag = false;
  return dbCache;
}

export async function initEdgeStore(kvNamespace, bundledSeedObj) {
  if (kvNamespace && typeof kvNamespace.get === 'function') {
    setPersistenceAdapter({
      async writeAsync(state) {
        await kvNamespace.put('reclaimo_db_v1', JSON.stringify(state));
      },
    });
    await pendingWritePromise.catch(() => {});
    try {
      const stored = await kvNamespace.get('reclaimo_db_v1', 'json');
      if (stored && typeof stored === 'object') {
        const localTs = Number(dbCache?._kvUpdatedAt || 0);
        const storedTs = Number(stored?._kvUpdatedAt || 0);
        if (!dbCache || storedTs >= localTs) {
          return hydrateMemoryDb(stored);
        }
        return dbCache;
      }
    } catch {
      // fallback to bundled seed
    }
    if (!dbCache) {
      const seeded = hydrateMemoryDb(bundledSeedObj);
      seeded._kvUpdatedAt = Date.now();
      try {
        await kvNamespace.put('reclaimo_db_v1', JSON.stringify(seeded));
      } catch {
        // ignore write failure on initial seed
      }
      return seeded;
    }
    return dbCache;
  }

  if (!dbCache) {
    return hydrateMemoryDb(bundledSeedObj);
  }
  return dbCache;
}

export function getDb() {
  if (dbCache) return dbCache;
  if (persistenceAdapter && typeof persistenceAdapter.readSync === 'function') {
    const loaded = persistenceAdapter.readSync();
    if (loaded) {
      dbCache = { ...buildInitialData(), ...loaded };
      return dbCache;
    }
  }
  dbCache = buildInitialData();
  return saveDb(dbCache);
}

export function saveDb(nextState) {
  const prevTs = Number(dbCache?._kvUpdatedAt || 0);
  dbCache = {
    ...nextState,
    _kvUpdatedAt: Math.max(Date.now(), prevTs + 1),
  };
  dirtyFlag = true;
  if (persistenceAdapter && typeof persistenceAdapter.writeSync === 'function') {
    persistenceAdapter.writeSync(dbCache);
    dirtyFlag = false;
  }
  if (persistenceAdapter && typeof persistenceAdapter.writeAsync === 'function') {
    const snapshot = dbCache;
    pendingWritePromise = pendingWritePromise
      .catch(() => {})
      .then(() => persistenceAdapter.writeAsync(snapshot))
      .then(() => {
        dirtyFlag = false;
      });
  }
  return dbCache;
}

export async function flushPersistence() {
  if (persistenceAdapter && typeof persistenceAdapter.writeAsync === 'function') {
    await pendingWritePromise.catch(() => {});
  }
}

export function resetDbToDefaults() {
  const fresh = buildInitialData();
  return saveDb(fresh);
}

export function sanitizeKitchen(k) {
  if (!k) return null;
  const { passwordHash, ...rest } = k;
  return rest;
}
