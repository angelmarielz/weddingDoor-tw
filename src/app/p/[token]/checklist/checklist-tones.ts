import type { PhaseMeta } from "@/lib/checklist-phase";

/** 各 phase 對應的 border / 背景樣式 */
export const PHASE_BG: Record<PhaseMeta["tone"], string> = {
  rouge: "border-l-rouge bg-rouge/[0.04]",
  plum: "border-l-plum bg-plum/[0.04]",
  gold: "border-l-gold bg-gold/[0.05]",
  jade: "border-l-jade bg-jade/[0.04]",
  ink: "border-l-line bg-paper-deep/30",
};

/** 各 phase 對應的標題文字色 */
export const PHASE_DOT: Record<PhaseMeta["tone"], string> = {
  rouge: "text-rouge",
  plum: "text-plum",
  gold: "text-gold-deep",
  jade: "text-jade",
  ink: "text-ink-soft",
};

/** Phase key → 短標籤 (用於 summary band) */
export function shortPhase(k: string): string {
  switch (k) {
    case "overdue":
      return "逾期";
    case "imminent":
      return "這週";
    case "near":
      return "近期";
    case "mid":
      return "中期";
    case "far":
      return "遠期";
  }
  return k;
}
