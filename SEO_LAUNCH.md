# SEO Launch Checklist — Normalization Warehouse

Short, phone-friendly checklist to launch and verify Normalization Warehouse after publishing.

## Before You Start (Host Note)

- This project is a static Vite multi-page build on **Google AI Studio Publish (Cloud Run)** with no custom Node server.
- `public/_headers` is kept for portability (Netlify / Cloudflare Pages), but **Cloud Run does not read `_headers`**.
- Unknown URLs and root files (`/robots.txt`, `/sitemap.xml`, `/404.html`) must be checked live after publishing.

## Step-by-Step Checklist

### (a) Publish & Set Your Real URL Once
- [ ] Publish the app and copy the live HTTPS URL (or your custom domain once connected).
- [ ] Open `seo/site.config.mjs` and replace `SITE_URL` (`'https://YOUR-DOMAIN'`) with your live URL (no trailing slash).
- [ ] Run `npm run build` and `npm run seo:check -- --strict` to confirm **0 FAIL** and **0 WARN**.
- [ ] Republish the updated build.

### (b) Verify in Google Search Console (HTML Tag — Phone Friendly)
- [ ] Open [Google Search Console](https://search.google.com/search-console) and add a **URL prefix** property matching `SITE_URL`.
- [ ] Pick **HTML tag** verification (no DNS editing needed).
- [ ] Copy only the value inside `content="..."` (not the full `<meta>` tag).
- [ ] Paste it into `GOOGLE_SITE_VERIFICATION` in `seo/site.config.mjs`.
- [ ] Rebuild (`npm run build`), republish, then tap **Verify** in Search Console.

### (c) Submit Sitemap & Import into Bing
- [ ] In Search Console → **Sitemaps**, submit `sitemap.xml`.
- [ ] Open [Bing Webmaster Tools](https://www.bing.com/webmasters) and choose **Import from Google Search Console** (fastest on a phone).
- [ ] If you ever verify Bing manually instead, paste its `msvalidate.01` content value into `BING_SITE_VERIFICATION` in `seo/site.config.mjs`, rebuild, and republish.

### (d) Check Live Files & Real 404 Status
- [ ] Open `/robots.txt` on your live site and confirm it shows `Sitemap: https://YOUR-LIVE-URL/sitemap.xml`.
- [ ] Open `/sitemap.xml` and confirm it shows valid XML listing `/`, `/app/`, and your 11 static pages.
- [ ] Open a made-up URL like `/this-page-does-not-exist/` on your live site.
- [ ] Paste that made-up URL into a free online HTTP status checker (e.g., `httpstatus.io`) and confirm it returns a **real `404`** status (not `200`).
- [ ] Also confirm `/`, `/app/`, and `/first-normal-form-1nf/` return **`200`**.

### (e) Request Indexing via URL Inspection
- [ ] In Search Console → **URL Inspection**, inspect and request indexing for:
  - [ ] `/` (Home)
  - [ ] `/app/` (3D Trainer)
  - [ ] `/database-normalization-explained/`
  - [ ] `/first-normal-form-1nf/`
  - [ ] `/second-normal-form-2nf/`
  - [ ] `/third-normal-form-3nf/`
  - [ ] `/database-anomalies-insert-update-delete/`
  - [ ] `/normalization-vs-denormalization/`
  - [ ] `/bcnf-vs-3nf/`
  - [ ] `/database-normalization-quiz/`
  - [ ] `/glossary/`

### (f) Review Reports After ~28 Days
- [ ] Open Search Console → **Page Indexing** and fix any unexpected exclusions or soft-404s.
- [ ] Open Search Console → **Core Web Vitals** (Mobile & Desktop) and check LCP, INP, and CLS.
- [ ] Check **Performance** queries to see which beginner normalization searches bring impressions.

### (g) Promotion Ideas (Rule: No Spam, No Bought Links)
- [ ] Share a short demo video or screenshot thread in genuine student/developer communities (classmates, university CS/IT groups, GitHub README, LinkedIn/Dev.to write-up).
- [ ] Answer real beginner questions about 1NF, 2NF, or 3NF on forums and link a specific guide only when it directly helps answer the question.
- [ ] Ask teachers, study groups, or campus coding clubs if they want to link the free 3D trainer as a study resource.
- [ ] Never buy backlinks, join link-swap schemes, or mass-post identical links.
