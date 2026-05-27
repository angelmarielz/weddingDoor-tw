/**
 * Mood / 黑色喜劇日記 helpers — pure, used by notes UI.
 */

import type { Note } from "@prisma/client";

export type MoodKey = "rant" | "joy" | "anxious" | "ponder" | "plan";

export interface MoodMeta {
  key: MoodKey;
  emoji: string;
  label: string;
  shortLabel: string;
  /** Soft accent tone matching the rest of the design system. */
  tone: "rouge" | "plum" | "gold" | "jade" | "ink";
}

export const MOODS: MoodMeta[] = [
  { key: "plan",    emoji: "📝", label: "一般筆記",    shortLabel: "筆記", tone: "ink" },
  { key: "joy",     emoji: "💗", label: "開心的事",    shortLabel: "開心", tone: "rouge" },
  { key: "anxious", emoji: "😵‍💫", label: "焦慮 / 擔心", shortLabel: "焦慮", tone: "gold" },
  { key: "ponder",  emoji: "🤔", label: "想了一下",    shortLabel: "想想", tone: "plum" },
  { key: "rant",    emoji: "🌶️", label: "吐槽日記",    shortLabel: "吐槽", tone: "rouge" },
];

export const MOOD_BY_KEY: Record<MoodKey, MoodMeta> = Object.fromEntries(
  MOODS.map((m) => [m.key, m]),
) as Record<MoodKey, MoodMeta>;

export const RANT_CATEGORIES: { key: string; emoji: string; label: string }[] = [
  { key: "elders",  emoji: "👴", label: "吐槽長輩" },
  { key: "vendor",  emoji: "🏪", label: "吐槽廠商" },
  { key: "self",    emoji: "🙃", label: "吐槽自己" },
  { key: "partner", emoji: "🐧", label: "吐槽另一半" },
  { key: "other",   emoji: "🌿", label: "吐槽其他" },
];

export function moodOf(note: Pick<Note, "mood">): MoodMeta | null {
  if (!note.mood) return null;
  return MOOD_BY_KEY[note.mood as MoodKey] ?? null;
}

const DAY_MS = 24 * 60 * 60 * 1000;

/** Days since the note was created, for the「一年後超好笑」 retrospective. */
export function daysSinceCreated(note: Pick<Note, "createdAt">, now: Date = new Date()): number {
  const created = new Date(note.createdAt).setHours(0, 0, 0, 0);
  const n = new Date(now).setHours(0, 0, 0, 0);
  return Math.max(0, Math.floor((n - created) / DAY_MS));
}

/** Retrospective phrases for old rants. */
export function rantRetrospective(days: number): string | null {
  if (days < 30) return null;
  if (days < 90) return `${days} 天前的吐槽 — 現在看怎麼樣？`;
  if (days < 180) return `${Math.round(days / 30)} 個月前覺得世界末日，現在呢？`;
  if (days < 365) return `半年多以前的吐槽，當時的你會原諒現在的他們嗎？`;
  if (days < 730) return `一年多前的事了 — 應該已經變成超好笑的故事了吧 😏`;
  return `好幾年前的吐槽。現在你連在氣什麼可能都想不起來了。`;
}

/** Whether to render the rant as collapsed by default (after 365 days). */
export function shouldCollapseRant(note: Pick<Note, "mood" | "createdAt">): boolean {
  if (note.mood !== "rant") return false;
  return daysSinceCreated(note) >= 365;
}
