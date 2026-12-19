import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';
import { ROOT_DIR, readAllContentPages } from '../seo/pagesMeta.mjs';
import { FOUNDATION_PAGES, SITE_CONFIG } from '../seo/site.config.mjs';

const OG_DIR = path.join(ROOT_DIR, 'public', 'og');

function escapeXml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function wrapLines(text, maxChars = 28, maxLines = 2) {
  const words = text.split(/\s+/).filter(Boolean);
  const lines = [];
  let current = '';
  for (const w of words) {
    const next = current ? `${current} ${w}` : w;
    if (next.length <= maxChars || !current) {
      current = next;
    } else {
      lines.push(current);
      current = w;
      if (lines.length === maxLines - 1) break;
    }
  }
  const usedWords = lines.join(' ').split(/\s+/).filter(Boolean).length;
  const remaining = words.slice(usedWords).join(' ');
  if (remaining) {
    lines.push(remaining.length > maxChars + 4 ? `${remaining.slice(0, maxChars + 1).trim()}…` : remaining);
  }
  return lines.slice(0, maxLines);
}

const CARD_META = {
  home: { badge: 'INTERACTIVE 3D · 0NF → 3NF', color: '#0284c7', title: 'Normalization Warehouse', subtitle: 'Learn 1NF, 2NF, and 3NF with live school-shop tables.' },
  app: { badge: '3D TRAINER · LIVE SQL', color: '#059669', title: '3D Normalization Trainer', subtitle: 'Drag crates across shelves and run the Anomaly Lab.' },
  'database-normalization-explained': { badge: 'FULL GUIDE · 0NF → 3NF', color: '#0284c7', title: 'Database Normalization Explained', subtitle: 'From one messy sheet to five clean, linked tables.' },
  'first-normal-form-1nf': { badge: 'STAGE 1 · 1NF', color: '#0284c7', title: 'First Normal Form (1NF)', subtitle: 'One single atomic value per cell — no lists.' },
  'second-normal-form-2nf': { badge: 'STAGE 2 · 2NF', color: '#0f766e', title: 'Second Normal Form (2NF)', subtitle: 'Every column depends on the whole primary key.' },
  'third-normal-form-3nf': { badge: 'STAGE 3 · 3NF', color: '#059669', title: 'Third Normal Form (3NF)', subtitle: 'Remove transitive piggyback dependencies cleanly.' },
  'database-anomalies-insert-update-delete': { badge: 'DATA BUGS · ANOMALIES', color: '#d97706', title: 'Insert, Update & Delete Anomalies', subtitle: 'Why mixing unrelated facts causes broken data.' },
  'normalization-vs-denormalization': { badge: 'DESIGN TRADE-OFF', color: '#0369a1', title: 'Normalization vs Denormalization', subtitle: 'Normalize for accuracy; copy only with a clear plan.' },
  'bcnf-vs-3nf': { badge: 'STRICT RULE · BCNF', color: '#0f766e', title: 'BCNF vs 3NF', subtitle: 'What happens when composite candidate keys overlap.' },
  'database-normalization-quiz': { badge: 'QUIZ · 12 QUESTIONS', color: '#7c3aed', title: 'Database Normalization Quiz', subtitle: 'Shop and real-world scenarios with full explanations.' },
  glossary: { badge: 'REFERENCE · 9 TERMS', color: '#0284c7', title: 'Normalization Glossary', subtitle: 'Plain definitions paired with 3D warehouse analogies.' },
  about: { badge: 'ABOUT THE PROJECT', color: '#475569', title: 'About Normalization Warehouse', subtitle: 'Built by Stanley — IT student and developer.' },
  privacy: { badge: 'PRIVACY POLICY', color: '#475569', title: 'Privacy Policy', subtitle: 'No accounts, no cookies, zero tracking scripts.' },
};

