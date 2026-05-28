/**
 * Unified brand lookup for /learn/brand/[slug].
 *
 * Searches both jewelry brands (BRANDS in jewelry-styles.ts) and bridal
 * brands (BRIDAL_BRANDS in dress-styles.ts). Returns a normalised shape
 * the detail page can render without caring which side the brand came from.
 */

import { BRANDS, type Brand } from "@/lib/jewelry-styles";
import { BRIDAL_BRANDS, type BridalBrand } from "@/lib/dress-styles";

export type BrandCategory = "jewelry" | "bridal";

export interface BrandRecord {
  slug: string;
  name: string;
  origin: string;
  since: number;
  blurb: string;
  tier: 1 | 2 | 3 | 4 | 5;
  signature: string;
  twPresence: Brand["twPresence"];
  category: BrandCategory;
  /** Style keys it fits (will be from either StyleKey or DressStyleKey union) */
  fitFor: string[];
  legacy?: string;
  whyChoose?: string[];
  notable?: string;
}

function jewelryToRecord(b: Brand): BrandRecord {
  return {
    slug: b.slug,
    name: b.name,
    origin: b.origin,
    since: b.since,
    blurb: b.blurb,
    tier: b.tier,
    signature: b.signature,
    twPresence: b.twPresence,
    category: "jewelry",
    fitFor: b.fitFor.map(String),
    legacy: b.legacy,
    whyChoose: b.whyChoose,
    notable: b.notable,
  };
}

function bridalToRecord(b: BridalBrand): BrandRecord {
  return {
    slug: b.slug,
    name: b.name,
    origin: b.origin,
    since: b.since,
    blurb: b.blurb,
    tier: b.tier,
    signature: b.signature,
    twPresence: b.twPresence,
    category: "bridal",
    fitFor: b.fitFor.map(String),
    legacy: b.legacy,
    whyChoose: b.whyChoose,
    notable: b.notable,
  };
}

export function getAllBrandRecords(): BrandRecord[] {
  return [
    ...BRANDS.map(jewelryToRecord),
    ...BRIDAL_BRANDS.map(bridalToRecord),
  ];
}

export function getBrandBySlug(slug: string): BrandRecord | null {
  const j = BRANDS.find((b) => b.slug === slug);
  if (j) return jewelryToRecord(j);
  const d = BRIDAL_BRANDS.find((b) => b.slug === slug);
  if (d) return bridalToRecord(d);
  return null;
}

export function tierLabel(tier: 1 | 2 | 3 | 4 | 5): string {
  return "$".repeat(tier);
}

export function presenceLabel(p: BrandRecord["twPresence"]): string {
  switch (p) {
    case "boutique": return "📍 台灣專櫃";
    case "department": return "🏬 百貨";
    case "online": return "💻 線上";
    case "none": return "✈️ 需海外";
  }
}
