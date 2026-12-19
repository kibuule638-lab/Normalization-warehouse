# SEO Launch Checklist — Normalization Warehouse

This guide tracks hosting settings and post-launch checks that must be applied on the live host after publishing.

## 1. Hosting Environment Note (Google AI Studio Publish / Cloud Run)

- **Current host target:** Google AI Studio Publish (Cloud Run), with an optional custom domain later.
- **Node server status:** This project is currently a pure Vite static multi-page build with **no Node server (`server.ts`)**. Because there is no custom Express/Node server code in the app, security headers, caching headers, and HTTP 404 status codes cannot be enforced by app code today.
- **`public/_headers` caveat:** `public/_headers` is included in Netlify / Cloudflare Pages format for portability if you ever move there. **Google AI Studio Publish (Cloud Run) does not read `_headers`.**
- **Root file serving caveat:** I cannot confirm from inside this build workspace how Google AI Studio Publish routes root static files (`/robots.txt`, `/sitemap.xml`, `/manifest.webmanifest`, `/404.html`) or whether unknown URLs return a real HTTP `404` vs. a soft `200` fallback. **Verify each one on the live URL after publishing.**

## 2. Host Settings to Apply Yourself

Once you attach a custom domain:

1. **Replace `SITE_URL`** in `seo/site.config.mjs` (the single source of truth), then rebuild so canonical tags, Open Graph URLs, `robots.txt`, and `sitemap.xml` all use your real domain.
2. **Choose one canonical host** (`https://example.com` apex *or* `https://www.example.com`) and configure a permanent **301/308 redirect** from the non-canonical host to the canonical host.
3. **Force HTTPS:** Redirect all `http://` requests permanently to `https://`.
4. **Enable compression:** Turn on Brotli (preferred) and gzip fallback for HTML, CSS, JS, SVG, and JSON/webmanifest.
5. **Real 404 status:** Configure the host to serve `/404.html` with HTTP status **`404 Not Found`** for unknown URLs (never a `200 OK` redirect to `/` or `/app/`).
6. **Security & cache headers** (if your host or CDN layer lets you configure them):
   - `Strict-Transport-Security: max-age=31536000; includeSubDomains`
   - `X-Content-Type-Options: nosniff`
   - `Referrer-Policy: strict-origin-when-cross-origin`
   - `Permissions-Policy: camera=(), microphone=(), geolocation=(), interest-cohort=()`
   - `/assets/*`: `Cache-Control: public, max-age=31536000, immutable`
   - HTML pages (`/`, `/app/`, lesson pages): `Cache-Control: public, max-age=300, must-revalidate`

## 3. Live Verification Checklist (Run After Publish)

- [ ] `https://YOUR-DOMAIN/` returns HTTP `200` and raw HTML contains `<title>`, `<meta name="description">`, `<link rel="canonical">`, `<h1>`, and Open Graph tags.
- [ ] `https://YOUR-DOMAIN/app/` returns HTTP `200`, loads the React 3D trainer, and deep links `#stage-0`, `#stage-1`, `#stage-2`, `#stage-3` open the matching stage.
- [ ] `https://YOUR-DOMAIN/robots.txt` returns HTTP `200` with `text/plain` and points to your real `Sitemap:` URL.
- [ ] `https://YOUR-DOMAIN/sitemap.xml` returns HTTP `200` with valid XML listing only indexable `200` URLs.
- [ ] `https://YOUR-DOMAIN/manifest.webmanifest` returns HTTP `200` and icons load cleanly.
- [ ] `https://YOUR-DOMAIN/this-page-does-not-exist/` returns a real HTTP **`404`** status with the friendly `404.html` content and `noindex`.
- [ ] Response headers include HTTPS/HSTS, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, and long caching on `/assets/*`.
- [ ] Note: Full Google Search Console, Bing Webmaster Tools, Schema validator, and Core Web Vitals steps will be completed in Phase 5.
