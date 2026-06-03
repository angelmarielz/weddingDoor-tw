"use client";

/**
 * Festive ambient background — fixed full-screen decorative layer.
 *
 * Layers (back → front):
 *   0. Crossfading wedding photos (Unsplash CDN, heavily blurred + faded so
 *      they read as ambient washes of color rather than recognisable scenes)
 *   1. Paper veil so the photos stay subtle and text on top stays readable
 *   2. Soft radial colour blobs (rouge / plum / gold) for warmth
 *   3. Sparse Chinese wedding glyphs (✦ ❀ 囍) at very low opacity
 *   4. Paper grain on top
 *
 * Sits behind every marketing page. Hero sections paint on top with their
 * own background, so they're unaffected.
 *
 * Photo rotation:
 *   - Cross-fades between 5 photos every SLIDE_INTERVAL_MS with FADE_MS
 *     opacity transition. All photos stay mounted; rotation just toggles
 *     opacity (cheap, GPU-accelerated).
 *   - Respects prefers-reduced-motion (no rotation, just first photo).
 *   - Pauses rotation when the tab is hidden so we don't burn cycles
 *     animating an invisible page.
 *   - First photo loads with fetchPriority="high" since it's visible on
 *     initial paint; rest load with fetchPriority="low" so they yield to
 *     hero / above-the-fold content.
 *
 * Photo IDs are all reused from existing curated dress/floral content
 * (src/lib/dress-styles.ts, src/lib/floral-styles.ts) so we know they
 * resolve via Unsplash CDN and are licensed for commercial use.
 */

import { useEffect, useState } from "react";

const PHOTOS: { id: string; alt: string }[] = [
  // Tron Le — Chinese wedding hands (original background)
  { id: "photo-1519741497674-611481863552", alt: "" },
  // Wedding dress — princess / ball gown
  { id: "photo-1549488497-94b52bddac5d", alt: "" },
  // Floral — romantic country (pink hydrangea + roses)
  { id: "photo-1487530811176-3780de880c2d", alt: "" },
  // Floral — modern minimal (white + greenery)
  { id: "photo-1521543832500-49e69fb2bea2", alt: "" },
  // Oriental — qipao / 龍鳳褂
  { id: "photo-1679032658892-e3bb9e057834", alt: "" },
];

const bgUrl = (id: string) =>
  `https://images.unsplash.com/${id}?w=1920&q=65&auto=format&fit=crop`;

const SLIDE_INTERVAL_MS = 7000;
const FADE_MS = 1800;
const VISIBLE_OPACITY = 0.5;

export function FestiveBackground() {
  const [index, setIndex] = useState(0);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setReducedMotion(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  useEffect(() => {
    if (reducedMotion || PHOTOS.length <= 1) return;

    let timer: ReturnType<typeof setInterval> | null = null;

    const start = () => {
      if (timer) return;
      timer = setInterval(() => {
        setIndex((i) => (i + 1) % PHOTOS.length);
      }, SLIDE_INTERVAL_MS);
    };

    const stop = () => {
      if (timer) {
        clearInterval(timer);
        timer = null;
      }
    };

    const onVisibility = () => {
      if (document.hidden) {
        stop();
      } else {
        start();
      }
    };

    if (!document.hidden) start();
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      stop();
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [reducedMotion]);

  return (
    <div
      aria-hidden
      className="fixed inset-0 z-0 pointer-events-none overflow-hidden"
    >
      {/* ── Layer 0: crossfading photo stack ── */}
      <div className="absolute inset-0">
        {PHOTOS.map((photo, i) => (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            key={photo.id}
            src={bgUrl(photo.id)}
            alt={photo.alt}
            loading={i === 0 ? "eager" : "lazy"}
            fetchPriority={i === 0 ? "high" : "low"}
            decoding="async"
            className="absolute inset-0 w-full h-full object-cover"
            style={{
              opacity: i === index ? VISIBLE_OPACITY : 0,
              transition: `opacity ${FADE_MS}ms ease-in-out`,
              filter: "blur(1.5px) saturate(0.95)",
              transform: "scale(1.05)", // hide blur edges
              willChange: "opacity",
            }}
          />
        ))}
      </div>

      {/* ── Layer 1: paper veil so the photo stays subtle ── */}
      {/* Vignette-style: stronger at top/bottom edges (where text overlap is
         most likely) and lightest in the middle so the photo reads through. */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "linear-gradient(to bottom, color-mix(in srgb, var(--color-paper) 55%, transparent) 0%, color-mix(in srgb, var(--color-paper) 22%, transparent) 30%, color-mix(in srgb, var(--color-paper) 22%, transparent) 70%, color-mix(in srgb, var(--color-paper) 55%, transparent) 100%)",
        }}
      />

      {/* ── Layer 2: soft colour blobs for warmth ── */}
      <div
        className="absolute inset-0 opacity-30"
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
