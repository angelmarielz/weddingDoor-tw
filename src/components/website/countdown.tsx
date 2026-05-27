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
      className="w-full flex items-center justify-between gap-1.5 sm:gap-3 px-3 sm:px-5 py-2.5 sm:py-3.5 rounded-2xl bg-white/75 backdrop-blur border border-line-soft shadow-[var(--shadow-soft)]"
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
    <div className="flex-1 min-w-0 text-center">
      <div
        key={mounted && animateOnChange ? value : undefined}
        className={`font-serif text-[1.4rem] sm:text-[1.9rem] tabular-nums leading-none ${
          mounted && animateOnChange ? "wd-countdown-tick" : ""
        }`}
        style={{ color: accent }}
      >
        {String(value).padStart(2, "0")}
      </div>
      <div className="text-[8.5px] sm:text-[10px] uppercase tracking-[0.25em] sm:tracking-[0.3em] text-ink-soft mt-1.5 sm:mt-2 truncate">
        {label}
        <span className="opacity-40 mx-1 hidden sm:inline">·</span>
        <span className="hidden sm:inline">{sub}</span>
      </div>
    </div>
  );
}

function Sep({ accent }: { accent: string }) {
  return (
    <span
      className="text-base sm:text-xl font-serif self-start mt-0.5 sm:mt-1 opacity-30 flex-shrink-0"
      style={{ color: accent }}
      aria-hidden
    >
      ·
    </span>
  );
}
