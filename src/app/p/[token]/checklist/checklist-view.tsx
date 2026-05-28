"use client";

import { useMemo } from "react";
import type { ChecklistItem, Member } from "@prisma/client";
import { groupByPhase } from "@/lib/checklist-phase";
import { PhaseSummary } from "./phase-summary";
import { PhaseSection } from "./phase-section";

type Item = ChecklistItem & { assignee: Member | null };

/**
 * Checklist 主視圖 — 把所有任務依「截止日離今天多遠」分到 phase
 * (逾期 / 這週 / 近期 / 中期 / 遠期 / 未排程 / 完成)，再依分類顯示。
 *
 * 各 sub-component:
 * - phase-summary.tsx — 頂部 phase 進度橫條
 * - phase-section.tsx — 每個 phase 的區塊
 * - item-row.tsx — 單一任務列 (含 assign chips)
 * - assign-chip.tsx — 「我 / 對方 / 兩人一起」chip
 * - quick-add.tsx — 分類底部的快速新增表單
 * - checklist-tones.ts — phase 對應顏色常數 + shortPhase 標籤
 */
export function ChecklistView({
  token,
  items,
  weddingDate,
  partnerA,
  partnerB,
}: {
  token: string;
  items: Item[];
  weddingDate: Date | null;
  partnerA: string | null;
  partnerB: string | null;
}) {
  const grouped = useMemo(
    () => groupByPhase(items, weddingDate ?? null),
    [items, weddingDate],
  );

  // Summary band: how many items in each non-done bucket
  const counts = useMemo(() => {
    const map = new Map<string, number>();
    for (const g of grouped) map.set(g.phase.key, g.items.length);
    return map;
  }, [grouped]);

  return (
    <div className="space-y-6">
      {weddingDate && (
        <PhaseSummary counts={counts} weddingDate={weddingDate} />
      )}
      {grouped.map(({ phase, items: list }) => (
        <PhaseSection
          key={phase.key}
          phase={phase}
          items={list}
          weddingDate={weddingDate}
          token={token}
          partnerA={partnerA}
          partnerB={partnerB}
        />
      ))}
      {grouped.length === 0 && (
        <p className="text-sm text-ink-soft text-center py-8">
          尚無任務，從上方新增看看。
        </p>
      )}
    </div>
  );
}
