/**
 * Festive ambient background — fixed full-screen layer with:
 *   - Subtle Chinese-wedding hero image (Unsplash, CC0)
 *   - Soft radial gradient blobs (rouge / plum / gold)
 *   - Floating wedding glyphs (✦ ❀ 囍) at very low opacity
 *
 * Sits behind every marketing page. Hero sections etc. paint on top of
 * this layer with their own background, so they're unaffected.
 *
 * To swap the photo: drop your own JPG into /public/bg/ and change
 * BG_PHOTO_URL. We avoid copyrighted images — Unsplash photos are free
 * for commercial & non-commercial use without attribution.
 */

/** Chinese-wedding photo from Unsplash (CC0, by Tron Le). */
const BG_PHOTO_URL =
  "https://images.unsplash.com/photo-1519741497674-611481863552?w=2400&q=70&auto=format&fit=crop";

export function FestiveBackground() {
  return (
    <div
      aria-hidden
      className="fixed inset-0 z-0 pointer-events-none overflow-hidden"
    >
      {/* ── Layer 0: faded photo background ── */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={BG_PHOTO_URL}
        alt=""
        loading="eager"
        className="absolute inset-0 w-full h-full object-cover"
        style={{
          opacity: 0.28,
          filter: "blur(1.5px) saturate(0.95)",
          transform: "scale(1.05)", // hide blur edges
        }}
      />

      {/* ── Layer 1: paper veil so the photo stays subtle ── */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "linear-gradient(to bottom, color-mix(in srgb, var(--color-paper) 88%, transparent) 0%, color-mix(in srgb, var(--color-paper) 72%, transparent) 30%, color-mix(in srgb, var(--color-paper) 72%, transparent) 70%, color-mix(in srgb, var(--color-paper) 88%, transparent) 100%)",
        }}
      />

      {/* ── Layer 2: soft colour blobs for warmth ── */}
      <div
        className="absolute inset-0 opacity-40"
        style={{
          backgroundImage: `
            radial-gradient(60vmin 60vmin at 8% 18%, var(--color-rouge-tint), transparent 60%),
            radial-gradient(50vmin 50vmin at 92% 12%, var(--color-plum-soft), transparent 60%),
            radial-gradient(55vmin 55vmin at 50% 95%, var(--color-gold-soft), transparent 65%),
            radial-gradient(45vmin 45vmin at 12% 88%, var(--color-rouge-tint), transparent 60%),
            radial-gradient(40vmin 40vmin at 90% 80%, var(--color-plum-soft), transparent 60%)
          `,
        }}
      />

      {/* ── Layer 3: scattered Chinese wedding glyphs ── */}
      <svg
        className="absolute inset-0 w-full h-full text-rouge"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <pattern
            id="wd-festive-pattern"
            x="0"
            y="0"
            width="220"
            height="180"
            patternUnits="userSpaceOnUse"
          >
            <text x="30" y="40" fontSize="14" fill="currentColor" opacity="0.07" fontFamily="serif">
              ✦
            </text>
            <text x="160" y="60" fontSize="20" fill="currentColor" opacity="0.05" fontFamily="serif">
              囍
            </text>
            <text x="90" y="110" fontSize="16" fill="currentColor" opacity="0.06" fontFamily="serif">
              ❀
            </text>
            <text x="200" y="140" fontSize="11" fill="currentColor" opacity="0.06" fontFamily="serif">
              ✦
            </text>
            <text x="50" y="160" fontSize="18" fill="currentColor" opacity="0.04" fontFamily="serif">
              喜
            </text>
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#wd-festive-pattern)" />
      </svg>

      {/* ── Layer 4: paper grain on top ── */}
      <div className="absolute inset-0 bg-paper-grain opacity-35" />
    </div>
  );
}
