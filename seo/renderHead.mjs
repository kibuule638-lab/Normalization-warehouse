import { SITE_CONFIG } from './site.config.mjs';
import { serializeJsonLd } from './renderJsonLd.mjs';

function escapeAttr(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function absoluteUrl(pathOrUrl) {
  if (/^https?:\/\//i.test(pathOrUrl)) return pathOrUrl;
  const base = SITE_CONFIG.SITE_URL.replace(/\/+$/, '');
  const rel = pathOrUrl.startsWith('/') ? pathOrUrl : `/${pathOrUrl}`;
  return `${base}${rel}`;
}

/**
 * Shared <head> builder used by every static page and the /app/ React entry.
 * Outputs no meta keywords and keeps viewport zoom enabled.
 */
export function renderHead({
  title,
  description,
  path,
  ogType = 'website',
  robots = 'index,follow,max-image-preview:large',
  ogImage = SITE_CONFIG.DEFAULT_OG_IMAGE,
  includeCanonical = true,
  hasPngOgImage = true,
  jsonLd = null,
}) {
  const canonicalUrl = absoluteUrl(path);
  const lines = [
    `<meta charset="UTF-8" />`,
    `<meta name="viewport" content="width=device-width, initial-scale=1" />`,
    `<title>${escapeAttr(title)}</title>`,
    `<meta name="description" content="${escapeAttr(description)}" />`,
  ];

  if (includeCanonical) {
    lines.push(`<link rel="canonical" href="${escapeAttr(canonicalUrl)}" />`);
  }

  lines.push(
    `<meta name="robots" content="${escapeAttr(robots)}" />`,
  );

  const isIndexable = !String(robots).toLowerCase().includes('noindex');
  const googleVerify = String(SITE_CONFIG.GOOGLE_SITE_VERIFICATION || '').trim();
  const bingVerify = String(SITE_CONFIG.BING_SITE_VERIFICATION || '').trim();
  if (isIndexable && googleVerify) {
    lines.push(`<meta name="google-site-verification" content="${escapeAttr(googleVerify)}" />`);
  }
  if (isIndexable && bingVerify) {
    lines.push(`<meta name="msvalidate.01" content="${escapeAttr(bingVerify)}" />`);
  }

  lines.push(
    `<meta name="theme-color" content="${escapeAttr(SITE_CONFIG.THEME_COLOR_LIGHT)}" media="(prefers-color-scheme: light)" />`,
    `<meta name="theme-color" content="${escapeAttr(SITE_CONFIG.THEME_COLOR_DARK)}" media="(prefers-color-scheme: dark)" />`,
    `<meta property="og:type" content="${escapeAttr(ogType)}" />`,
    `<meta property="og:title" content="${escapeAttr(title)}" />`,
    `<meta property="og:description" content="${escapeAttr(description)}" />`,
    `<meta property="og:url" content="${escapeAttr(canonicalUrl)}" />`,
    `<meta property="og:site_name" content="${escapeAttr(SITE_CONFIG.SITE_NAME)}" />`,
  );

  if (hasPngOgImage && ogImage?.path) {
    const imgUrl = absoluteUrl(ogImage.path);
    lines.push(
      `<meta property="og:image" content="${escapeAttr(imgUrl)}" />`,
      `<meta property="og:image:width" content="${escapeAttr(ogImage.width)}" />`,
      `<meta property="og:image:height" content="${escapeAttr(ogImage.height)}" />`,
      `<meta property="og:image:alt" content="${escapeAttr(ogImage.alt)}" />`,
      `<meta name="twitter:card" content="summary_large_image" />`,
      `<meta name="twitter:image" content="${escapeAttr(imgUrl)}" />`,
      `<meta name="twitter:image:alt" content="${escapeAttr(ogImage.alt)}" />`,
    );
  } else {
    lines.push(`<meta name="twitter:card" content="summary" />`);
  }

  lines.push(
    `<meta name="twitter:title" content="${escapeAttr(title)}" />`,
    `<meta name="twitter:description" content="${escapeAttr(description)}" />`,
    `<link rel="icon" href="/favicon.svg" type="image/svg+xml" />`,
    `<link rel="icon" href="/favicon-32x32.png" sizes="32x32" type="image/png" />`,
    `<link rel="apple-touch-icon" href="/apple-touch-icon.png" sizes="180x180" />`,
    `<link rel="manifest" href="/manifest.webmanifest" />`,
  );

  if (jsonLd) {
    lines.push(`<script type="application/ld+json">${serializeJsonLd(jsonLd)}</script>`);
  }

  return lines.map((line) => `    ${line}`).join('\n');
}
