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

## 2. Authentication & Credential Management

All logins verify hashed credentials against the backend database (`server/data/db.json`) and show a validation popup if incorrect.

- **Admin Command Panel (`/#/admin`):**
  - Authorized Admin Email: `reclaimo.energy@gmail.com` (update email/password anytime inside **Admin Password & Site** tab).
- **Kitchen Partner Dashboard (`/#/dashboard`):**
  - Demo Kitchen (`KCHN-00123` • XYZ Restaurant): `kitchen@xyzrestaurant.in` / `Kitchen@123`
  - **New Kitchen Sign Up:** Any restaurant can create a new account with their own password via **New Kitchen Sign Up** (syncs to `Kitchen_Signups` sheet automatically) or via OTP Login / Forgot Password.

---

## 3. Connect Your Google Sheet (7 Separate Named Tabs)

All customer submissions automatically route into **7 separate named tabs** inside your Google Spreadsheet:
1. `Kitchen_Signups`
2. `Partner_Applications`
3. `Pickup_Requests`
4. `Contact_Inquiries`
5. `Issued_Certificates`
6. `Career_Applications`
7. `Aggregator_Applications`

**60-Second Setup:**
1. Open [sheets.new](https://sheets.new) -> **Extensions -> Apps Script**.
2. Paste the code from `google-apps-script/Code.gs` and click Save.
3. Click **Deploy -> New deployment -> Web app** (`Execute as: Me`, `Who has access: Anyone`).
4. Paste the generated Web App URL into **Admin Panel -> Google Sheets (7 Tabs)** and click **Save Sheet Webhook URL** -> **Push All 7 Sheets Now**.

---

## 4. Free Confirmation Messaging APIs

When Admin approves a **Pickup Request** or **Partner Application**, confirmations can be sent automatically using any of these free channels (configure inside **Admin Panel -> Free Messaging APIs**):
- **Brevo Free Email REST API:** 300 free emails/day
- **Telegram Bot API:** 100% free unlimited instant alerts
- **CallMeBot Free WhatsApp API:** Free WhatsApp API alerts
- **Built-in 1-Click `wa.me` Confirmation Links & Kitchen Dashboard Notification Bell:** Always active at ₹0 cost.

---

## 5. Live Hosting (Cloudflare Pages, Netlify Functions, Render, Hostinger, AWS)

- **Option A — Cloudflare Pages Full-Stack via Git or Wrangler CLI (`functions/api/[[route]].js` + `wrangler.toml`):**
  - Connect your Git repository directly to Cloudflare Pages (`Build command: npm run build`, `Build output directory: dist`).
  - Cloudflare automatically bundles `functions/api/[[route]].js` using pure Web Standards (`crypto.subtle` PBKDF2 + HMAC-SHA256) so `/api/*` and `POST /api/admin/login` return `200 JSON` directly on `https://reclaimoenergy.com`.
  - **Recommended for Persistent Storage on Cloudflare:** In Cloudflare Pages -> **Settings -> Functions -> KV namespace bindings**, create/bind a KV namespace named **`RECLAIMO_KV`** so approvals, signups, password changes, and vacancies persist globally across all edge PoPs (all submissions also continue pushing live to Google Sheets).
- **Option B — Netlify Full-Stack (`netlify.toml` + `netlify/functions/api.mjs`):**
  - Connect repo or run `npx netlify-cli deploy --prod` from `reclaimo/`.
- **Option C — Persistent Stateful Full-Stack Server (`render.yaml` / Hostinger / DigitalOcean / AWS):**
  - Deploy `reclaimo/` on Render (1-click via `render.yaml`), Hostinger Node.js, AWS EC2, or DigitalOcean App Platform (`npm install && npm run build && npm start`).
  - Set `RECLAIMO_AUTH_SECRET` and `PORT` environment variables.
- Production MySQL 8.0 schema is also provided in `server/schema.sql`.