function buildOgSvg({ badge, color, title, subtitle }) {
  const titleLines = wrapLines(title, 26, 2);
  const titleStartY = titleLines.length === 1 ? 355 : 318;
  const titleSvg = titleLines
    .map(
      (line, idx) =>
        `<text x="88" y="${titleStartY + idx * 72}" font-family="system-ui, -apple-system, Segoe UI, Arial, sans-serif" font-size="58" font-weight="800" fill="#f8fafc">${escapeXml(line)}</text>`,
    )
    .join('\n  ');
  const subtitleY = titleLines.length === 1 ? 426 : 458;

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 630" width="1200" height="630">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#0f172a"/>
      <stop offset="100%" stop-color="#1e293b"/>
    </linearGradient>
  </defs>
  <rect width="1200" height="630" fill="url(#bg)"/>
  <rect x="52" y="52" width="1096" height="526" rx="28" fill="none" stroke="#334155" stroke-width="2"/>
  <rect x="88" y="96" width="388" height="44" rx="10" fill="${escapeXml(color)}"/>
  <text x="108" y="126" font-family="system-ui, -apple-system, Segoe UI, Arial, sans-serif" font-size="21" font-weight="700" fill="#f8fafc">${escapeXml(badge)}</text>
  <g transform="translate(972, 92) scale(0.24)">
    <rect width="512" height="512" rx="96" fill="#020617" stroke="#38bdf8" stroke-width="14"/>
    <rect x="76" y="136" width="360" height="240" rx="18" fill="none" stroke="#94a3b8" stroke-width="22"/>
    <rect x="92" y="252" width="328" height="24" rx="6" fill="#475569"/>
    <rect x="92" y="340" width="328" height="24" rx="6" fill="#334155"/>
    <rect x="116" y="176" width="84" height="76" rx="10" fill="#2563eb"/>
    <rect x="214" y="176" width="84" height="76" rx="10" fill="#0d9488"/>
    <rect x="312" y="176" width="84" height="76" rx="10" fill="#10b981"/>
    <rect x="176" y="290" width="160" height="44" rx="12" fill="#f59e0b"/>
    <rect x="128" y="102" width="256" height="24" rx="12" fill="#38bdf8"/>
  </g>
  ${titleSvg}
  <text x="88" y="${subtitleY}" font-family="system-ui, -apple-system, Segoe UI, Arial, sans-serif" font-size="29" font-weight="500" fill="#cbd5e1">${escapeXml(subtitle)}</text>
  <line x1="88" y1="510" x2="1112" y2="510" stroke="#334155" stroke-width="2"/>
  <text x="88" y="548" font-family="system-ui, -apple-system, Segoe UI, Arial, sans-serif" font-size="24" font-weight="700" fill="#38bdf8">${escapeXml(SITE_CONFIG.SITE_NAME)}</text>
  <text x="1112" y="548" text-anchor="end" font-family="system-ui, -apple-system, Segoe UI, Arial, sans-serif" font-size="22" font-weight="500" fill="#94a3b8">Kampala School-Supplies Shop Dataset</text>
</svg>`;
}

async function main() {
  fs.mkdirSync(OG_DIR, { recursive: true });
  const pages = readAllContentPages();
  const entries = [
    { key: 'home', title: FOUNDATION_PAGES.home.title, subtitle: FOUNDATION_PAGES.home.description },
    { key: 'app', title: FOUNDATION_PAGES.app.title, subtitle: FOUNDATION_PAGES.app.description },
    ...pages.map((p) => ({
      key: p.data.slug,
      title: p.data.h1 || p.data.title,
      subtitle: p.data.description,
    })),
  ];

  for (const entry of entries) {
    const preset = CARD_META[entry.key] || {
      badge: 'GUIDE',
      color: '#0284c7',
      title: entry.title,
      subtitle: entry.subtitle.slice(0, 72),
    };
    const svg = buildOgSvg(preset);
    const outPath = path.join(OG_DIR, `${entry.key}.png`);
    await sharp(Buffer.from(svg))
      .resize(1200, 630)
      .png({ compressionLevel: 9, palette: true })
      .toFile(outPath);
  }

  console.log(`Generated ${entries.length} per-page OG social cards in public/og/.`);
}

main().catch((err) => {
  console.error('OG image generation failed:', err);
  process.exit(1);
});
