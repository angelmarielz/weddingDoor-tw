/**
 * Time-bucketing checklist items into 籌備階段 (遠期 / 中期 / 近期 / 這週 / 逾期 / 未排程 / 已完成).
 *
 * Same pure module is used by:
 *  - /checklist  (groups list by phase, shows "建議 X 月 X 日前完成")
 *  - /flow       (tasks coloured + sub-labelled by phase so the flow chart 前後呼應)
 *
 * Bucketing logic:
 *  1. Done items always go to `done`.
 *  2. If item has its own `dueDate`, use it.
 *  3. Else fall back to a category-based default lead time before weddingDate
 *     (台灣婚禮通用知識 — see CATEGORY_LEAD_DAYS).
 *  4. If no weddingDate is set at all, items go to `unscheduled`.
 *  5. Compute `daysUntil = targetDate − now`, drop into a phase bucket.
 */

import type { ChecklistItem } from "@prisma/client";

export type PhaseKey =
  | "overdue"
  | "imminent"   // 0–7 days
  | "near"       // 8–29 days
  | "mid"        // 30–89 days
  | "far"        // 90+ days
  | "unscheduled"
  | "done";

export type PhaseMeta = {
  key: PhaseKey;
  /** 標題（中文） */
  label: string;
  /** 副標 — describing window in human terms. */
  sub: string;
  /** Accent colour used in checklist groups + flow node tone. */
  tone: "rouge" | "plum" | "gold" | "jade" | "ink";
  /** Emoji-ish icon for the section header. */
  icon: string;
  /** Minimum days from now (inclusive); null = unbounded. */
  minDays: number | null;
  /** Maximum days from now (exclusive); null = unbounded. */
  maxDays: number | null;
};

/** Phases in the order we want to display (most-urgent first). */
export const PHASES: PhaseMeta[] = [
  {
    key: "overdue",
    label: "逾期 · 趕快補上",
    sub: "建議完成日已過，先確認還需不需要做",
    tone: "rouge",
    icon: "⚠️",
    minDays: null,
    maxDays: 0,
  },
  {
    key: "imminent",
    label: "這週 · 最後衝刺",
    sub: "婚期 7 天內，重點放這裡",
    tone: "rouge",
    icon: "🔥",
    minDays: 0,
    maxDays: 8,
  },
  {
    key: "near",
    label: "近期 · 兩到四週",
    sub: "1 個月內要搞定的事",
    tone: "gold",
    icon: "✨",
    minDays: 8,
    maxDays: 30,
  },
  {
    key: "mid",
    label: "中期 · 一到三個月",
    sub: "提前盯緊、不要拖到最後",
    tone: "plum",
    icon: "🌿",
    minDays: 30,
    maxDays: 90,
  },
  {
    key: "far",
    label: "遠期 · 三個月以上",
    sub: "現在可以慢慢來、確認方向",
    tone: "jade",
    icon: "🌱",
    minDays: 90,
    maxDays: null,
  },
  {
    key: "unscheduled",
    label: "未排程",
    sub: "尚未排入時間軸（補上截止日後會自動分類）",
    tone: "ink",
    icon: "📝",
    minDays: null,
    maxDays: null,
  },
  {
    key: "done",
    label: "已完成",
    sub: "辛苦了，繼續往前推",
    tone: "jade",
    icon: "✅",
    minDays: null,
    maxDays: null,
  },
];

export const PHASE_BY_KEY: Record<PhaseKey, PhaseMeta> = Object.fromEntries(
  PHASES.map((p) => [p.key, p]),
) as Record<PhaseKey, PhaseMeta>;

/**
 * Category → 推薦多少天前完成（before weddingDate）.
 * Numbers based on common 台灣婚禮 timing advice.
 */
const CATEGORY_LEAD_DAYS: { match: (cat: string) => boolean; days: number }[] = [
  // 6 months — heaviest commitments
  { match: (c) => c.includes("場地") || c.includes("婚宴") || c.includes("飯店"), days: 180 },
  // 4–5 months
  { match: (c) => c.includes("婚紗") || c.includes("攝影") || c.includes("婚錄"), days: 135 },
  { match: (c) => c.includes("廠商") || c.includes("造型") || c.includes("新秘"), days: 120 },
  // 2–3 months
  { match: (c) => c.includes("禮俗") || c.includes("聘金") || c.includes("提親"), days: 90 },
  { match: (c) => c.includes("喜帖") || c.includes("邀請"), days: 60 },
  { match: (c) => c.includes("蜜月") || c.includes("旅行"), days: 60 },
  // 1 month
  { match: (c) => c.includes("賓客") || c.includes("名單") || c.includes("桌位") || c.includes("座位"), days: 30 },
  // 2 weeks
  { match: (c) => c.includes("禮金") || c.includes("紅包") || c.includes("小物") || c.includes("回禮"), days: 14 },
  // 1 week
  { match: (c) => c.includes("彩排") || c.includes("試菜") || c.includes("確認"), days: 7 },
];

