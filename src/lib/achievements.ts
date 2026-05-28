/**
 * Achievement detection — looks at the checklist state and returns any
 * NEWLY UNLOCKED achievement keys for a given before/after diff.
 *
 * Used inside toggleChecklistAction so we can show a tiny toast +
 * auto-mint a MilestoneCard. Pure function — DB writes happen in callers.
 */

import type { ChecklistItem } from "@prisma/client";

export type AchievementKey =
  | "first_done"
  | "ten_done"
  | "fifty_done"
  | "category_complete"
  | "all_done";

export interface Achievement {
  key: AchievementKey;
  emoji: string;
  title: string;
  subtitle: string;
  tone: "rouge" | "plum" | "gold" | "jade";
  /** Optional category name when applicable */
  categoryName?: string;
}

/** Snapshot of checklist state needed for detection. */
export interface ChecklistSnapshot {
  /** total items */
  total: number;
  /** how many items are done */
  done: number;
  /** items grouped by category */
  byCategory: Map<string, { total: number; done: number }>;
}

export function buildSnapshot(items: Pick<ChecklistItem, "done" | "category">[]): ChecklistSnapshot {
  const byCategory = new Map<string, { total: number; done: number }>();
  let total = 0;
  let done = 0;
  for (const it of items) {
    total++;
    if (it.done) done++;
    const cat = it.category ?? "其他";
    const prev = byCategory.get(cat) ?? { total: 0, done: 0 };
    prev.total++;
    if (it.done) prev.done++;
    byCategory.set(cat, prev);
  }
  return { total, done, byCategory };
}

/**
 * Apply a single toggle to an existing snapshot — pure local update so we
 * don't have to re-query the entire checklist twice per click. The category
 * is the *previous* category of the toggled item (the toggle itself never
 * changes the category, only `done`).
 */
export function applyToggle(
  before: ChecklistSnapshot,
  category: string | null,
  toggledTo: boolean,
): ChecklistSnapshot {
  const cat = category ?? "其他";
  const delta = toggledTo ? 1 : -1;
  const byCategory = new Map(before.byCategory);
  const prev = byCategory.get(cat) ?? { total: 0, done: 0 };
  byCategory.set(cat, { total: prev.total, done: prev.done + delta });
  return {
    total: before.total,
    done: before.done + delta,
    byCategory,
  };
}

/**
 * Detect which achievements just transitioned from "not achieved" to "achieved".
 * @param toggledCategory the category of the item that was just toggled (so we
 *                       can check category_complete)
 * @param toggledTo       what the item is now set to (`true` = just completed)
 */
export function detectNewlyUnlocked(
  before: ChecklistSnapshot,
  after: ChecklistSnapshot,
  toggledCategory: string | null,
  toggledTo: boolean,
): Achievement[] {
  if (!toggledTo) return []; // un-checking never unlocks anything
  const out: Achievement[] = [];

  if (before.done < 1 && after.done >= 1) {
    out.push({
      key: "first_done",
      emoji: "🎉",
      title: "第一件事 — 完成！",
      subtitle: "再多勾幾項都不嫌多",
      tone: "rouge",
    });
  }
  if (before.done < 10 && after.done >= 10) {
    out.push({
      key: "ten_done",
      emoji: "🔟",
      title: "已完成 10 件事",
      subtitle: "你們真的有在進度上",
      tone: "gold",
    });
  }
  if (before.done < 50 && after.done >= 50) {
    out.push({
      key: "fifty_done",
      emoji: "🏆",
      title: "已完成 50 件事",
      subtitle: "神隊友認證 ✦",
      tone: "plum",
    });
  }

  if (toggledCategory) {
    const cat = toggledCategory ?? "其他";
    const b = before.byCategory.get(cat);
    const a = after.byCategory.get(cat);
    if (b && a && b.done < b.total && a.done === a.total && a.total >= 2) {
      out.push({
        key: "category_complete",
        emoji: "💯",
        title: `「${cat}」全部搞定`,
        subtitle: `${a.total} 件事一個都沒漏`,
        tone: "jade",
        categoryName: cat,
      });
    }
  }

  if (before.total > 0 && before.done < before.total && after.done === after.total) {
    out.push({
      key: "all_done",
      emoji: "👑",
      title: "全部清單通關！",
      subtitle: "今晚要不要慶祝一下？",
      tone: "rouge",
    });
  }

  return out;
}

/** Translate an Achievement into the shape needed to upsert a MilestoneCard row. */
export function achievementToCardData(ach: Achievement) {
  const sourceKey =
    ach.key === "category_complete"
      ? `achievement:category:${ach.categoryName ?? "_"}`
      : `achievement:${ach.key}`;
  return {
    sourceKey,
    kind: "achievement" as const,
    emoji: ach.emoji,
    title: ach.title,
    subtitle: ach.subtitle,
    tone: ach.tone,
  };
}
