"use client";

/**
 * Lunar/almanac chip shown under the date picker in the wizard. Lives in
 * its own file so the heavy `lunar-typescript` dependency (~300 KB) is
 * code-split into a chunk that only loads when a user actually opens a
 * date question — instead of being eagerly bundled with every wizard step.
 *
 * Loaded via `next/dynamic({ ssr: false })` from `question.tsx`.
 */

import { getLunarInfo, weddingVerdict } from "@/lib/lunar";

export function LunarHint({ dateStr }: { dateStr: string }) {
  if (!dateStr) return null;
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return null;
  const info = getLunarInfo(d);
  const v = weddingVerdict(info);
  const verdictClass =
    v.tone === "jade"
      ? "bg-jade-soft/70 text-jade border-jade/30"
      : v.tone === "rouge"
        ? "bg-rouge-soft text-rouge-deep border-rouge/30"
        : "bg-paper-deep text-ink-soft border-line-soft";
  return (
    <div className="mt-3 rounded-xl border border-line-soft bg-white/70 backdrop-blur px-3 py-2.5 text-[12px] text-ink-soft">
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <span>
          農曆 <strong className="text-ink">{info.lunarShort}</strong>
          {info.chongAnimal && (
            <>
              {" · 沖"}
              <strong className="text-rouge-deep">{info.chongAnimal}</strong>
            </>
          )}
        </span>
        <span
          className={
            "text-[10.5px] uppercase tracking-wider px-1.5 py-0.5 rounded-full border " +
            verdictClass
          }
        >
          {v.text}
        </span>
      </div>
      {info.festivals.length > 0 && (
        <div className="text-[11px] text-gold mt-1">
          ✦ {info.festivals.join(" · ")}
        </div>
      )}
      <div className="text-[10.5px] text-ink-mute mt-1.5">
        系統提供農民曆參考，不代替家族決議。
      </div>
    </div>
  );
}
