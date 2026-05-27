"use client";

import { useState, useTransition } from "react";
import { cn } from "@/lib/utils";
import { daysSince, daysSinceLabel } from "@/lib/days-since";
import { setMetKnownAtAction } from "./fun-facts-actions";

/**
 * Small floating badge that shows「認識第 X 天」on the dashboard.
 * If metKnownAt is not set, shows a tiny inline date input to capture it.
 */
export function DaysSinceMetBadge({
  token,
  metKnownAt,
}: {
  token: string;
  metKnownAt: string | null;
}) {
  const [pending, start] = useTransition();
  const [editing, setEditing] = useState(false);
  const [value, setValue] = useState("");

  if (!metKnownAt && !editing) {
    return (
      <button
        type="button"
        onClick={() => setEditing(true)}
        className="absolute top-3 right-3 z-10 text-[10px] uppercase tracking-[0.18em] text-ink-mute hover:text-rouge bg-white/60 backdrop-blur px-2 py-0.5 rounded-full border border-line-soft transition-colors"
      >
        ＋ 認識日
      </button>
    );
  }

  if (editing) {
    return (
      <form
        className="absolute top-3 right-3 z-10 flex items-center gap-1.5 bg-white/85 backdrop-blur border border-rouge/30 rounded-full px-2 py-0.5 shadow-[var(--shadow-soft)]"
        onSubmit={(e) => {
          e.preventDefault();
          if (!value) {
            setEditing(false);
            return;
          }
          start(async () => {
            await setMetKnownAtAction(token, value);
            setEditing(false);
          });
        }}
      >
        <span className="text-[10px] text-ink-mute uppercase tracking-wider">認識日</span>
        <input
          type="date"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          autoFocus
          className="text-[11px] bg-transparent border-none outline-none p-0"
        />
        <button
          type="submit"
          disabled={pending || !value}
          className="text-[11px] text-rouge hover:underline disabled:opacity-50"
        >
          {pending ? "存…" : "存"}
        </button>
        <button
          type="button"
          onClick={() => setEditing(false)}
          className="text-[11px] text-ink-mute"
        >
          ✕
        </button>
      </form>
    );
  }

  const date = new Date(metKnownAt!);
  const days = daysSince(date);
  const meta = daysSinceLabel(days);

  return (
    <button
      type="button"
      onClick={() => {
        setValue(metKnownAt!.slice(0, 10));
        setEditing(true);
      }}
      title="點擊修改認識日"
      className={cn(
        "absolute top-3 right-3 z-10 text-[10.5px] tabular-nums px-2 py-0.5 rounded-full border transition-colors bg-white/70 backdrop-blur",
        meta.emphasised
          ? "border-rouge/40 text-rouge-deep font-medium"
          : "border-line-soft text-ink-soft hover:text-rouge",
      )}
    >
      {meta.text}
    </button>
  );
}
