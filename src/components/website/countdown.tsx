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

export function Countdown({
  target,
  accent,
}: {
  target: Date | string;
  accent: string;
}) {
  const date = typeof target === "string" ? new Date(target) : target;
  const [parts, setParts] = useState<Parts>(() => diff(date));

  useEffect(() => {
    const tick = setInterval(() => setParts(diff(date)), 1000);
    return () => clearInterval(tick);
  }, [date]);

  const isPast = date.getTime() < Date.now();

  if (isPast) {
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
      <Cell value={parts.days} label="Days" sub="天" accent={accent} />
      <Sep accent={accent} />
      <Cell value={parts.hours} label="Hours" sub="時" accent={accent} />
      <Sep accent={accent} />
      <Cell value={parts.minutes} label="Min" sub="分" accent={accent} />
      <Sep accent={accent} />
      <Cell
        value={parts.seconds}
        label="Sec"
        sub="秒"
        accent={accent}
        animateOnChange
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
}: {
  value: number;
  label: string;
  sub: string;
  accent: string;
  animateOnChange?: boolean;
}) {
  return (
    <div className="text-center min-w-[44px] sm:min-w-[54px]">
      <div
        key={animateOnChange ? value : undefined}
        className={`font-serif text-[1.8rem] sm:text-[2.2rem] tabular-nums leading-none ${
          animateOnChange ? "wd-countdown-tick" : ""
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