const DEFAULT_LEAD_DAYS = 42; // ~6 weeks fallback

/** Default lead-time (days before weddingDate) for an item whose category we recognise. */
export function inferLeadDays(category: string | null | undefined): number {
  if (!category) return DEFAULT_LEAD_DAYS;
  const cat = String(category);
  for (const r of CATEGORY_LEAD_DAYS) {
    if (r.match(cat)) return r.days;
  }
  return DEFAULT_LEAD_DAYS;
}

/** Compute the effective target date for an item. Returns null if no anchor exists. */
export function inferTargetDate(
  item: Pick<ChecklistItem, "dueDate" | "category">,
  weddingDate: Date | null,
): Date | null {
  if (item.dueDate) return item.dueDate;
  if (!weddingDate) return null;
  const lead = inferLeadDays(item.category);
  return new Date(weddingDate.getTime() - lead * MS_PER_DAY);
}

const MS_PER_DAY = 24 * 60 * 60 * 1000;

export type Classified = {
  phase: PhaseKey;
  /** Computed (or original) target date. null = no anchor and no wedding date. */
  targetDate: Date | null;
  /** Whether target was the user's own dueDate (true) or category-default (false). */
  targetIsExplicit: boolean;
  /** Whole-day delta from `now` to target. null when targetDate is null. */
  daysUntil: number | null;
};

/** Classify a single item. */
export function classifyItem(
  item: Pick<ChecklistItem, "done" | "dueDate" | "category">,
  weddingDate: Date | null,
  now: Date = new Date(),
): Classified {
  if (item.done) {
    return {
      phase: "done",
      targetDate: item.dueDate ?? null,
      targetIsExplicit: Boolean(item.dueDate),
      daysUntil: null,
    };
  }
  const targetDate = inferTargetDate(item, weddingDate);
  const targetIsExplicit = Boolean(item.dueDate);
  if (!targetDate) {
    return { phase: "unscheduled", targetDate: null, targetIsExplicit, daysUntil: null };
  }
  // Floor both to start-of-day for stable bucketing.
  const tDay = startOfDay(targetDate).getTime();
  const nDay = startOfDay(now).getTime();
  const daysUntil = Math.round((tDay - nDay) / MS_PER_DAY);
  const phase = phaseForDays(daysUntil);
  return { phase, targetDate, targetIsExplicit, daysUntil };
}

function phaseForDays(daysUntil: number): PhaseKey {
  if (daysUntil < 0) return "overdue";
  if (daysUntil < 8) return "imminent";
  if (daysUntil < 30) return "near";
  if (daysUntil < 90) return "mid";
  return "far";
}

function startOfDay(d: Date): Date {
  const x = new Date(d);
  x.setHours(0, 0, 0, 0);
  return x;
}

/** Group a list of items by phase, preserving original list order inside each bucket. */
export function groupByPhase<
  T extends Pick<ChecklistItem, "done" | "dueDate" | "category">,
>(
  items: T[],
  weddingDate: Date | null,
  now: Date = new Date(),
): { phase: PhaseMeta; items: (T & { _phase: Classified })[] }[] {
  const buckets = new Map<PhaseKey, (T & { _phase: Classified })[]>();
  for (const it of items) {
    const c = classifyItem(it, weddingDate, now);
    const arr = buckets.get(c.phase) ?? [];
    arr.push({ ...it, _phase: c });
    buckets.set(c.phase, arr);
  }
  return PHASES.filter((p) => (buckets.get(p.key)?.length ?? 0) > 0).map((p) => ({
    phase: p,
    items: buckets.get(p.key)!,
  }));
}

/** Human-friendly Chinese label for daysUntil. */
export function describeDaysUntil(daysUntil: number | null): string {
  if (daysUntil === null) return "尚未排定";
  if (daysUntil < 0) {
    const d = Math.abs(daysUntil);
    if (d < 30) return `已逾期 ${d} 天`;
    return `已逾期 ${Math.round(d / 30)} 個月`;
  }
  if (daysUntil === 0) return "今天";
  if (daysUntil === 1) return "明天";
  if (daysUntil < 8) return `還有 ${daysUntil} 天`;
  if (daysUntil < 30) return `還有 ${daysUntil} 天（約 ${Math.round(daysUntil / 7)} 週）`;
  if (daysUntil < 365) return `還有約 ${Math.round(daysUntil / 30)} 個月`;
  return `還有約 ${Math.round(daysUntil / 365)} 年`;
}

/** Concise YYYY/MM/DD for target date display. */
export function formatTarget(d: Date | null): string {
  if (!d) return "—";
  return d.toLocaleDateString("zh-TW", { year: "numeric", month: "2-digit", day: "2-digit" });
}
