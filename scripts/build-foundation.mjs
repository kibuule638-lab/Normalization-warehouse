import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { FOUNDATION_PAGES, SITE_CONFIG } from '../seo/site.config.mjs';
import { renderHead } from '../seo/renderHead.mjs';
import { buildAppJsonLd, buildHomeJsonLd, extractVisibleFaqs } from '../seo/renderJsonLd.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');

function resolveOgImage(key, alt) {
  const relPath = `/og/${key}.png`;
  const diskPath = path.join(rootDir, 'public', 'og', `${key}.png`);
  if (fs.existsSync(diskPath)) {
    return { path: relPath, width: 1200, height: 630, alt };
  }
  return SITE_CONFIG.DEFAULT_OG_IMAGE;
}

function stampHead(filePath, pageMeta, options = {}) {
  const html = fs.readFileSync(filePath, 'utf8');
  const startMarker = '<!-- SEO_HEAD_START -->';
  const endMarker = '<!-- SEO_HEAD_END -->';
  const startIdx = html.indexOf(startMarker);
  const endIdx = html.indexOf(endMarker);
  if (startIdx === -1 || endIdx === -1 || endIdx < startIdx) {
    throw new Error(`Missing SEO_HEAD markers in ${filePath}`);
  }
  const hasPngOgImage = Boolean(options.ogImage) || fs.existsSync(path.join(rootDir, 'public', 'og-default.png'));
  const headBlock = `${startMarker}\n${renderHead({
    title: pageMeta.title,
    description: pageMeta.description,
    path: pageMeta.path,
    ogType: pageMeta.ogType,
    robots: pageMeta.robots,
    ogImage: options.ogImage || SITE_CONFIG.DEFAULT_OG_IMAGE,
    hasPngOgImage,
    includeCanonical: pageMeta.slug !== '404',
    jsonLd: options.jsonLd || null,
  })}\n    ${endMarker}`;

  const updated = html.slice(0, startIdx) + headBlock + html.slice(endIdx + endMarker.length);
  fs.writeFileSync(filePath, updated, 'utf8');
}

function main() {
  execFileSync(process.execPath, [path.join(__dirname, 'build-icons.mjs')], { stdio: 'inherit' });
  execFileSync(process.execPath, [path.join(__dirname, 'build-og-images.mjs')], { stdio: 'inherit' });

  const homeHtml = fs.readFileSync(path.join(rootDir, 'index.html'), 'utf8');
  const homeOg = resolveOgImage('home', FOUNDATION_PAGES.home.description);
  const homeFaqs = extractVisibleFaqs(homeHtml);
  stampHead(path.join(rootDir, 'index.html'), FOUNDATION_PAGES.home, {
    ogImage: homeOg,
    jsonLd: buildHomeJsonLd({
      title: FOUNDATION_PAGES.home.title,
      description: FOUNDATION_PAGES.home.description,
      updated: FOUNDATION_PAGES.home.updated,
      ogImagePath: homeOg.path,
      faqs: homeFaqs,
    }),
  });

  const appOg = resolveOgImage('app', FOUNDATION_PAGES.app.description);
  stampHead(path.join(rootDir, 'app', 'index.html'), FOUNDATION_PAGES.app, {
    ogImage: appOg,
    jsonLd: buildAppJsonLd({
      title: FOUNDATION_PAGES.app.title,
      description: FOUNDATION_PAGES.app.description,
      updated: FOUNDATION_PAGES.app.updated,
      ogImagePath: appOg.path,
    }),
  });

  stampHead(path.join(rootDir, '404.html'), FOUNDATION_PAGES.notFound, {
    ogImage: SITE_CONFIG.DEFAULT_OG_IMAGE,
    jsonLd: null,
  });

  execFileSync(process.execPath, [path.join(__dirname, 'build-sitemap.mjs')], { stdio: 'inherit' });
  console.log('Foundation metadata, OG cards, and JSON-LD stamped into index.html, app/index.html, and 404.html.');
}

main();
