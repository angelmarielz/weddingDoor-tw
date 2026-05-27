"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";
import {
  milestoneTier,
  milestoneLabel,
  daysUntil,
  type MilestoneTier,
} from "@/lib/wedding-day";

const TONE: Record<
  "rouge" | "plum" | "gold" | "jade",
  { bg: string; border: string; text: string; chip: string }
> = {
  rouge: {
    bg: "from-rouge-tint/80 via-paper to-plum-soft/40",
    border: "border-rouge/30",
    text: "text-rouge-deep",
    chip: "bg-rouge text-white",
  },
  plum: {
    bg: "from-plum-soft/60 via-paper to-rouge-tint/40",
    border: "border-plum/30",
    text: "text-plum-deep",
    chip: "bg-plum text-white",
  },
  gold: {
    bg: "from-gold-soft/60 via-paper to-rouge-tint/30",
    border: "border-gold/30",
    text: "text-gold",
    chip: "bg-gold text-white",
  },
  jade: {
    bg: "from-jade-soft/60 via-paper to-plum-soft/30",
    border: "border-jade/30",
    text: "text-jade",
    chip: "bg-jade text-white",
  },
};

/**
 * Slim banner shown ABOVE the dashboard hero when the wedding date hits
 * a milestone (100/50/30/10/7/3/1 days out, today, post-1w/1m/1y).
 *
 * Client component because it depends on `now`. Renders nothing during SSR
 * to avoid hydration mismatches.
 */
export function MilestoneBanner({
  weddingDate,
  capsuleHref,
}: {
  weddingDate: Date | string;
  capsuleHref: string;
}) {
  const date = typeof weddingDate === "string" ? new Date(weddingDate) : weddingDate;
  const [mounted, setMounted] = useState(false);
  const [tier, setTier] = useState<MilestoneTier>(null);

  useEffect(() => {
    setMounted(true);
    setTier(milestoneTier(date));
  }, [date]);

  if (!mounted || !tier) return null;
  const meta = milestoneLabel(tier);
  if (!meta) return null;
  const tone = TONE[meta.tone];

  const days = daysUntil(date);
  const isToday = tier === "wedding_day";

  return (
    <section
      className={cn(
        "relative overflow-hidden rounded-2xl border bg-gradient-to-br",
        tone.bg,
        tone.border,
      )}
    >
      <span className="absolute -top-10 -right-10 w-32 h-32 rounded-full bg-rouge-soft/50 blur-2xl pointer-events-none" />
      <span className="absolute -bottom-10 -left-10 w-32 h-32 rounded-full bg-plum-soft/40 blur-2xl pointer-events-none" />

      <div className="relative px-5 sm:px-7 py-4 sm:py-5 flex items-center gap-4 flex-wrap">
        <span
          className={cn(
            "flex-shrink-0 w-14 h-14 rounded-2xl flex items-center justify-center text-3xl shadow-[var(--shadow-soft)] bg-white/70 backdrop-blur border border-white/80",
          )}
          aria-hidden
        >
          {meta.emoji}
        </span>
        <div className="flex-1 min-w-[14rem]">
          <div className="flex items-center gap-2 mb-0.5">
            <span
              className={cn(
                "inline-block px-1.5 py-0.5 text-[10px] uppercase tracking-[0.18em] rounded font-medium",
                tone.chip,
              )}
            >
              {isToday ? "Today" : days > 0 ? `T-${days}` : `T+${Math.abs(days)}`}
            </span>
            <h2 className={cn("font-serif text-lg sm:text-xl text-ink", tone.text)}>
              {meta.title}
            </h2>
          </div>
          <p className="text-[12.5px] text-ink-soft">{meta.sub}</p>
        </div>
        <Link
          href={capsuleHref}
          className={cn(
            "flex-shrink-0 text-xs px-3 py-1.5 rounded-full border bg-white/70 backdrop-blur hover:bg-white transition-colors",
            tone.text,
            tone.border,
          )}
        >
          {tier === "post_anniversary"
            ? "打開一年前的信 →"
            : isToday
              ? "寫下這一刻 →"
              : "寫一句話 →"}
        </Link>
      </div>
    </section>
  );
}

