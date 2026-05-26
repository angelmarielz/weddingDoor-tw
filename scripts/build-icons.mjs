/**
 * One-off script that converts public/icon-source.svg into the
 * PWA / iOS icon set: 192, 512, maskable 512, apple-touch-icon 180.
 *
 * Run with: node scripts/build-icons.mjs
 */

import sharp from "sharp";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dirname, "..");
const PUBLIC = join(ROOT, "public");

const SRC = join(PUBLIC, "icon-source.svg");

const TARGETS = [
  { name: "icon-192.png", size: 192 },
  { name: "icon-512.png", size: 512 },
  { name: "icon-maskable-512.png", size: 512, padding: 64 },
  { name: "apple-touch-icon.png", size: 180 },
  { name: "favicon-32.png", size: 32 },
  { name: "favicon-16.png", size: 16 },
];

const svg = readFileSync(SRC);

for (const t of TARGETS) {
  let pipeline;

  if (t.padding) {
    const inner = t.size - t.padding * 2;
    pipeline = sharp(svg, { density: 384 })
      .resize(inner, inner, { fit: "contain" })
      .extend({
        top: t.padding,
        bottom: t.padding,
        left: t.padding,
        right: t.padding,
        background: { r: 196, g: 69, b: 105, alpha: 1 },
      });
  } else {
    pipeline = sharp(svg, { density: 384 }).resize(t.size, t.size, {
      fit: "contain",
      background: { r: 196, g: 69, b: 105, alpha: 1 },
    });
  }

  await pipeline.png().toFile(join(PUBLIC, t.name));
  console.log(`✓ generated ${t.name} (${t.size}×${t.size})`);
}

console.log("\nAll icons generated under /public.");
