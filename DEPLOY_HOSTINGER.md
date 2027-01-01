# Live Deployment Pathway: `mindmaper.com` (Hostinger) + `app.mindmaper.com`

Every push to `main` on `DanishBashir-003/mindmaper-site` automatically runs:
1. `npm ci`
2. `npm run build` (injecting `PUBLIC_APP_URL`, defaulting to `https://app.mindmaper.com`)
3. `npm run seo:audit` (**blocks broken SEO from going live**)
4. Uploads the built static `dist/` folder (including `.htaccess`, `sitemap.xml`, `robots.txt`, `404.html`) straight into Hostinger `public_html/`.

---

## Step 1 — Get Your 3 Hostinger FTP Values (2 minutes)
In **Hostinger hPanel**:
1. Go to **Websites → mindmaper.com → Manage**.
2. Left sidebar → **Files → FTP Accounts**.
3. Copy:
   - **FTP IP / Hostname** (e.g. `ftp.mindmaper.com` or the server IP shown)
   - **FTP Username** (e.g. `u123456789.mindmaper.com`)
   - **FTP Password** (reset it there if you don't know it)
   - **Directory path:** usually `public_html/` (if Hostinger shows a site-specific folder like `domains/mindmaper.com/public_html/`, copy that exact path!).

> **Important:** Do NOT use Hostinger's built-in "Git" button for an Astro site — Hostinger's Git pull drops raw `src/` files instead of building `dist/`. GitHub Actions builds cleanly and deploys only `dist/`.

---

## Step 2 — Add Secrets to GitHub (2 minutes)
Open: https://github.com/DanishBashir-003/mindmaper-site/settings/secrets/actions

Under **Repository secrets**, add:
| Secret Name | Value |
|---|---|
| `HOSTINGER_FTP_SERVER` | FTP IP / Hostname from Hostinger |
| `HOSTINGER_FTP_USERNAME` | FTP Username from Hostinger |
| `HOSTINGER_FTP_PASSWORD` | FTP Password from Hostinger |

Under **Variables** tab (optional, only if needed):
| Variable Name | Default if unset |
|---|---|
| `PUBLIC_APP_URL` | `https://app.mindmaper.com` |
| `HOSTINGER_DEPLOY_DIR` | `public_html/` *(change only if Hostinger gave a different path like `domains/mindmaper.com/public_html/`)* |
| `PUBLIC_FORM_ENDPOINT` | *(empty — forms stay honestly disabled until set, e.g. Formspree)* |

---

## Step 3 — Trigger Your First Live Deploy
1. Open https://github.com/DanishBashir-003/mindmaper-site/actions
2. Click **Build, SEO Audit & Deploy to Hostinger → Run workflow → Run workflow**.
3. Wait ~45 seconds for green ✅. From that point on, **every push to `main` deploys automatically**!

---

## Step 4 — Wire `app.mindmaper.com` (In-App Subdomain)
In **Hostinger hPanel → Domains → mindmaper.com → DNS / Nameservers**:
- Do **NOT** overwrite your root `@` A record (that serves `mindmaper.com` on Hostinger).
- Add one DNS record for the `app` subdomain pointing to your live app host:
  - **If hosting the app on Vercel (`vercel.json` is already in `AI-Mind-Mapper`):**
    1. Import `DanishBashir-003/AI-Mind-Mapper` into Vercel and add custom domain `app.mindmaper.com`.
    2. Set Vercel env vars (`OPENAI_API_KEY`, `OPENAI_PARTNER_MODEL=gpt-5.6-luna`, Supabase keys, etc.).
    3. In Hostinger DNS, add: **Type `CNAME`**, **Name `app`**, **Target `cname.vercel-dns.com`** (or whatever exact target Vercel shows).
  - **If hosting the app on Google Cloud Run:**
    1. Note: Cloud Run custom domain mappings require a **billed** project (Starter Tier disables them / Secret Manager).
    2. Once mapped in Cloud Run (`clever-wallaby-0ghtt`), add the exact `A` / `AAAA` or `CNAME` record Cloud Run displays for `app`.
- **Interim option:** If `app.mindmaper.com` isn't mapped yet, set GitHub Actions Variable `PUBLIC_APP_URL` to `https://ai-mind-mapper-3622780050.asia-southeast1.run.app` temporarily and switch it to `https://app.mindmaper.com` once DNS is active.

---

## Step 5 — Post-Deploy Verification Checklist
1. Open `https://mindmaper.com/` — homepage loads with HTTPS padlock.
2. Open `http://www.mindmaper.com/` — 301-redirects straight to `https://mindmaper.com/`.
3. Open `https://mindmaper.com/does-not-exist/` — shows custom 404 page (`This branch goes nowhere`).
4. Open `https://mindmaper.com/sitemap.xml` — shows only indexable URLs (`/` and `/pricing/`).
5. Submit `https://mindmaper.com/sitemap.xml` in **Google Search Console** and **Bing Webmaster Tools**.
6. Fill the 3 placeholder FAQ answers on `/pricing/` before promoting it heavily (audit warns until filled).
