import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { SITE_CONFIG } from '../seo/site.config.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const distDir = path.join(rootDir, 'dist');
const strictMode = process.argv.includes('--strict');

const results = [];

function record(check, status, detail) {
  results.push({ check, status, detail });
}

function decodeEntities(str) {
  return String(str)
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&apos;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&nbsp;/g, ' ')
    .replace(/&#(\d+);/g, (_, code) => String.fromCharCode(Number(code)));
}

function walkHtmlFiles(dir, baseDir = dir) {
  const files = [];
  if (!fs.existsSync(dir)) return files;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      files.push(...walkHtmlFiles(full, baseDir));
    } else if (entry.isFile() && entry.name.endsWith('.html')) {
      files.push({
        fullPath: full,
        relPath: path.relative(baseDir, full).replace(/\\/g, '/'),
      });
    }
  }
  return files.sort((a, b) => a.relPath.localeCompare(b.relPath));
}

function relHtmlToUrlPath(relPath) {
  if (relPath === 'index.html') return '/';
  if (relPath.endsWith('/index.html')) {
    return `/${relPath.slice(0, -'index.html'.length)}`;
  }
  return `/${relPath}`;
}

function getAttr(tag, name) {
  const doubleRe = new RegExp(`\\b${name}\\s*=\\s*"([^"]*)"`, 'i');
  const singleRe = new RegExp(`\\b${name}\\s*=\\s*'([^']*)'`, 'i');
  const m = tag.match(doubleRe) || tag.match(singleRe);
  return m ? decodeEntities(m[1]) : null;
}

function hasAttr(tag, name) {
  const re = new RegExp(`(?:^|\\s)${name}(?:\\s*=|\\s|>|\\/)`, 'i');
  return re.test(tag);
}

function getMetaContent(html, attrName, attrVal) {
  const metaTags = html.match(/<meta\b[^>]*>/gi) || [];
  for (const tag of metaTags) {
    const val = getAttr(tag, attrName);
    if (val && val.toLowerCase() === attrVal.toLowerCase()) {
      return getAttr(tag, 'content');
    }
  }
  return null;
}

function stripNonContent(html) {
  return html
    .replace(/<!--[\s\S]*?-->/g, ' ')
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<svg[\s\S]*?<\/svg>/gi, ' ');
}

function countBodyWords(html) {
  const bodyMatch = html.match(/<body\b[^>]*>([\s\S]*?)<\/body>/i);
  const region = bodyMatch ? bodyMatch[1] : html;
  const mainMatch = region.match(/<main\b[^>]*>([\s\S]*?)<\/main>/i);
  const target = mainMatch ? mainMatch[1] : region;
  const cleaned = stripNonContent(target)
    .replace(/<noscript[\s\S]*?<\/noscript>/gi, ' $& ')
    .replace(/<[^>]+>/g, ' ');
  return decodeEntities(cleaned).trim().split(/\s+/).filter(Boolean).length;
}

function minWordsForPath(urlPath) {
  if (urlPath === '/database-normalization-explained/') return 1500;
  if (
    urlPath === '/first-normal-form-1nf/' ||
    urlPath === '/second-normal-form-2nf/' ||
    urlPath === '/third-normal-form-3nf/' ||
    urlPath === '/database-anomalies-insert-update-delete/' ||
    urlPath === '/normalization-vs-denormalization/' ||
    urlPath === '/bcnf-vs-3nf/'
  ) {
    return 700;
  }
  if (urlPath === '/database-normalization-quiz/') return 600;
  if (urlPath === '/glossary/') return 300;
  if (urlPath === '/') return 200;
  if (urlPath === '/about/' || urlPath === '/privacy/') return 150;
  if (urlPath === '/app/') return 40;
  if (urlPath === '/404.html') return 20;
  return 100;
}

