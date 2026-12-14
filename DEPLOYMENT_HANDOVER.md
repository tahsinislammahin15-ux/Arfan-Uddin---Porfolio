# Arfan Digital Zone — Production Deployment & Client Handover Guide

**Client:** Md Arfan Uddin Sheikh  
**Brand:** Arfan Digital Zone  
**Role:** Facebook Marketing Expert & Social Media Ads Expert  
**Target Architecture:** Static cPanel Web Hosting (Apache) + Supabase (PostgreSQL, Auth, Edge Functions)

---

## 1. Architecture Overview

| Component | Technology | Purpose |
| :--- | :--- | :--- |
| **Frontend SPA** | React 19, TypeScript, Vite, Tailwind CSS v4 | High-performance, mobile-first responsive portfolio website |
| **Web Server** | cPanel Apache (`public_html`) | Static file hosting with `.htaccess` SPA rewriting, caching, and compression |
| **Database & Auth** | Supabase (PostgreSQL 15+) | Row-Level Security (RLS), admin credentials, lead storage, CMS sync |
| **Serverless Backend** | Supabase Edge Function (`submit-contact`) | Honeypot spam defense, IP rate limiting, Telegram alerts, Resend email dispatch |
| **Admin CMS Portal** | Built-in `/admin` route | Content management for services, portfolio, certificates, and inbound leads |

---

## 2. Step 1: Setting Up the Supabase Project

