/**
 * MilestoneCard generation + visual helpers.
 *
 * Three sources fuel the album:
 *  - "event"        — WeddingEvent (auto-unlock when the event date is past)
 *  - "checklist"    — ChecklistItem.isMilestone done
 *  - "achievement"  — system-detected (see achievements.ts)
 *
 * Lookups are idempotent via the `(projectId, sourceKey)` unique index.
 */

import { prisma } from "@/lib/db";
import type { Prisma, WeddingEvent } from "@prisma/client";

export type CardTone = "rouge" | "plum" | "gold" | "jade";

interface CardInput {
  sourceKey: string;
  kind: "event" | "checklist" | "achievement";
  emoji: string;
  title: string;
  subtitle?: string | null;
  completedBy?: "partnerA" | "partnerB" | "both" | "system";
  tone?: CardTone;
  occurredAt?: Date | null;
}

/** Idempotent: returns the existing card if already unlocked, else creates. */
export async function unlockCard(projectId: string, c: CardInput) {
  return prisma.milestoneCard.upsert({
    where: { projectId_sourceKey: { projectId, sourceKey: c.sourceKey } },
    update: {}, // never overwrite — first unlock wins
    create: {
      projectId,
      sourceKey: c.sourceKey,
      kind: c.kind,
      emoji: c.emoji,
      title: c.title,
      subtitle: c.subtitle ?? null,
      completedBy: c.completedBy ?? "system",
      tone: c.tone ?? "rouge",
      occurredAt: c.occurredAt ?? null,
    },
  });
}

/** Map a WeddingEvent to a card definition. */
export function eventToCard(ev: WeddingEvent): CardInput | null {
  if (!ev.date) return null;
  const map: Record<string, { emoji: string; tone: CardTone; title: string }> = {
    PROPOSAL:    { emoji: "💍", tone: "plum",  title: "求婚" },
    ENGAGEMENT:  { emoji: "🏮", tone: "plum",  title: "訂婚日" },
    TEA:         { emoji: "🍵", tone: "gold",  title: "茶會" },
    REHEARSAL:   { emoji: "🎭", tone: "gold",  title: "彩排" },
    WEDDING:     { emoji: "💗", tone: "rouge", title: "結婚日" },
    RETURN:      { emoji: "🏡", tone: "jade",  title: "歸寧" },
    OTHER:       { emoji: "✨", tone: "rouge", title: "重要日子" },
  };
  const m = map[ev.type] ?? map.OTHER;
  const dateStr = new Date(ev.date).toLocaleDateString("zh-TW", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  });
  return {
    sourceKey: `event:${ev.type}`,
    kind: "event",
    emoji: m.emoji,
    title: ev.title || m.title,
    subtitle: dateStr,
    tone: m.tone,
    occurredAt: ev.date,
  };
}

/**
 * Scan the project's events and unlock cards for any whose date has passed.
 * Safe to call repeatedly — uses upsert.
 */
export async function syncEventCards(projectId: string) {
  const events = await prisma.weddingEvent.findMany({
    where: { projectId },
  });
  const today = new Date();
  today.setHours(23, 59, 59, 999);
  for (const ev of events) {
    if (!ev.date) continue;
    if (new Date(ev.date) > today) continue;
    const c = eventToCard(ev);
    if (!c) continue;
    await unlockCard(projectId, c);
  }
}

/** Build a card from a checklist item that's marked done + isMilestone. */
export function checklistItemToCard(
  item: {
    id: string;
    title: string;
    category: string | null;
    doneAt: Date | null;
    assignedTo: string | null;
  },
): CardInput {
  const completedBy: CardInput["completedBy"] =
    item.assignedTo === "partnerA" || item.assignedTo === "partnerB" || item.assignedTo === "both"
      ? item.assignedTo
      : "system";
  return {
    sourceKey: `checklist:${item.id}`,
    kind: "checklist",
    emoji: "✅",
    title: item.title,
    subtitle: item.category ?? "里程碑任務",
    completedBy,
    tone: categoryTone(item.category),
    occurredAt: item.doneAt,
  };
}

function categoryTone(cat: string | null | undefined): CardTone {
  if (!cat) return "rouge";
  if (cat.includes("場地") || cat.includes("婚宴")) return "rouge";
  if (cat.includes("婚紗") || cat.includes("攝影")) return "plum";
  if (cat.includes("預算") || cat.includes("禮金") || cat.includes("聘金")) return "gold";
  if (cat.includes("賓客") || cat.includes("家族")) return "jade";
  return "rouge";
}

export const orderBySourceUnlock: Prisma.MilestoneCardOrderByWithRelationInput[] = [
  { unlockedAt: "desc" },
];
