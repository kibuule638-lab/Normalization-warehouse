import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { FOUNDATION_PAGES, SITE_CONFIG } from '../seo/site.config.mjs';
import { readAllPagesMeta } from '../seo/pagesMeta.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const publicDir = path.join(rootDir, 'public');
const distDir = path.join(rootDir, 'dist');

function escapeXml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function buildAbsoluteUrl(pagePath) {
  const base = SITE_CONFIG.SITE_URL.replace(/\/+$/, '');
  const rel = pagePath.startsWith('/') ? pagePath : `/${pagePath}`;
  return `${base}${rel}`;
}

export function collectSitemapEntries() {
  const entries = [];
  for (const page of Object.values(FOUNDATION_PAGES)) {
    if (!page.includeInSitemap) continue;
    entries.push({
      loc: buildAbsoluteUrl(page.path),
      lastmod: page.updated,
    });
  }
  for (const page of readAllPagesMeta()) {
    if (!page.includeInSitemap) continue;
    entries.push({
      loc: buildAbsoluteUrl(page.path),
      lastmod: page.updated,
    });
  }
  return entries;
}

export function buildSitemapXml(entries) {
  const urls = entries
    .map(
      (entry) =>
        `  <url>\n    <loc>${escapeXml(entry.loc)}</loc>\n    <lastmod>${escapeXml(entry.lastmod)}</lastmod>\n  </url>`,
    )
    .join('\n');
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
}

export function buildRobotsTxt() {
  const sitemapUrl = buildAbsoluteUrl('/sitemap.xml');
  return [
    'User-agent: *',
    'Allow: /',
    '',
    '# Optional: uncomment any block below if you want to restrict AI-training crawlers.',
    '# (Default: no extra blocks.)',
    '# User-agent: GPTBot',
    '# Disallow: /',
    '# User-agent: ClaudeBot',
    '# Disallow: /',
    '# User-agent: CCBot',
    '# Disallow: /',
    '# User-agent: Google-Extended',
    '# Disallow: /',
    '',
    `Sitemap: ${sitemapUrl}`,
    '',
  ].join('\n');
}

function main() {
  const sitemapXml = buildSitemapXml(collectSitemapEntries());
  const robotsTxt = buildRobotsTxt();

  fs.mkdirSync(publicDir, { recursive: true });
  fs.writeFileSync(path.join(publicDir, 'sitemap.xml'), sitemapXml, 'utf8');
  fs.writeFileSync(path.join(publicDir, 'robots.txt'), robotsTxt, 'utf8');

  if (fs.existsSync(distDir)) {
    fs.writeFileSync(path.join(distDir, 'sitemap.xml'), sitemapXml, 'utf8');
    fs.writeFileSync(path.join(distDir, 'robots.txt'), robotsTxt, 'utf8');
  }

  console.log(`Generated sitemap.xml (${collectSitemapEntries().length} URLs) and robots.txt.`);
}

main();
