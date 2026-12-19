import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { SITE_CONFIG } from '../seo/site.config.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const publicDir = path.join(rootDir, 'public');
const faviconSvgPath = path.join(publicDir, 'favicon.svg');

const maskableSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="512" height="512">
  <rect width="512" height="512" fill="#0f172a"/>
  <g transform="translate(56, 56) scale(0.78125)">
    <rect x="76" y="136" width="360" height="240" rx="18" fill="none" stroke="#94a3b8" stroke-width="22"/>
    <rect x="92" y="252" width="328" height="24" rx="6" fill="#475569"/>
    <rect x="92" y="340" width="328" height="24" rx="6" fill="#334155"/>
    <rect x="116" y="176" width="84" height="76" rx="10" fill="#2563eb"/>
    <rect x="214" y="176" width="84" height="76" rx="10" fill="#0d9488"/>
    <rect x="312" y="176" width="84" height="76" rx="10" fill="#10b981"/>
    <rect x="176" y="290" width="160" height="44" rx="12" fill="#f59e0b"/>
    <circle cx="216" cy="312" r="11" fill="#0f172a"/>
    <rect x="232" y="307" width="66" height="10" rx="4" fill="#0f172a"/>
    <rect x="278" y="317" width="10" height="10" rx="2" fill="#0f172a"/>
    <rect x="128" y="102" width="256" height="24" rx="12" fill="#38bdf8"/>
  </g>
</svg>`;

const ogSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 630" width="1200" height="630">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#0f172a"/>
      <stop offset="100%" stop-color="#1e293b"/>
    </linearGradient>
  </defs>
  <rect width="1200" height="630" fill="url(#bg)"/>
  <rect x="56" y="56" width="1088" height="518" rx="28" fill="none" stroke="#334155" stroke-width="2"/>
  <!-- Mini warehouse shelf mark -->
  <g transform="translate(88, 128) scale(0.32)">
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
  <text x="88" y="382" font-family="system-ui, -apple-system, Segoe UI, Arial, sans-serif" font-size="60" font-weight="800" fill="#f8fafc">Normalization Warehouse</text>
  <text x="88" y="446" font-family="system-ui, -apple-system, Segoe UI, Arial, sans-serif" font-size="30" font-weight="500" fill="#cbd5e1">Interactive 3D Database Normalization Trainer</text>
  <g transform="translate(88, 488)">
    <rect width="120" height="44" rx="10" fill="#1e293b" stroke="#475569" stroke-width="2"/>
    <text x="60" y="29" text-anchor="middle" font-family="system-ui, Arial, sans-serif" font-size="22" font-weight="700" fill="#f8fafc">0NF</text>
    <rect x="140" width="120" height="44" rx="10" fill="#0369a1"/>
    <text x="200" y="29" text-anchor="middle" font-family="system-ui, Arial, sans-serif" font-size="22" font-weight="700" fill="#f8fafc">1NF</text>
    <rect x="280" width="120" height="44" rx="10" fill="#0f766e"/>
    <text x="340" y="29" text-anchor="middle" font-family="system-ui, Arial, sans-serif" font-size="22" font-weight="700" fill="#f8fafc">2NF</text>
    <rect x="420" width="120" height="44" rx="10" fill="#059669"/>
    <text x="480" y="29" text-anchor="middle" font-family="system-ui, Arial, sans-serif" font-size="22" font-weight="700" fill="#f8fafc">3NF</text>
  </g>
</svg>`;

async function main() {
  if (!fs.existsSync(faviconSvgPath)) {
    throw new Error(`Missing ${faviconSvgPath}`);
  }
  const svgBuf = fs.readFileSync(faviconSvgPath);

  const icoSizes = [16, 32, 48];
  const icoBuffers = await Promise.all(
    icoSizes.map((size) =>
      sharp(svgBuf)
        .resize(size, size)
        .png({ compressionLevel: 9, palette: true, quality: 90 })
        .toBuffer(),
    ),
  );
  // Build standard Vista+/browser multi-size ICO container with embedded PNG frames.
  const icoHeader = Buffer.alloc(6 + icoBuffers.length * 16);
  icoHeader.writeUInt16LE(0, 0); // reserved
  icoHeader.writeUInt16LE(1, 2); // type: ICO
  icoHeader.writeUInt16LE(icoBuffers.length, 4);
  let dataOffset = icoHeader.length;
  icoBuffers.forEach((pngBuf, idx) => {
    const entryOffset = 6 + idx * 16;
    const size = icoSizes[idx];
    icoHeader.writeUInt8(size === 256 ? 0 : size, entryOffset);
    icoHeader.writeUInt8(size === 256 ? 0 : size, entryOffset + 1);
    icoHeader.writeUInt8(0, entryOffset + 2); // palette count
    icoHeader.writeUInt8(0, entryOffset + 3); // reserved
    icoHeader.writeUInt16LE(1, entryOffset + 4); // color planes
    icoHeader.writeUInt16LE(32, entryOffset + 6); // bits per pixel
    icoHeader.writeUInt32LE(pngBuf.length, entryOffset + 8);
    icoHeader.writeUInt32LE(dataOffset, entryOffset + 12);
    dataOffset += pngBuf.length;
  });
  const icoBuf = Buffer.concat([icoHeader, ...icoBuffers]);
  const icoOutPath = path.join(publicDir, 'favicon.ico');
  fs.writeFileSync(icoOutPath, icoBuf);
  if (icoBuf.length >= 15000) {
    throw new Error(`favicon.ico is ${icoBuf.length} bytes, exceeding 15 KB limit`);
  }

  await sharp(svgBuf).resize(32, 32).png().toFile(path.join(publicDir, 'favicon-32x32.png'));
  await sharp(svgBuf).resize(180, 180).png().toFile(path.join(publicDir, 'apple-touch-icon.png'));
  await sharp(svgBuf).resize(192, 192).png().toFile(path.join(publicDir, 'icon-192.png'));
  await sharp(svgBuf).resize(512, 512).png().toFile(path.join(publicDir, 'icon-512.png'));
  await sharp(Buffer.from(maskableSvg)).resize(512, 512).png().toFile(path.join(publicDir, 'icon-512-maskable.png'));
  await sharp(Buffer.from(ogSvg)).resize(1200, 630).png({ compressionLevel: 9 }).toFile(path.join(publicDir, 'og-default.png'));

  const manifest = {
    name: SITE_CONFIG.SITE_NAME,
    short_name: 'NormWarehouse',
    description:
      'Learn database normalization (0NF, 1NF, 2NF, 3NF) in an interactive 3D warehouse with live database tables.',
    start_url: '/app/',
    scope: '/',
    display: 'standalone',
    background_color: SITE_CONFIG.THEME_COLOR_LIGHT,
    theme_color: SITE_CONFIG.THEME_COLOR_LIGHT,
    icons: [
      { src: '/favicon.svg', sizes: 'any', type: 'image/svg+xml' },
      { src: '/icon-192.png', sizes: '192x192', type: 'image/png' },
      { src: '/icon-512.png', sizes: '512x512', type: 'image/png' },
      { src: '/icon-512-maskable.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ],
  };

  fs.writeFileSync(
    path.join(publicDir, 'manifest.webmanifest'),
    JSON.stringify(manifest, null, 2) + '\n',
    'utf8',
  );

  console.log(
    `Generated public/favicon.ico (${icoBuf.length} bytes, 16/32/48 px), PNG icons, og-default.png, and manifest.webmanifest.`,
  );
}

main().catch((err) => {
  console.error('Icon generation failed:', err);
  process.exit(1);
});
