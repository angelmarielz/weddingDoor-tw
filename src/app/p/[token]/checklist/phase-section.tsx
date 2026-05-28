"use client";

import type { ChecklistItem, Member } from "@prisma/client";
import { cn } from "@/lib/utils";
import type { Classified, PhaseMeta } from "@/lib/checklist-phase";
import { PHASE_BG, PHASE_DOT } from "./checklist-tones";
import { ItemRow } from "./item-row";
import { QuickAdd } from "./quick-add";

type Item = ChecklistItem & { assignee: Member | null };

/**
 * 一個 phase 區塊（例：「中期 (3-6 個月前)」），裡面依分類分組顯示 ItemRow，
 * 每個分類末尾有 QuickAdd 可以快速新增同分類任務。
 */
export function PhaseSection({
  phase,
  items,
  weddingDate,
  token,
  partnerA,
  partnerB,
}: {
  phase: PhaseMeta;
  items: (Item & { _phase: Classified })[];
  weddingDate: Date | null;
  token: string;
  partnerA: string | null;
  partnerB: string | null;
}) {
  // Inside a phase, sub-group by category, preserving first-seen order
  const byCategory = new Map<string, (Item & { _phase: Classified })[]>();
  for (const it of items) {
    const cat = it.category ?? "其他";
    if (!byCategory.has(cat)) byCategory.set(cat, []);
    byCategory.get(cat)!.push(it);
  }

  return (
    <section
      className={cn(
        "rounded-lg border border-line bg-paper border-l-4 p-5",
        PHASE_BG[phase.tone],
      )}
    >
      <div className="flex items-baseline justify-between flex-wrap gap-2 mb-3">
        <h3
          className={cn(
            "font-semibold flex items-center gap-2",
            PHASE_DOT[phase.tone],
          )}
        >
          <span aria-hidden>{phase.icon}</span>
          <span>{phase.label}</span>
          <span className="text-xs text-ink-soft font-normal">
            ({items.filter((i) => i.done).length}/{items.length})
          </span>
        </h3>
        <p className="text-[11.5px] text-ink-soft">{phase.sub}</p>
      </div>

      <div className="space-y-4">
        {Array.from(byCategory.entries()).map(([cat, list]) => (
          <div key={cat}>
            <h4 className="text-[11.5px] uppercase tracking-wider text-ink-mute mb-1.5">
              {cat}
            </h4>
            <ul className="space-y-1.5">
              {list.map((it) => (
                <ItemRow
                  key={it.id}
                  token={token}
                  item={it}
                  weddingDate={weddingDate}
                  partnerA={partnerA}
                  partnerB={partnerB}
                />
              ))}
            </ul>
            <QuickAdd token={token} category={cat} />
          </div>
        ))}
      </div>
    </section>
  );
}
