/**
 * Shared photo metadata for educational content (diamond shapes, dress styles,
 * floral archetypes, etc).
 *
 * All photos must come from a free-to-use source (Unsplash, Pexels, Pixabay).
 * Brand-product photos are NOT allowed — IP risk.
 *
 * Unsplash license summary (https://unsplash.com/license):
 * - Free for commercial + personal use
 * - Modification allowed
 * - Attribution not legally required, but appreciated — we surface it
 *   anyway so users know the source
 */
export interface PhotoCredit {
  /** Source platform — currently always "unsplash" */
  source: "unsplash" | "pexels";
  /** Photo's stable ID on the source platform (e.g. "photo-1605100804763-247f67b3557e") */
  photoId: string;
  /** Photographer display name */
  photographer?: string;
  /** Photographer profile URL */
  profileUrl?: string;
}

/**
 * Build a CDN-optimised Unsplash URL.
 * @param photoId stable ID like "photo-1605100804763-247f67b3557e"
 * @param width target width — Unsplash crops + resizes server-side
 */
export function unsplashUrl(photoId: string, width = 800): string {
  return `https://images.unsplash.com/${photoId}?w=${width}&auto=format&fit=crop&q=70`;
}

export function photoSrc(credit: PhotoCredit | undefined, width = 800): string | null {
  if (!credit) return null;
  if (credit.source === "unsplash") return unsplashUrl(credit.photoId, width);
  return null;
}

/** Inline attribution text for image captions */
export function photoAttribution(credit: PhotoCredit | undefined): string | null {
  if (!credit) return null;
  const name = credit.photographer ?? "Unsplash";
  const platform = credit.source === "unsplash" ? "Unsplash" : "Pexels";
  return `Photo by ${name} on ${platform}`;
}
