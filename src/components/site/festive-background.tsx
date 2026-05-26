/**
 * Festive ambient background — fixed full-screen layer with:
 *   - Soft radial gradient blobs (rouge / plum / gold)
 *   - Floating wedding glyphs (✦ ❀ 囍) at very low opacity
 *
 * Sits behind every marketing page. Hero sections etc. paint on top of
 * this layer with their own background, so they're unaffected.
 */
export function FestiveBackground() {
  return (
    <div
      aria-hidden
      className="fixed inset-0 z-0 pointer-events-none overflow-hidden"
    >
      {/* Soft color blobs */}
      <div
        className="absolute inset-0 opacity-50"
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

      {/* Glyph pattern */}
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
            {/* ✦ — sparkle */}
            <text
              x="30"
              y="40"
              fontSize="14"
              fill="currentColor"
              opacity="0.07"
              fontFamily="serif"
            >
              ✦
            </text>
            {/* 囍 — double happiness */}
            <text
              x="160"
              y="60"
              fontSize="20"
              fill="currentColor"
              opacity="0.05"
              fontFamily="serif"
            >
              囍
            </text>
            {/* ❀ — flower */}
            <text
              x="90"
              y="110"
              fontSize="16"
              fill="currentColor"
              opacity="0.06"
              fontFamily="serif"
            >
              ❀
            </text>
            {/* ✦ — sparkle */}
            <text
              x="200"
              y="140"
              fontSize="11"
              fill="currentColor"
              opacity="0.06"
              fontFamily="serif"
            >
              ✦
            </text>
            {/* 喜 — joy */}
            <text
              x="50"
              y="160"
              fontSize="18"
              fill="currentColor"
              opacity="0.04"
              fontFamily="serif"
            >
              喜
            </text>
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#wd-festive-pattern)" />
      </svg>

      {/* Subtle paper grain texture on top */}
      <div className="absolute inset-0 bg-paper-grain opacity-40" />
    </div>
  );
}
