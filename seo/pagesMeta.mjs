import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
export const ROOT_DIR = path.resolve(__dirname, '..');
export const PAGES_DIR = path.join(ROOT_DIR, 'seo', 'pages');

/**
 * Lightweight, strict front-matter parser supporting:
 * - string key: value
 * - boolean key: true|false
 * - JSON inline arrays/objects on one line (e.g., related: [...])
 */
export function parseFrontMatter(raw) {
  const normalized = raw.replace(/\r\n/g, '\n');
  if (!normalized.startsWith('---\n')) {
    throw new Error('Markdown file is missing opening --- front-matter delimiter.');
  }
  const endIdx = normalized.indexOf('\n---\n', 4);
  if (endIdx === -1) {
    throw new Error('Markdown file is missing closing --- front-matter delimiter.');
  }
  const fmText = normalized.slice(4, endIdx);
  const body = normalized.slice(endIdx + 5).trim();
  const data = {};

  for (const line of fmText.split('\n')) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const colonIdx = trimmed.indexOf(':');
    if (colonIdx === -1) {
      throw new Error(`Invalid front-matter line: "${line}"`);
    }
    const key = trimmed.slice(0, colonIdx).trim();
    let val = trimmed.slice(colonIdx + 1).trim();
    if (val === 'true') {
      data[key] = true;
    } else if (val === 'false') {
      data[key] = false;
    } else if ((val.startsWith('[') && val.endsWith(']')) || (val.startsWith('{') && val.endsWith('}'))) {
      data[key] = JSON.parse(val);
    } else if (
      (val.startsWith('"') && val.endsWith('"')) ||
      (val.startsWith("'") && val.endsWith("'"))
    ) {
      data[key] = val.slice(1, -1);
    } else {
      data[key] = val;
    }
  }

  return { data, body };
}

export function readAllContentPages() {
  if (!fs.existsSync(PAGES_DIR)) return [];
  const files = fs
    .readdirSync(PAGES_DIR)
    .filter((f) => f.endsWith('.md'))
    .sort();
  return files.map((file) => {
    const filePath = path.join(PAGES_DIR, file);
    const raw = fs.readFileSync(filePath, 'utf8');
    const { data, body } = parseFrontMatter(raw);
    if (!data.slug || !data.title || !data.description || !data.updated) {
      throw new Error(`Missing required front-matter field(s) in ${file}`);
    }
    return { file, filePath, data, body };
  });
}

export function readAllPagesMeta() {
  return readAllContentPages().map(({ data }) => ({
    slug: data.slug,
    path: `/${data.slug}/`,
    title: data.title,
    description: data.description,
    updated: data.updated,
    includeInSitemap: data.includeInSitemap !== false,
  }));
}
