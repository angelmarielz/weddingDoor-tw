/**
 * Generate iOS launch screens for every iPhone / iPad size class.
 * These get linked via <link rel="apple-touch-startup-image"> with media queries.
 *
 * Run with: node scripts/build-splash.mjs
 */

import sharp from "sharp";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { mkdirSync } from "node:fs";

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dirname, "..");
const OUT = join(ROOT, "public", "splash");
mkdirSync(OUT, { recursive: true });

// Brand palette (must match globals.css)
const ROUGE = { r: 196, g: 69, b: 105 }; // primary
const PAPER = { r: 251, g: 246, b: 241 }; // bg

// Source: the same icon-source.svg, just rendered as a centered glyph.
const LOGO_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" width="200" height="200">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#c44569"/>
      <stop offset="100%" stop-color="#a23a4a"/>
    </linearGradient>
  </defs>
  <rect x="0" y="0" width="200" height="200" rx="44" fill="url(#bg)"/>
  <text x="100" y="148" font-family="'Noto Serif TC', 'Songti TC', 'STSong', serif"
        font-size="148" font-weight="700" fill="#ffffff" text-anchor="middle">囍</text>
</svg>`;

const TAGLINE_SVG = `<svg xmlns="http://www.w3.org/2000/svg" width="900" height="60" viewBox="0 0 900 60">
  <text x="450" y="40" font-family="'Noto Serif TC', 'Songti TC', serif"
        font-size="26" fill="#a23a4a" text-anchor="middle" letter-spacing="2">
    為你推開婚禮的那扇門
  </text>
</svg>`;

const BRAND_SVG = `<svg xmlns="http://www.w3.org/2000/svg" width="900" height="80" viewBox="0 0 900 80">
  <text x="450" y="58" font-family="'Cormorant Garamond', 'Noto Serif TC', serif"
        font-size="56" fill="#1f1416" text-anchor="middle" letter-spacing="2">
    WeddingDoor
  </text>
</svg>`;

// iOS device sizes (portrait, pixel dimensions). Reference:
// https://developer.apple.com/design/human-interface-guidelines/launching-your-app
const DEVICES = [
  { name: "iphone-13-pro-max", w: 1284, h: 2778, ratio: 3 },          // iPhone 13/14 Pro Max, 15 Plus
  { name: "iphone-13-pro",     w: 1170, h: 2532, ratio: 3 },          // iPhone 13/14/15 Pro
  { name: "iphone-12-pro",     w: 1170, h: 2532, ratio: 3 },          // 12/12 Pro/13/14/15
  { name: "iphone-x-xs",       w: 1125, h: 2436, ratio: 3 },          // X/XS/11 Pro
  { name: "iphone-xr-11",      w: 828,  h: 1792, ratio: 2 },          // XR/11
  { name: "iphone-8-plus",     w: 1242, h: 2208, ratio: 3 },          // 6+/7+/8+
  { name: "iphone-8",          w: 750,  h: 1334, ratio: 2 },          // 6/7/8/SE2
  { name: "iphone-se",         w: 640,  h: 1136, ratio: 2 },          // SE 1st gen
  { name: "ipad-pro-129",      w: 2048, h: 2732, ratio: 2 },          // iPad Pro 12.9"
  { name: "ipad-pro-11",       w: 1668, h: 2388, ratio: 2 },          // iPad Pro 11"
  { name: "ipad-air-105",      w: 1668, h: 2224, ratio: 2 },          // iPad Air 10.5"
  { name: "ipad-mini",         w: 1536, h: 2048, ratio: 2 },          // iPad mini / Air
];

async function makeSplash(name, w, h) {
  // Logo size scales with device width
  const logoSize = Math.round(Math.min(w, h) * 0.28);
  const brandWidth = Math.round(w * 0.7);
  const taglineWidth = Math.round(w * 0.6);

  const logoPng = await sharp(Buffer.from(LOGO_SVG), { density: 600 })
    .resize(logoSize, logoSize)
    .png()
    .toBuffer();

  const brandPng = await sharp(Buffer.from(BRAND_SVG), { density: 400 })
    .resize(brandWidth)
    .png()
    .toBuffer();

  const taglinePng = await sharp(Buffer.from(TAGLINE_SVG), { density: 400 })
    .resize(taglineWidth)
    .png()
    .toBuffer();

  const logoTop = Math.round(h / 2 - logoSize / 2 - h * 0.05);
  const brandTop = logoTop + logoSize + Math.round(h * 0.03);
  const taglineTop = brandTop + Math.round(h * 0.04);

  await sharp({
    create: {
      width: w,
      height: h,
      channels: 3,
      background: PAPER,
    },
  })
    .composite([
      { input: logoPng, left: Math.round((w - logoSize) / 2), top: logoTop },
      { input: brandPng, left: Math.round((w - brandWidth) / 2), top: brandTop },
      { input: taglinePng, left: Math.round((w - taglineWidth) / 2), top: taglineTop },
    ])
    .png()
    .toFile(join(OUT, `${name}.png`));

  console.log(`✓ ${name}.png  (${w}×${h})`);
}

for (const d of DEVICES) {
  await makeSplash(d.name, d.w, d.h);
}

console.log(`\nGenerated ${DEVICES.length} splash screens under public/splash/`);
console.log("Voiding unused import:", { ROUGE });
