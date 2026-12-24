# Reclaimo — Full-Stack Used Cooking Oil Collection & Biodiesel Platform

**From Waste to Worth — Reclaiming Every Drop**

Complete React + Vite + Tailwind CSS Frontend integrated with a Real-Time Node.js REST + SSE Backend, strict cryptographic authentication (`scrypt` + HMAC Bearer tokens), Admin approval workflows, multi-tab Google Sheets sync, free confirmation messaging APIs, SEO optimization, and MySQL production schema.

---

## 1. Quick Start (Local Development)

Run both backend and frontend in two terminals inside `reclaimo/`:

```powershell
# Terminal 1: Start Node.js Backend API + SSE Real-Time Server (Port 5000)
npm run server

# Terminal 2: Start Vite React Frontend (Port 5173, proxies /api -> localhost:5000)
npm run dev
```

Or run the **integrated single-server production build** (serves both API & built React app from port `5000`):

```powershell
npm run build
npm start
```

---

## 2. Default Credentials & Strict Validation

All logins verify hashed credentials against the backend database (`server/data/db.json`) and show an **Invalid Credentials** popup if incorrect.

- **Admin Command Panel (`/#/admin`):**
  - Email: `admin@reclaimo.in`
  - Default Password: `Reclaimo@2026`
  - **Set/Change Admin Password & Email:** Log into Admin Panel -> **Admin Password & Site** tab.
- **Kitchen Partner Dashboard (`/#/dashboard`):**
  - Demo Kitchen (`KCHN-00123` • XYZ Restaurant): `kitchen@xyzrestaurant.in` / `Kitchen@123`
  - **New Kitchen Sign Up:** Any restaurant can create a new account with their own password via **New Kitchen Sign Up** (syncs to `Kitchen_Signups` sheet automatically) or via OTP Login / Forgot Password.

---

## 3. Connect Your Google Sheet (5 Separate Named Tabs)

All customer submissions automatically route into **5 separate named tabs** inside your Google Spreadsheet:
1. `Kitchen_Signups`
2. `Partner_Applications`
3. `Pickup_Requests`
4. `Contact_Inquiries`
5. `Issued_Certificates`

**60-Second Setup:**
1. Open [sheets.new](https://sheets.new) -> **Extensions -> Apps Script**.
2. Paste the code from `google-apps-script/Code.gs` (also copyable inside Admin Panel -> **Google Sheets (5 Tabs)**).
3. Click **Deploy -> New deployment -> Web app** (`Execute as: Me`, `Who has access: Anyone`).
4. Paste the generated Web App URL into **Admin Panel -> Google Sheets (5 Tabs)** and click **Save Sheet Webhook URL** -> **Push All 5 Sheets Now**.

---

## 4. Free Confirmation Messaging APIs

When Admin approves a **Pickup Request** or **Partner Application**, confirmations can be sent automatically using any of these free channels (configure inside **Admin Panel -> Free Messaging APIs**):
- **Brevo Free Email REST API:** 300 free emails/day
- **Telegram Bot API:** 100% free unlimited instant alerts
- **CallMeBot Free WhatsApp API:** Free WhatsApp API alerts
- **Built-in 1-Click `wa.me` Confirmation Links & Kitchen Dashboard Notification Bell:** Always active at ₹0 cost.

---

## 5. Call Now Dialer & Hosting (Hostinger / AWS / DigitalOcean)

- Update your live dispatch phone number anytime in **Admin Panel -> Admin Password & Site** (`Phone Number`). Every **Call** button across the site uses `tel:` links so mobile and desktop dialers pre-fill your number automatically.
- Production MySQL 8.0 schema is provided in `server/schema.sql`.
- Set environment variable `RECLAIMO_AUTH_SECRET` and `PORT` on Hostinger Cloud, AWS EC2, or DigitalOcean App Platform and run `npm run build && npm start`.