function extractHeadings(html) {
  const bodyMatch = html.match(/<body\b[^>]*>([\s\S]*?)<\/body>/i);
  const body = stripNonContent(bodyMatch ? bodyMatch[1] : html);
  const headings = [];
  const re = /<h([1-6])\b[^>]*>([\s\S]*?)<\/h\1>/gi;
  let m;
  while ((m = re.exec(body)) !== null) {
    headings.push({
      level: Number(m[1]),
      text: decodeEntities(m[2].replace(/<[^>]+>/g, '')).trim(),
    });
  }
  return headings;
}

function scanJsonLdForbidden(node, pathLabel, hits) {
  if (node === null || node === undefined) return;
  if (typeof node === 'string') {
    if (/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/.test(node) || /mailto:/i.test(node)) {
      hits.push(`email/mailto at ${pathLabel}: "${node.slice(0, 60)}"`);
    }
    return;
  }
  if (Array.isArray(node)) {
    node.forEach((item, i) => scanJsonLdForbidden(item, `${pathLabel}[${i}]`, hits));
    return;
  }
  if (typeof node === 'object') {
    for (const [k, v] of Object.entries(node)) {
      const lowerKey = k.toLowerCase();
      if (lowerKey === 'email') {
        hits.push(`email key at ${pathLabel}.${k}`);
      }
      if (
        lowerKey === 'aggregaterating' ||
        lowerKey === 'ratingvalue' ||
        lowerKey === 'reviewrating' ||
        lowerKey === 'ratingcount' ||
        lowerKey === 'bestrating' ||
        lowerKey === 'worstrating' ||
        lowerKey === 'reviewcount' ||
        lowerKey === 'review'
      ) {
        hits.push(`rating/review key at ${pathLabel}.${k}`);
      }
      if (lowerKey === '@type') {
        const types = Array.isArray(v) ? v : [v];
        for (const t of types) {
          if (/^(AggregateRating|Rating|Review)$/i.test(String(t))) {
            hits.push(`rating/review @type=${t} at ${pathLabel}`);
          }
        }
      }
      scanJsonLdForbidden(v, `${pathLabel}.${k}`, hits);
    }
  }
}

function resolveInternalPath(rawHref) {
  const withoutHash = rawHref.split('#')[0];
  const withoutQuery = withoutHash.split('?')[0];
  if (!withoutQuery || withoutQuery === '/') {
    return fs.existsSync(path.join(distDir, 'index.html'));
  }
  const rel = withoutQuery.replace(/^\/+/, '');
  const candidates = [
    path.join(distDir, rel),
    path.join(distDir, rel, 'index.html'),
    path.join(distDir, `${rel}.html`),
  ];
  return candidates.some((c) => fs.existsSync(c) && fs.statSync(c).isFile());
}

function pad(text, width) {
  const s = String(text);
  return s.length >= width ? s : s + ' '.repeat(width - s.length);
}

function printTable() {
  const wCheck = Math.max(26, ...results.map((r) => r.check.length));
  const wStatus = 6;
  const line = `${'-'.repeat(wCheck + 2)}+${'-'.repeat(wStatus + 2)}+${'-'.repeat(48)}`;
  console.log('\nSEO Check Audit (dist/)');
  console.log(line);
  console.log(` ${pad('Check', wCheck)} | ${pad('Status', wStatus)} | Details`);
  console.log(line);
  for (const r of results) {
    console.log(` ${pad(r.check, wCheck)} | ${pad(r.status, wStatus)} | ${r.detail}`);
  }
  console.log(line);
  const passCount = results.filter((r) => r.status === 'PASS').length;
  const warnCount = results.filter((r) => r.status === 'WARN').length;
  const failCount = results.filter((r) => r.status === 'FAIL').length;
  console.log(`Summary: ${passCount} PASS, ${warnCount} WARN, ${failCount} FAIL (mode: ${strictMode ? 'strict' : 'default'})\n`);
  return failCount;
}

