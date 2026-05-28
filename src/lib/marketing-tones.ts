/**
 * Shared tone palettes used across marketing pages.
 *
 * Before this file existed, the same 4-tone palettes (rouge / plum / gold /
 * jade) were re-declared in 6+ files with slight stylistic divergence over time.
 * Now all marketing pages import from here so the colour story stays consistent.
 *
 * If you need a tone variant that isn't here (e.g. an opacity-modulated bg or a
 * specialised ring), prefer ADDING to this file rather than redefining locally.
 */

export type MarketingTone = "rouge" | "plum" | "gold" | "jade";

/** Brand text colour — the most-used single utility class per tone. */
export const TONE_TEXT: Record<MarketingTone, string> = {
  rouge: "text-rouge-deep",
  plum:  "text-plum-deep",
  gold:  "text-gold",
  jade:  "text-jade",
};

/** Soft solid background colour — used for chips, icons, callout cards. */
export const TONE_BG_SOFT: Record<MarketingTone, string> = {
  rouge: "bg-rouge-tint",
  plum:  "bg-plum-soft",
  gold:  "bg-gold-soft",
  jade:  "bg-jade-soft",
};

/**
 * Gradient class fragment (`from-X to-Y`) — used with `bg-gradient-to-br`
 * (or any direction) on cards and section backgrounds. Each tone leans on a
 * second-tone soft to add some warmth.
 */
export const TONE_GRADIENT: Record<MarketingTone, string> = {
  rouge: "from-rouge-tint/70 to-plum-soft/30",
  plum:  "from-plum-soft/60 to-rouge-tint/30",
  gold:  "from-gold-soft/60 to-rouge-tint/30",
  jade:  "from-jade-soft/60 to-plum-soft/30",
};

/** Ring colour with a sensible default opacity per tone. */
export const TONE_RING: Record<MarketingTone, string> = {
  rouge: "ring-rouge-soft/60",
  plum:  "ring-plum-soft/60",
  gold:  "ring-gold/30",
  jade:  "ring-jade/30",
};