/**
 * Full-screen celebratory overlay shown ONCE on wedding day, on first dashboard
 * load that day. User can dismiss; we remember in localStorage so it doesn't
 * pop up every refresh.
 */
export function WeddingDayOverlay({
  weddingDate,
  partnerA,
  partnerB,
  capsuleHref,
}: {
  weddingDate: Date | string;
  partnerA: string | null;
  partnerB: string | null;
  capsuleHref: string;
}) {
  const date = typeof weddingDate === "string" ? new Date(weddingDate) : weddingDate;
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (milestoneTier(date) !== "wedding_day") return;
    const key = `wd_bigday_${date.toISOString().slice(0, 10)}_dismissed`;
    if (typeof window !== "undefined" && !window.localStorage.getItem(key)) {
      setOpen(true);
    }
  }, [date]);

  if (!open) return null;

  function close() {
    const key = `wd_bigday_${date.toISOString().slice(0, 10)}_dismissed`;
    if (typeof window !== "undefined") {
      window.localStorage.setItem(key, "1");
    }
    setOpen(false);
  }

  const couple = [partnerA, partnerB].filter(Boolean).join(" & ") || "新人";

  return (
    <div
      role="dialog"
      aria-modal
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      onClick={close}
    >
      {/* Backdrop */}
      <div className="absolute inset-0 bg-gradient-to-br from-rouge/40 via-plum/30 to-gold/20 backdrop-blur-sm animate-fade-in" />
      {/* Falling 囍 particles */}
      <ConfettiHearts />

      <div
        onClick={(e) => e.stopPropagation()}
        className="relative max-w-md w-full rounded-3xl bg-white/95 backdrop-blur border border-rouge-soft ring-4 ring-rouge-soft/40 shadow-2xl px-7 py-9 text-center animate-fade-in"
      >
        <div className="text-[10px] uppercase tracking-[0.3em] text-rouge mb-2 font-medium">
          The Big Day
        </div>
        <div className="text-6xl mb-3 leading-none" aria-hidden>
          💗
        </div>
        <h2 className="font-serif text-3xl sm:text-4xl text-ink leading-tight">
          今天是<br />你們的大日子
        </h2>
        <p className="font-serif text-lg text-rouge-deep mt-3">
          {couple}
        </p>
        <p className="text-sm text-ink-soft mt-5 leading-relaxed">
          深呼吸，慢慢享受。<br />
          所有準備都已經做好了 ❤
        </p>

        <div className="mt-7 flex flex-col gap-2">
          <Link
            href={capsuleHref}
            onClick={close}
            className="block w-full py-2.5 rounded-xl bg-rouge text-white font-medium text-sm hover:bg-rouge-deep transition-colors"
          >
            ✨ 寫下這一刻
          </Link>
          <button
            type="button"
            onClick={close}
            className="block w-full py-2 text-xs text-ink-soft hover:text-rouge"
          >
            繼續到主畫面
          </button>
        </div>
      </div>
    </div>
  );
}

function ConfettiHearts() {
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      {Array.from({ length: 12 }).map((_, i) => (
        <span
          key={i}
          aria-hidden
          className="absolute text-2xl wd-confetti-heart"
          style={{
            left: `${(i * 9 + 4) % 100}%`,
            top: `-${10 + (i % 4) * 5}%`,
            animationDelay: `${(i % 6) * 0.3}s`,
            animationDuration: `${4 + (i % 3)}s`,
          }}
        >
          {i % 3 === 0 ? "💗" : i % 3 === 1 ? "🎉" : "✨"}
        </span>
      ))}
    </div>
  );
}
