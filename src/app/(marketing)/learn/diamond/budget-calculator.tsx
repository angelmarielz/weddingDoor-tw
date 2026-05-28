"use client";

import { useMemo, useState } from "react";
import { DIAMOND_SHAPES, priceFor } from "@/lib/diamond";

/**
 * Lightweight budget estimator — the ONLY client island on the diamond page.
 * Keeps the bulk of the page static while still giving a fun interaction.
 */
export function BudgetCalculator() {
  const [caratIdx, setCaratIdx] = useState(2); // default 0.5
  const [tier, setTier] = useState<0 | 1 | 2>(1); // mid
  const [shape, setShape] = useState<string>("round");

  // Reference table: [0.30, 0.50, 0.70, 1.00, 1.50, 2.00, 3.00]
  const CARATS = [0.30, 0.50, 0.70, 1.00, 1.50, 2.00, 3.00];
  const ct = CARATS[caratIdx];
  const [low, high] = useMemo(() => priceFor(ct, tier), [ct, tier]);

  // Adjust by shape — round is reference, others are -5% to +5% modifier
  const shapeMod = useMemo(() => {
    const s = DIAMOND_SHAPES.find((x) => x.key === shape);
    if (!s) return 1;
    // Rare shapes (low popularity) command a slight premium; common shapes
    // are baseline.
    if (s.popularityPct >= 50) return 1; // round
    if (s.popularityPct >= 10) return 0.97;
    return 0.92;
  }, [shape]);

  const adjLow = Math.round(low * shapeMod);
  const adjHigh = Math.round(high * shapeMod);

  const tierLabel = ["入門", "中段", "高階"][tier];

  return (
    <div className="card-soft p-5 sm:p-6">
      {/* Carat slider */}
      <div className="mb-5">
        <div className="flex items-baseline justify-between mb-1.5">
          <label className="text-[11px] uppercase tracking-wider text-ink-soft">
            克拉數
          </label>
          <span className="font-serif text-2xl text-rouge-deep tabular-nums">
            {ct.toFixed(2)} ct
          </span>
        </div>
        <input
          type="range"
          min={0}
          max={CARATS.length - 1}
          step={1}
          value={caratIdx}
          onChange={(e) => setCaratIdx(Number(e.target.value))}
          className="w-full accent-rouge"
          aria-label="克拉數"
        />
        <div className="flex justify-between text-[10px] text-ink-mute tabular-nums mt-0.5">
          {CARATS.map((c) => (
            <span key={c} className={c === ct ? "text-rouge font-medium" : ""}>
              {c.toFixed(2)}
            </span>
          ))}
        </div>
      </div>

      {/* Shape chips */}
      <div className="mb-5">
        <label className="text-[11px] uppercase tracking-wider text-ink-soft mb-1.5 block">
          形狀
        </label>
        <div className="flex flex-wrap gap-1.5">
          {DIAMOND_SHAPES.slice(0, 6).map((s) => (
            <button
              key={s.key}
              type="button"
              onClick={() => setShape(s.key)}
              className={
                "text-[11.5px] px-2.5 py-1 rounded-full border transition-colors " +
                (shape === s.key
                  ? "bg-rouge text-white border-rouge"
                  : "bg-white border-line-soft text-ink-soft hover:border-rouge/30")
              }
            >
              {s.name.split(" ")[0]}
            </button>
          ))}
        </div>
      </div>

      {/* Tier */}
      <div className="mb-5">
        <label className="text-[11px] uppercase tracking-wider text-ink-soft mb-1.5 block">
          品質等級
        </label>
        <div className="flex gap-1.5">
          {(["入門", "中段", "高階"] as const).map((t, i) => (
            <button
              key={t}
              type="button"
              onClick={() => setTier(i as 0 | 1 | 2)}
              className={
                "flex-1 text-[12px] py-1.5 rounded-lg border transition-colors " +
                (tier === i
                  ? "bg-rouge text-white border-rouge"
                  : "bg-white border-line-soft text-ink-soft hover:border-rouge/30")
              }
            >
              {t}
            </button>
          ))}
        </div>
      </div>

      {/* Result */}
      <div className="bg-gradient-to-br from-rouge-tint/40 to-plum-soft/20 rounded-xl p-4">
        <div className="text-[10px] uppercase tracking-[0.18em] text-ink-mute mb-1">
          常見落點
        </div>
        <div className="font-serif text-[1.5rem] sm:text-[1.8rem] text-rouge-deep tabular-nums leading-tight">
          NT$ {adjLow.toLocaleString("en-US")}
          <span className="text-ink-soft text-base"> – </span>
          NT$ {adjHigh.toLocaleString("en-US")}
        </div>
        <div className="text-[11.5px] text-ink-soft mt-1.5">
          {ct.toFixed(2)} 克拉 ·{" "}
          {DIAMOND_SHAPES.find((s) => s.key === shape)?.name.split(" ")[0]} ·{" "}
          {tierLabel}
        </div>
      </div>

      <p className="text-[10.5px] text-ink-mute italic mt-3 leading-snug">
        ※ 數值為 2024-2026 台灣零售常見落點，會因品牌溢價、證書、設計師加價而異。
        資料更新：2026 年 5 月。
      </p>
    </div>
  );
}