function main() {
  if (!fs.existsSync(distDir)) {
    console.error('dist/ not found. Run "npm run build" first.');
    process.exit(1);
  }

  const baseUrl = SITE_CONFIG.SITE_URL.replace(/\/+$/, '');
  const isPlaceholderSiteUrl = /YOUR-DOMAIN|example\.com/i.test(baseUrl);
  record(
    'SITE_URL configured',
    isPlaceholderSiteUrl ? (strictMode ? 'FAIL' : 'WARN') : 'PASS',
    isPlaceholderSiteUrl
      ? `Placeholder "${baseUrl}" (use --strict to fail)`
      : baseUrl,
  );

  // Load sitemap.xml and robots.txt
  const sitemapPath = path.join(distDir, 'sitemap.xml');
  const robotsPath = path.join(distDir, 'robots.txt');
  const sitemapUrls = new Set();
  if (fs.existsSync(sitemapPath)) {
    const sitemapXml = fs.readFileSync(sitemapPath, 'utf8');
    const locRe = /<loc>([\s\S]*?)<\/loc>/gi;
    let m;
    while ((m = locRe.exec(sitemapXml)) !== null) {
      sitemapUrls.add(decodeEntities(m[1].trim()));
    }
  }

  const expectedSitemapLine = `Sitemap: ${baseUrl}/sitemap.xml`;
  if (!fs.existsSync(robotsPath) || !fs.existsSync(sitemapPath)) {
    record('robots.txt -> sitemap', 'FAIL', 'Missing dist/robots.txt or dist/sitemap.xml');
  } else {
    const robotsTxt = fs.readFileSync(robotsPath, 'utf8');
    const hasLine = robotsTxt.split(/\r?\n/).some((l) => l.trim() === expectedSitemapLine);
    record(
      'robots.txt -> sitemap',
      hasLine ? 'PASS' : 'FAIL',
      hasLine ? expectedSitemapLine : `Expected "${expectedSitemapLine}"`,
    );
  }

  const htmlFiles = walkHtmlFiles(distDir);
  if (htmlFiles.length === 0) {
    record('HTML files found', 'FAIL', 'No .html files in dist/');
    process.exit(printTable() > 0 ? 1 : 0);
  }

  const h1Errors = [];
  const headingErrors = [];
  const titleMap = new Map();
  const titleErrors = [];
  const descMap = new Map();
  const descErrors = [];
  const canonicalErrors = [];
  const ogTwitterErrors = [];
  const jsonLdErrors = [];
  const imgErrors = [];
  const linkErrors = [];
  const noindexErrors = [];
  const sitemapCoverageErrors = [];
  const wordCountErrors = [];
  const placeholderErrors = [];

  const indexableCanonicalUrls = new Set();
  let jsonLdCount = 0;
  let imgCount = 0;
  let internalLinkCount = 0;

  for (const file of htmlFiles) {
    const html = fs.readFileSync(file.fullPath, 'utf8');
    const urlPath = relHtmlToUrlPath(file.relPath);
    const expectedCanonical = `${baseUrl}${urlPath}`;
    const is404 = file.relPath === '404.html';

    // Robots / noindex check
    const robotsMeta = (getMetaContent(html, 'name', 'robots') || '').toLowerCase();
    const hasNoindex = robotsMeta.includes('noindex');
    if (is404 && !hasNoindex) {
      noindexErrors.push(`${file.relPath} missing noindex`);
    } else if (!is404 && hasNoindex) {
      noindexErrors.push(`${file.relPath} has accidental noindex ("${robotsMeta}")`);
    }

    // H1 & heading hierarchy
    const headings = extractHeadings(html);
    const h1s = headings.filter((h) => h.level === 1);
    if (h1s.length !== 1) {
      h1Errors.push(`${file.relPath}: ${h1s.length} H1s`);
    }
    for (let i = 1; i < headings.length; i++) {
      if (headings[i].level > headings[i - 1].level + 1) {
        headingErrors.push(
          `${file.relPath}: h${headings[i - 1].level} -> h${headings[i].level} ("${headings[i].text.slice(0, 32)}")`,
        );
      }
    }

    // Title
    const titleMatch = html.match(/<title\b[^>]*>([\s\S]*?)<\/title>/i);
    const title = titleMatch ? decodeEntities(titleMatch[1]).trim() : '';
    if (title.length < 20 || title.length > 65) {
      titleErrors.push(`${file.relPath}: ${title.length} chars ("${title}")`);
    }
    if (title) {
      const prev = titleMap.get(title);
      if (prev) titleErrors.push(`Duplicate title on ${prev} & ${file.relPath}`);
      titleMap.set(title, file.relPath);
    }

    // Description
    const desc = (getMetaContent(html, 'name', 'description') || '').trim();
    if (desc.length < 70 || desc.length > 160) {
      descErrors.push(`${file.relPath}: ${desc.length} chars`);
    }
    if (desc) {
      const prev = descMap.get(desc);
      if (prev) descErrors.push(`Duplicate description on ${prev} & ${file.relPath}`);
      descMap.set(desc, file.relPath);
    }

    // Canonical (indexable pages)
    if (!is404) {
      const linkTags = html.match(/<link\b[^>]*>/gi) || [];
      const canonicalTag = linkTags.find((t) => (getAttr(t, 'rel') || '').toLowerCase() === 'canonical');
      const href = canonicalTag ? getAttr(canonicalTag, 'href') : null;
      if (!href) {
        canonicalErrors.push(`${file.relPath}: missing canonical`);
      } else if (!/^https?:\/\//i.test(href)) {
        canonicalErrors.push(`${file.relPath}: relative canonical "${href}"`);
      } else if (href !== expectedCanonical) {
        canonicalErrors.push(`${file.relPath}: "${href}" != "${expectedCanonical}"`);
      } else if (!sitemapUrls.has(href)) {
        canonicalErrors.push(`${file.relPath}: canonical not in sitemap.xml`);
      }
      indexableCanonicalUrls.add(expectedCanonical);
      if (!sitemapUrls.has(expectedCanonical)) {
        sitemapCoverageErrors.push(`${file.relPath}: missing from sitemap.xml`);
      }
    }

    // OG & Twitter tags
    const requiredOg = is404
      ? ['og:type', 'og:title', 'og:description']
      : ['og:type', 'og:title', 'og:description', 'og:url', 'og:site_name', 'og:image', 'og:image:width', 'og:image:height', 'og:image:alt'];
    for (const prop of requiredOg) {
      if (!getMetaContent(html, 'property', prop)) {
        ogTwitterErrors.push(`${file.relPath}: missing ${prop}`);
      }
    }
    const requiredTw = is404
      ? ['twitter:card', 'twitter:title', 'twitter:description']
      : ['twitter:card', 'twitter:title', 'twitter:description', 'twitter:image', 'twitter:image:alt'];
    for (const name of requiredTw) {
      if (!getMetaContent(html, 'name', name)) {
        ogTwitterErrors.push(`${file.relPath}: missing ${name}`);
      }
    }

    // JSON-LD parse, no email, no ratings
    const jsonLdRe = /<script\b[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi;
    let jm;
    while ((jm = jsonLdRe.exec(html)) !== null) {
      jsonLdCount += 1;
      try {
        const parsed = JSON.parse(jm[1]);
        const hits = [];
        scanJsonLdForbidden(parsed, file.relPath, hits);
        jsonLdErrors.push(...hits);
      } catch (err) {
        jsonLdErrors.push(`${file.relPath}: invalid JSON-LD (${err.message})`);
      }
    }

    // Images: alt (attribute present), width, height
    const imgTags = stripNonContent(html).match(/<img\b[^>]*>/gi) || [];
    for (const tag of imgTags) {
      imgCount += 1;
      const src = getAttr(tag, 'src') || '<no-src>';
      if (!hasAttr(tag, 'alt')) imgErrors.push(`${file.relPath}: img missing alt (${src})`);
      const w = getAttr(tag, 'width');
      const h = getAttr(tag, 'height');
      if (!w || !/^\d+$/.test(w.trim())) imgErrors.push(`${file.relPath}: img missing numeric width (${src})`);
      if (!h || !/^\d+$/.test(h.trim())) imgErrors.push(`${file.relPath}: img missing numeric height (${src})`);
    }

    // Internal links resolve
    const anchorTags = stripNonContent(html).match(/<a\b[^>]*>/gi) || [];
    for (const tag of anchorTags) {
      const href = getAttr(tag, 'href');
      if (!href) continue;
      if (href.startsWith('/') && !href.startsWith('//')) {
        internalLinkCount += 1;
        if (!resolveInternalPath(href)) {
          linkErrors.push(`${file.relPath}: broken link "${href}"`);
        }
      }
    }

    // Word count
    const words = countBodyWords(html);
    const minW = minWordsForPath(urlPath);
    if (words < minW) {
      wordCountErrors.push(`${file.relPath}: ${words} words (min ${minW})`);
    }

    // Stray placeholders / lorem / TODO (check visible body + title/desc; skip YOUR-DOMAIN handled above)
    const bodyWithoutUrl = stripNonContent(html)
      .replace(/https?:\/\/YOUR-DOMAIN[^\s"'<>]*/gi, '')
      .replace(/<[^>]+>/g, ' ');
    const visibleText = decodeEntities(bodyWithoutUrl);
    const checks = [
      { name: 'lorem/ipsum', re: /\b(?:lorem|ipsum)\b/i },
      { name: 'TODO/FIXME/TBD', re: /\b(?:TODO|FIXME|TBD)\b/ },
      { name: 'template token', re: /\{\{[A-Z0-9_]+\}\}/ },
      { name: 'bracket placeholder', re: /\[YOUR[ -][^\]]*\]/i },
      { name: 'placeholder email', re: /EDIT-to-a-public-email/i },
    ];
    for (const c of checks) {
      if (c.re.test(visibleText)) {
        placeholderErrors.push(`${file.relPath}: matched ${c.name}`);
      }
    }
  }

  // Also check sitemap doesn't list non-existent or non-indexable URLs
  for (const loc of sitemapUrls) {
    if (!indexableCanonicalUrls.has(loc)) {
      sitemapCoverageErrors.push(`Extra sitemap URL not matching indexable dist page: ${loc}`);
    }
  }

  const pushCheck = (name, errors, passMsg) => {
    record(
      name,
      errors.length === 0 ? 'PASS' : 'FAIL',
      errors.length === 0 ? passMsg : errors.slice(0, 3).join('; ') + (errors.length > 3 ? ` (+${errors.length - 3} more)` : ''),
    );
  };

  pushCheck('Exactly one H1', h1Errors, `${htmlFiles.length}/${htmlFiles.length} pages have 1 H1`);
  pushCheck('No skipped headings', headingErrors, 'Clean heading hierarchy on all pages');
  pushCheck('Titles 20-65 & unique', titleErrors, `${titleMap.size} unique titles in range`);
  pushCheck('Descriptions 70-160 & uniq', descErrors, `${descMap.size} unique descriptions in range`);
  pushCheck('Canonical & sitemap match', canonicalErrors, `${indexableCanonicalUrls.size} self-referencing canonicals match`);
  pushCheck('OG & Twitter tags', ogTwitterErrors, 'All required OG & Twitter tags present');
  pushCheck('JSON-LD valid/clean', jsonLdErrors, `${jsonLdCount} blocks valid, 0 emails, 0 ratings`);
  pushCheck('Img alt/width/height', imgErrors, `${imgCount} img tags checked`);
  pushCheck('Internal links resolve', linkErrors, `${internalLinkCount} internal links verified`);
  pushCheck('Sitemap coverage', sitemapCoverageErrors, `${sitemapUrls.size} indexable URLs in sitemap`);
  pushCheck('No accidental noindex', noindexErrors, 'Only 404.html has noindex');
  pushCheck('Minimum word counts', wordCountErrors, 'All pages meet minimum word counts');
  pushCheck('No lorem/TODO/placeholders', placeholderErrors, 'Zero stray placeholders found');

  const failCount = printTable();
  process.exit(failCount > 0 ? 1 : 0);
}

main();
