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
      <p className="text-ink-soft text-sm" style={{ color: accent }}>
        婚禮已圓滿完成 ❤
      </p>
    );
  }

  return (
    <div className="inline-flex items-center justify-center gap-3 sm:gap-4 px-5 py-3 rounded-2xl bg-white/70 backdrop-blur border border-line-soft shadow-sm">
      <Cell value={parts.days} label="天" accent={accent} />
      <Sep />
      <Cell value={parts.hours} label="時" accent={accent} />
      <Sep />
      <Cell value={parts.minutes} label="分" accent={accent} />
      <Sep />
      <Cell value={parts.seconds} label="秒" accent={accent} />
    </div>
  );
}

function Cell({
  value,
  label,
  accent,
}: {
  value: number;
  label: string;
  accent: string;
}) {
  return (
    <div className="text-center min-w-[44px]">
      <div
        className="font-serif text-2xl sm:text-3xl tabular-nums leading-none"
        style={{ color: accent }}
      >
        {String(value).padStart(2, "0")}
      </div>
      <div className="text-[10px] uppercase tracking-widest text-ink-soft mt-1">
        {label}
      </div>
    </div>
  );
}

function Sep() {
  return (
    <span className="text-line text-xl font-serif self-start mt-1" aria-hidden>
      ·
    </span>
  );
}
