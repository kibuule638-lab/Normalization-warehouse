import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { marked } from 'marked';
import { ROOT_DIR, readAllContentPages } from '../seo/pagesMeta.mjs';
import { SITE_CONFIG } from '../seo/site.config.mjs';
import { renderHead } from '../seo/renderHead.mjs';
import {
  buildArticleJsonLd,
  buildGlossaryJsonLd,
  buildQuizJsonLd,
  buildSimplePageJsonLd,
  extractVisibleFaqs,
} from '../seo/renderJsonLd.mjs';

const DIST_DIR = path.join(ROOT_DIR, 'dist');
const SITE_CSS_PATH = path.join(ROOT_DIR, 'public', 'site.css');
const MAX_INLINE_CSS_BYTES = 14 * 1024;

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function slugifyHeading(text) {
  return text
    .replace(/<[^>]+>/g, '')
    .replace(/&[a-z0-9#]+;/gi, ' ')
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');
}

function countWords(html) {
  const withoutSvgAndCode = html
    .replace(/<svg[\s\S]*?<\/svg>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&[a-z0-9#]+;/gi, ' ');
  return withoutSvgAndCode.trim().split(/\s+/).filter(Boolean).length;
}

function loadAppContentData() {
  const tsxCli = path.join(ROOT_DIR, 'node_modules', 'tsx', 'dist', 'cli.mjs');
  const script = `
    import { GLOSSARY_ITEMS, MASTERY_QUESTIONS } from './src/data/content.ts';
    process.stdout.write(JSON.stringify({ GLOSSARY_ITEMS, MASTERY_QUESTIONS }));
  `;
  const raw = execFileSync(process.execPath, [tsxCli, '-e', script], {
    cwd: ROOT_DIR,
    encoding: 'utf8',
    maxBuffer: 2 * 1024 * 1024,
  });
  return JSON.parse(raw);
}

const STAGE_GUIDE_LINKS = {
  0: { href: '/database-normalization-explained/', label: 'Normalization guide (0NF to 3NF)' },
  1: { href: '/first-normal-form-1nf/', label: 'First Normal Form (1NF) guide' },
  2: { href: '/second-normal-form-2nf/', label: 'Second Normal Form (2NF) guide' },
  3: { href: '/third-normal-form-3nf/', label: 'Third Normal Form (3NF) guide' },
};

function renderQuizDetails(questions) {
  const letters = ['A', 'B', 'C', 'D'];
  return questions
    .map((q, idx) => {
      const optionsHtml = q.options
        .map((opt, optIdx) => `<li><strong>${letters[optIdx]}.</strong> ${escapeHtml(opt)}</li>`)
        .join('\n');
      const correctLetter = letters[q.correctIndex];
      const correctText = q.options[q.correctIndex];
      const stage = q.reviewTarget?.stage ?? 0;
      const guide = STAGE_GUIDE_LINKS[stage] || STAGE_GUIDE_LINKS[0];
      const glossaryHref = q.reviewTarget?.glossaryId
        ? `/glossary/#${encodeURIComponent(q.reviewTarget.glossaryId)}`
        : '/glossary/';

      return [
        `<section class="card" aria-labelledby="quiz-q-${idx + 1}">`,
        `  <h2 id="quiz-q-${idx + 1}">Question ${idx + 1}: ${escapeHtml(q.conceptLabel)}</h2>`,
        `  <p>${escapeHtml(q.prompt)}</p>`,
        `  <ul>`,
        optionsHtml,
        `  </ul>`,
        `  <details>`,
        `    <summary>Show answer and explanation</summary>`,
        `    <p><strong>Correct answer: ${correctLetter}.</strong> ${escapeHtml(correctText)}</p>`,
        `    <p>${escapeHtml(q.explanation)}</p>`,
        `    <p>Review: <a href="${guide.href}">${escapeHtml(guide.label)}</a> · <a href="${glossaryHref}">Glossary entry</a> · <a href="/app/#stage-${stage}">Open Stage ${stage} in 3D</a></p>`,
        `  </details>`,
        `</section>`,
      ].join('\n');
    })
    .join('\n\n');
}

function renderGlossaryTerms(items) {
  const relatedMap = {
    pk: { href: '/first-normal-form-1nf/', label: 'Read the 1NF guide' },
    fk: { href: '/third-normal-form-3nf/', label: 'Read the 3NF guide' },
    composite: { href: '/second-normal-form-2nf/', label: 'Read the 2NF guide' },
    atomic: { href: '/first-normal-form-1nf/', label: 'Read the 1NF guide' },
    fd: { href: '/second-normal-form-2nf/', label: 'Read the 2NF guide' },
    partial: { href: '/second-normal-form-2nf/', label: 'Read the 2NF guide' },
    transitive: { href: '/third-normal-form-3nf/', label: 'Read the 3NF guide' },
    redundancy: { href: '/database-anomalies-insert-update-delete/', label: 'Read about anomalies' },
    anomaly: { href: '/database-anomalies-insert-update-delete/', label: 'Read about anomalies' },
  };
  const stageMap = {
    pk: 1,
    fk: 3,
    composite: 2,
    atomic: 1,
    fd: 2,
    partial: 2,
    transitive: 3,
    redundancy: 0,
    anomaly: 2,
  };

  return items
    .map((item) => {
      const lesson = relatedMap[item.id] || {
        href: '/database-normalization-explained/',
        label: 'Read the full normalization guide',
      };
      const stage = stageMap[item.id] ?? 0;
      return [
        `<h2 id="${escapeHtml(item.id)}">${escapeHtml(item.term)}</h2>`,
        `<p><strong>Plain definition:</strong> ${escapeHtml(item.plainDefinition)}</p>`,
        `<p><strong>Warehouse analogy:</strong> ${escapeHtml(item.warehouseAnalogy)}</p>`,
        `<p><a href="${lesson.href}">${escapeHtml(lesson.label)}</a> · <a href="/app/#stage-${stage}">See Stage ${stage} in the 3D warehouse</a></p>`,
      ].join('\n');
    })
    .join('\n\n');
}

export function renderNav(currentPath = '') {
  const navItems = [
    { href: '/app/', label: '3D Trainer' },
    { href: '/database-normalization-explained/', label: 'Guide' },
    { href: '/first-normal-form-1nf/', label: '1NF' },
    { href: '/second-normal-form-2nf/', label: '2NF' },
    { href: '/third-normal-form-3nf/', label: '3NF' },
    { href: '/database-normalization-quiz/', label: 'Quiz' },
    { href: '/glossary/', label: 'Glossary' },
  ];
  return navItems
    .map((item) => {
      const current = item.href === currentPath ? ' aria-current="page"' : '';
      return `<a href="${item.href}"${current}>${item.label}</a>`;
    })
    .join('\n          ');
}

export function renderFooter() {
  const footerLinks = [
    { href: '/', label: 'Home' },
    { href: '/app/', label: '3D Trainer' },
    { href: '/database-normalization-explained/', label: 'Full Guide' },
    { href: '/first-normal-form-1nf/', label: '1NF' },
    { href: '/second-normal-form-2nf/', label: '2NF' },
    { href: '/third-normal-form-3nf/', label: '3NF' },
    { href: '/database-anomalies-insert-update-delete/', label: 'Anomalies' },
    { href: '/normalization-vs-denormalization/', label: 'Normalization vs Denormalization' },
    { href: '/bcnf-vs-3nf/', label: 'BCNF vs 3NF' },
    { href: '/database-normalization-quiz/', label: 'Quiz' },
    { href: '/glossary/', label: 'Glossary' },
    { href: '/about/', label: 'About' },
    { href: '/privacy/', label: 'Privacy' },
  ];
  const linksHtml = footerLinks
    .map((l) => `<a href="${l.href}">${l.label}</a>`)
    .join('\n          ');

  return `<footer class="site-footer">
      <div class="site-footer-inner">
        <div class="footer-links">
          ${linksHtml}
        </div>
        <p>Built by ${escapeHtml(SITE_CONFIG.AUTHOR_NAME)} (${escapeHtml(SITE_CONFIG.AUTHOR_ROLE)}) · Questions or error reports: <a href="mailto:${escapeHtml(SITE_CONFIG.CONTACT_EMAIL)}">${escapeHtml(SITE_CONFIG.CONTACT_EMAIL)}</a></p>
      </div>
    </footer>`;
}

function addHeadingIdsAndCollectToc(html) {
  const usedIds = new Set();
  const tocItems = [];
  const updatedHtml = html.replace(/<h2(\s[^>]*)?>([\s\S]*?)<\/h2>/gi, (match, attrs = '', inner) => {
    const existingIdMatch = attrs && attrs.match(/\bid="([^"]+)"/i);
    let id = existingIdMatch ? existingIdMatch[1] : slugifyHeading(inner);
    if (!id) id = `section-${tocItems.length + 1}`;
    let uniqueId = id;
    let counter = 2;
    while (usedIds.has(uniqueId)) {
      uniqueId = `${id}-${counter++}`;
    }
    usedIds.add(uniqueId);
    const plainText = inner.replace(/<[^>]+>/g, '').trim();
    tocItems.push({ id: uniqueId, text: plainText });
    if (existingIdMatch) {
      return match;
    }
    return `<h2 id="${uniqueId}"${attrs || ''}>${inner}</h2>`;
  });
  return { html: updatedHtml, tocItems };
}

function wrapTables(html) {
  return html
    .replace(/<table(\s[^>]*)?>/gi, '<div class="table-wrap"><table$1>')
    .replace(/<\/table>/gi, '</table></div>');
}

function renderToc(tocItems) {
  if (tocItems.length < 3) return '';
  const items = tocItems
    .map((item) => `<li><a href="#${escapeHtml(item.id)}">${escapeHtml(item.text)}</a></li>`)
    .join('\n          ');
  return `<nav class="toc" aria-label="On this page">
          <p class="toc-title">On this page</p>
          <ul>
          ${items}
          </ul>
        </nav>`;
}

function formatReadableDate(isoDate) {
  const parsed = new Date(`${isoDate}T00:00:00Z`);
  if (Number.isNaN(parsed.getTime())) return isoDate;
  return parsed.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    timeZone: 'UTC',
  });
}

function renderRelated(related) {
  if (!Array.isArray(related) || related.length === 0) return '';
  const items = related
    .map(
      (r) =>
        `<li><a href="${escapeHtml(r.href)}">${escapeHtml(r.title)}</a><br /><span>${escapeHtml(r.desc)}</span></li>`,
    )
    .join('\n          ');
  return `<section aria-labelledby="related-heading">
          <h2 id="related-heading">Related lessons</h2>
          <ul class="related-list">
          ${items}
          </ul>
        </section>`;
}

function main() {
  const inlineCss = fs.readFileSync(SITE_CSS_PATH, 'utf8');
  const cssBytes = Buffer.byteLength(inlineCss, 'utf8');
  if (cssBytes >= MAX_INLINE_CSS_BYTES) {
    throw new Error(`public/site.css is ${cssBytes} bytes (must be under ${MAX_INLINE_CSS_BYTES} bytes to inline).`);
  }

  const hasPngOgImage = fs.existsSync(path.join(ROOT_DIR, 'public', 'og-default.png'));
  const appData = loadAppContentData();
  const pages = readAllContentPages();

  if (pages.length === 0) {
    console.log('No markdown pages found in seo/pages/.');
    return;
  }

  marked.setOptions({ gfm: true, breaks: false });

  const quizHtml = renderQuizDetails(appData.MASTERY_QUESTIONS);
  const glossaryHtml = renderGlossaryTerms(appData.GLOSSARY_ITEMS);

  let builtCount = 0;
  for (const page of pages) {
    const { data, body } = page;
    const rawMarkdownWithInjections = body
      .replace('{{QUIZ_DETAILS}}', `\n\n${quizHtml}\n\n`)
      .replace('{{GLOSSARY_TERMS}}', `\n\n${glossaryHtml}\n\n`);

    let articleHtml = marked.parse(rawMarkdownWithInjections);
    articleHtml = wrapTables(articleHtml);
    const { html: withIdsHtml, tocItems } = addHeadingIdsAndCollectToc(articleHtml);

    const words = countWords(withIdsHtml);
    const includeToc = data.showToc === true || (data.showToc !== false && words > 1200);
    const tocHtml = includeToc ? renderToc(tocItems) : '';

    // Insert TOC right before the first <h2> when present.
    let finalBodyHtml = withIdsHtml;
    if (tocHtml) {
      const firstH2Idx = finalBodyHtml.indexOf('<h2 ');
      if (firstH2Idx !== -1) {
        finalBodyHtml =
          finalBodyHtml.slice(0, firstH2Idx) + tocHtml + '\n        ' + finalBodyHtml.slice(firstH2Idx);
      } else {
        finalBodyHtml = tocHtml + '\n        ' + finalBodyHtml;
      }
    }

    const pagePath = `/${data.slug}/`;
    const breadcrumbLabel = data.breadcrumbLabel || data.h1 || data.title;
    const ogType = data.ogType || (data.slug === 'about' || data.slug === 'privacy' ? 'website' : 'article');
    const perPageOgDisk = path.join(ROOT_DIR, 'public', 'og', `${data.slug}.png`);
    const ogImage = fs.existsSync(perPageOgDisk)
      ? {
          path: `/og/${data.slug}.png`,
          width: 1200,
          height: 630,
          alt: `${data.h1 || data.title} — ${SITE_CONFIG.SITE_NAME}`,
        }
      : SITE_CONFIG.DEFAULT_OG_IMAGE;

    let jsonLd = null;
    if (data.slug === 'database-normalization-quiz') {
      jsonLd = buildQuizJsonLd({
        slug: data.slug,
        title: data.title,
        h1: data.h1,
        description: data.description,
        breadcrumbLabel,
        updated: data.updated,
        ogImagePath: ogImage.path,
        questions: appData.MASTERY_QUESTIONS,
      });
    } else if (data.slug === 'glossary') {
      jsonLd = buildGlossaryJsonLd({
        slug: data.slug,
        title: data.title,
        h1: data.h1,
        description: data.description,
        breadcrumbLabel,
        updated: data.updated,
        ogImagePath: ogImage.path,
        items: appData.GLOSSARY_ITEMS,
      });
    } else if (data.slug === 'about') {
      jsonLd = buildSimplePageJsonLd({
        slug: data.slug,
        pageType: 'AboutPage',
        title: data.title,
        h1: data.h1,
        description: data.description,
        breadcrumbLabel,
        updated: data.updated,
        ogImagePath: ogImage.path,
      });
    } else if (data.slug === 'privacy') {
      jsonLd = buildSimplePageJsonLd({
        slug: data.slug,
        pageType: 'WebPage',
        title: data.title,
        h1: data.h1,
        description: data.description,
        breadcrumbLabel,
        updated: data.updated,
        ogImagePath: ogImage.path,
      });
    } else {
      jsonLd = buildArticleJsonLd({
        slug: data.slug,
        title: data.title,
        h1: data.h1,
        description: data.description,
        breadcrumbLabel,
        published: data.published,
        updated: data.updated,
        ogImagePath: ogImage.path,
        faqs: extractVisibleFaqs(withIdsHtml),
      });
    }

    const headTags = renderHead({
      title: data.title,
      description: data.description,
      path: pagePath,
      ogType,
      robots: data.robots || 'index,follow,max-image-preview:large',
      ogImage,
      hasPngOgImage: hasPngOgImage || fs.existsSync(perPageOgDisk),
      includeCanonical: true,
      jsonLd,
    });

    const relatedHtml = renderRelated(data.related);
    const showAuthorBox = data.slug !== 'about' && data.slug !== 'privacy';
    const authorBoxHtml = showAuthorBox
      ? `<aside class="author-box" aria-label="About the author">
          <strong>Written by ${escapeHtml(SITE_CONFIG.AUTHOR_NAME)}</strong> · ${escapeHtml(SITE_CONFIG.AUTHOR_ROLE)}
          <p>
            Examples use the same school-supplies shop as the 3D trainer. Spot a mistake? Email
            <a href="mailto:${escapeHtml(SITE_CONFIG.CONTACT_EMAIL)}">${escapeHtml(SITE_CONFIG.CONTACT_EMAIL)}</a>
            or read <a href="/about/">about this project</a>.
          </p>
        </aside>`
      : '';

    const fullHtml = `<!doctype html>
<html lang="en">
  <head>
${headTags}
    <style>${inlineCss}</style>
  </head>
  <body>
    <a class="skip-link" href="#main-content">Skip to main content</a>

    <header class="site-header">
      <div class="site-header-inner">
        <a class="brand" href="/">
          <img src="/favicon.svg" alt="" width="28" height="28" />
          <span>${escapeHtml(SITE_CONFIG.SITE_NAME)}</span>
        </a>
        <nav class="nav-links" aria-label="Primary navigation">
          ${renderNav(pagePath)}
        </nav>
      </div>
    </header>

    <main id="main-content" class="site-main">
      <nav class="breadcrumbs" aria-label="Breadcrumb">
        <ol>
          <li><a href="/">Home</a></li>
          <li aria-current="page">${escapeHtml(breadcrumbLabel)}</li>
        </ol>
      </nav>
      <article>
        <h1>${escapeHtml(data.h1 || data.title)}</h1>
        <p class="meta-line">Last updated: <time datetime="${escapeHtml(data.updated)}">${escapeHtml(formatReadableDate(data.updated))}</time> · By <a href="/about/">${escapeHtml(SITE_CONFIG.AUTHOR_NAME)}</a></p>
        ${finalBodyHtml}
        ${relatedHtml}
        ${authorBoxHtml}
      </article>
    </main>

    ${renderFooter()}
  </body>
</html>
`;

    const outDir = path.join(DIST_DIR, data.slug);
    fs.mkdirSync(outDir, { recursive: true });
    fs.writeFileSync(path.join(outDir, 'index.html'), fullHtml, 'utf8');
    builtCount += 1;
    console.log(`Built dist/${data.slug}/index.html (${words} words, TOC: ${Boolean(tocHtml)})`);
  }

  console.log(`Built ${builtCount} static content pages (inline CSS: ${cssBytes} bytes).`);
}

main();
