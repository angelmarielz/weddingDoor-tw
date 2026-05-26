"use client";

import { useEffect, useState } from "react";

interface Parts {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
}

function diff(target: Date): Parts {
  const ms = Math.max(0, target.getTime() - Date.now());
  const totalSeconds = Math.floor(ms / 1000);
  return {
    days: Math.floor(totalSeconds / 86400),
    hours: Math.floor((totalSeconds % 86400) / 3600),
    minutes: Math.floor((totalSeconds % 3600) / 60),
    seconds: totalSeconds % 60,
  };
}

/** Initial placeholder shown during SSR + first paint, so server and
 *  client agree before the client-side timer kicks in. */
const PLACEHOLDER: Parts = { days: 0, hours: 0, minutes: 0, seconds: 0 };

export function Countdown({
  target,
  accent,
}: {
  target: Date | string;
  accent: string;
}) {
  const date = typeof target === "string" ? new Date(target) : target;
  // Render a stable placeholder on the server. Real values populate on mount.
  const [parts, setParts] = useState<Parts>(PLACEHOLDER);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    setParts(diff(date));
    const tick = setInterval(() => setParts(diff(date)), 1000);
    return () => clearInterval(tick);
  }, [date]);

  // Only check past after mount to avoid SSR/client divergence.
  if (mounted && date.getTime() < Date.now()) {
    return (
      <p className="font-serif text-base sm:text-lg" style={{ color: accent }}>
        婚禮已圓滿完成 ❤
      </p>
    );
  }

  return (
    <div
      className="inline-flex items-center justify-center gap-3 sm:gap-5 px-5 sm:px-7 py-3.5 sm:py-4 rounded-2xl bg-white/75 backdrop-blur border border-line-soft shadow-[var(--shadow-soft)]"
    >
      <Cell value={parts.days} label="Days" sub="天" accent={accent} mounted={mounted} />
      <Sep accent={accent} />
      <Cell value={parts.hours} label="Hours" sub="時" accent={accent} mounted={mounted} />
      <Sep accent={accent} />
      <Cell value={parts.minutes} label="Min" sub="分" accent={accent} mounted={mounted} />
      <Sep accent={accent} />
      <Cell
        value={parts.seconds}
        label="Sec"
        sub="秒"
        accent={accent}
        animateOnChange
        mounted={mounted}
      />
    </div>
  );
}

function Cell({
  value,
  label,
  sub,
  accent,
  animateOnChange,
  mounted,
}: {
  value: number;
  label: string;
  sub: string;
  accent: string;
  animateOnChange?: boolean;
  mounted?: boolean;
}) {
  return (
    <div className="text-center min-w-[44px] sm:min-w-[54px]">
      <div
        // Only key by value once mounted, so animation only triggers on real changes
        // and SSR vs client first render produce identical DOM.
        key={mounted && animateOnChange ? value : undefined}
        className={`font-serif text-[1.8rem] sm:text-[2.2rem] tabular-nums leading-none ${
          mounted && animateOnChange ? "wd-countdown-tick" : ""
        }`}
        style={{ color: accent }}
      >
        {String(value).padStart(2, "0")}
      </div>
      <div className="text-[9px] sm:text-[10px] uppercase tracking-[0.3em] text-ink-soft mt-2">
        {label}
        <span className="opacity-40 mx-1">·</span>
        {sub}
      </div>
    </div>
  );
}

function Sep({ accent }: { accent: string }) {
  return (
    <span
      className="text-xl sm:text-2xl font-serif self-start mt-1 opacity-30"
      style={{ color: accent }}
      aria-hidden
    >
      ·
    </span>
  );
}
