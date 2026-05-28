"use client";

import { cn, formatDateTW as _formatDateTW } from "@/lib/utils";
import { formatTarget, PHASES } from "@/lib/checklist-phase";
import { PHASE_BG, shortPhase } from "./checklist-tones";

void _formatDateTW;

/**
 * 每個 phase 一格的整體進度橫條（顯示在 checklist 最上方）。
 * 只在新人設定了結婚日的情況下顯示。
 */
export function PhaseSummary({
  counts,
  weddingDate,
}: {
  counts: Map<string, number>;
  weddingDate: Date;
}) {
  const today = new Date();
  const daysToWedding = Math.max(
    0,
    Math.round(
      (new Date(weddingDate).setHours(0, 0, 0, 0) -
        new Date(today).setHours(0, 0, 0, 0)) /
        (24 * 60 * 60 * 1000),
    ),
  );
  return (
    <div className="card-soft p-4">
      <div className="flex items-center justify-between flex-wrap gap-2 mb-3">
        <div className="text-sm">
          距離結婚日 <strong className="text-rouge">{daysToWedding}</strong> 天
          <span className="text-ink-soft"> · {formatTarget(weddingDate)}</span>
        </div>
        <p className="text-xs text-ink-soft">
          系統依結婚日反推建議完成時間，前後呼應流程圖節點顏色。
        </p>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
        {PHASES.filter((p) => p.key !== "unscheduled" && p.key !== "done").map(
          (p) => (
            <div
              key={p.key}
              className={cn(
                "rounded-md px-2.5 py-1.5 border-l-2 text-[12.5px] flex items-center justify-between gap-2",
                PHASE_BG[p.tone],
              )}
            >
              <span className="truncate">
                <span className="mr-1">{p.icon}</span>
                <span>{shortPhase(p.key)}</span>
              </span>
              <span className="font-semibold tabular-nums">
                {counts.get(p.key) ?? 0}
              </span>
            </div>
          ),
        )}
      </div>
    </div>
  );
}