### A. Create Your Supabase Project
1. Go to [supabase.com](https://supabase.com) and create an account or log in.
2. Click **New Project**.
3. Set the project name to `arfan-digital-zone` (or client preference).
4. Generate a strong Database Password and save it securely in a password manager.
5. Select the cloud region closest to your target audience (e.g. `Singapore (ap-southeast-1)` or `India (ap-south-1)` for South Asia).
6. Click **Create new project** and wait ~2 minutes for provisioning.

### B. Run Database Migrations
1. In the Supabase Dashboard, open the **SQL Editor** from the left navigation.
2. Click **New query**.
3. Copy the entire contents of `supabase/schema.sql` from this codebase and paste it into the editor.
4. Click **Run** (Ctrl+Enter / Cmd+Enter).
5. Verify that the following 6 tables were created with RLS enabled:
   - `admin_users`
   - `site_settings`
   - `services`
   - `portfolio_projects`
   - `certificates`
   - `contact_messages`

### C. Whitelist Your Admin Email
In the SQL Editor, execute the following SQL to authorize your email address for `/admin` access:
```sql
INSERT INTO public.admin_users (email, role)
VALUES ('arfandigital.bd@gmail.com', 'owner')
ON CONFLICT (email) DO NOTHING;
```
*(You may repeat this for any secondary email, such as your Google login account).*

### D. Configure Authentication Providers
1. In Supabase Dashboard, go to **Authentication** -> **Providers**.
2. **Email Provider:**
   - Ensure **Enable Email provider** is turned **ON**.
   - Optional: Disable "Confirm email" if you want instant login after registering.
3. **Google Sign-In (Optional):**
   - If you want 1-click Google login on `/admin`, configure Google OAuth credentials in **Authentication** -> **Providers** -> **Google**.
4. Retrieve your public API credentials from **Project Settings** -> **API**:
   - **Project URL:** `https://<your-project-id>.supabase.co`
   - **Project API Keys -> `anon` `public` key:** `eyJhbGciOi...`

---

## 3. Step 2: Deploying the Edge Function (`submit-contact`)

The contact form uses a serverless Edge Function located in `supabase/functions/submit-contact/index.ts` to process leads securely, block bots, enforce rate limits, and send real-time alerts.

### A. Install and Link Supabase CLI
Run the following commands on your local machine:
```bash
# 1. Login to Supabase CLI
npx supabase login

# 2. Link to your project (find your Project Ref in Project Settings -> General)
npx supabase link --project-ref <your-project-ref>
```

### B. Configure Edge Function Secrets
Set your private notification keys (never store these in `.env` or Git):
```bash
# Telegram Instant Notifications (Optional but recommended)
npx supabase secrets set TELEGRAM_BOT_TOKEN="your_telegram_bot_token"
npx supabase secrets set TELEGRAM_CHAT_ID="your_telegram_chat_id"

# Resend Email Dispatch (Optional)
npx supabase secrets set RESEND_API_KEY="re_123456789"

# Rate Limit Salt (Any random string)
npx supabase secrets set RATE_LIMIT_SALT="arfan_secret_salt_2026"
```

> **How to create a free Telegram Bot for notifications:**
> 1. In Telegram, search for `@BotFather` and send `/newbot`.
> 2. Follow instructions to name your bot (e.g. `ArfanLeadsBot`) and copy the API token.
> 3. Start a chat with your new bot, then search for `@userinfobot` to get your Telegram numerical Chat ID.

### C. Deploy the Function
```bash
npx supabase functions deploy submit-contact --no-verify-jwt
```
*(The `--no-verify-jwt` flag allows public visitors on the contact form to submit inquiries without needing a Supabase user account).*

---

## 4. Step 3: Frontend Build & cPanel Deployment

### A. Configure Local Environment Variables
Create a file named `.env` in the root of the project (copying from `.env.example`):
```bash
cp .env.example .env
```
Fill in your production values:
```env
VITE_SUPABASE_URL="https://your-project-id.supabase.co"
VITE_SUPABASE_ANON_KEY="your-anon-public-key"
VITE_SITE_URL="https://arfandigitalzone.com"
VITE_GA4_ID="G-XXXXXXXXXX"
```

### B. Build for Production
Run the build command:
```bash
npm run build
```
This produces an optimized, minified `dist/` folder containing:
- `index.html` (SPA entry point)
- `.htaccess` (Apache routing rules, Gzip compression, and caching headers)
- `assets/` (Content-hashed JS and CSS bundles)
- `images/` (`arfan-hero.jpg`, `arfan-about.jpg`, and media assets)
- `robots.txt` and `sitemap.xml`
- `favicon.svg`

### C. Upload to cPanel
1. Log into your cPanel account.
2. Open **File Manager** and navigate to your domain's document root (typically `public_html` or a subfolder if using an addon domain).
3. In File Manager settings (top-right gear icon), check **"Show Hidden Files (dotfiles)"** so `.htaccess` is visible.
4. Upload all files from your local `dist/` folder directly into `public_html/`:
   - Either compress `dist/` into a `.zip` file, upload it, and use cPanel's **Extract** button,
   - Or upload via SFTP/FTP (e.g. FileZilla).
5. Ensure the structure inside `public_html/` is:
   ```text
   public_html/
   ├── .htaccess
   ├── favicon.svg
   ├── index.html
   ├── robots.txt
   ├── sitemap.xml
   ├── assets/
   │   ├── index-[hash].js
   │   └── index-[hash].css
   └── images/
       ├── arfan-hero.jpg
       └── arfan-about.jpg
   ```
6. In cPanel **SSL/TLS Status**, ensure AutoSSL is active and your domain has a valid HTTPS certificate.

---

## 5. Step 4: Media Assets & Client Photography

The website includes pre-configured portrait photo hooks:
1. **Hero Portrait:** `public/images/arfan-hero.jpg`
   - Description: Navy suit with blue modern geometric background.
   - Used on: Home Page Hero section.
2. **About Portrait:** `public/images/arfan-about.jpg`
   - Description: Formal black suit on clean neutral/grey background.
   - Used on: About Page Story section.

### Replacing Images:
- You can replace these images at any time by replacing the JPG files in `public_html/images/`.
- For portfolio case studies and certificates, log into `/admin` and paste image URLs or upload images to Supabase Storage.
- When an image URL is pending or empty, the application renders a branded Navy & Gold placeholder card so the layout always looks polished.

---

## 6. Step 5: Admin CMS Operations

### A. Accessing the Portal
- URL: `https://yourdomain.com/admin`
- Enter your whitelisted email address (`arfandigital.bd@gmail.com`).
- On first visit, click **"Sign Up / Register"** to set your initial password.
- You can now log in securely.

### B. What You Can Manage via `/admin`:
1. **Site Settings & Bio:**
   - Tagline and hero value proposition.
   - About bio paragraphs, mission, and vision statements.
   - Live milestone metrics (e.g. 6.3K → 10K Followers).
   - Social channels (Telegram handle, Facebook page URL).
2. **Services Management:**
   - Add, edit, reorder, or temporarily hide services.
   - Edit short descriptions and bulleted deliverables.
   - *Strict Rule: No prices are shown anywhere on the website.*
3. **Portfolio & Case Studies:**
   - Add new client success stories.
   - Star projects to feature them on the Home Page.
   - Record Before/After follower growth and campaign metrics.
4. **Certificates & Credentials:**
   - Add completed certifications (MOS IT BD) or ongoing training programs.
   - Manage credentials with issue dates and verification badges.
5. **Contact Inquiries & Leads:**
   - View inbound leads submitted through the contact form.
   - Filter by New or Read.
   - 1-click **Export CSV** to download leads for Excel or CRM.
   - Direct call/dial action buttons for Bangladesh and international numbers.

---

## 7. Step 6: Handover Verification Checklist

Before signing off on client handover, verify the following:

- [ ] **HTTPS:** Website loads securely over `https://` with no mixed-content warnings.
- [ ] **SPA Direct Routing:** Navigating directly to `/about`, `/services`, `/portfolio`, `/certificates`, `/contact`, and `/admin` loads properly without 404 errors (verified by `.htaccess`).
- [ ] **Admin Authentication:** Logging into `/admin` works with the whitelisted owner email.
- [ ] **Lead Delivery:** Submitting a test lead on `/contact` creates a record in the Supabase `contact_messages` table and (if configured) triggers Telegram and email notifications.
- [ ] **Mobile Responsiveness:** Layout renders at 360px width with no horizontal scrolling or clipped text.
- [ ] **SEO Verification:** Social share cards and OpenGraph tags display correctly when shared on Facebook or Telegram.
- [ ] **Credentials Handover:** Client has received their Supabase credentials, cPanel hosting login, and repository archive.
