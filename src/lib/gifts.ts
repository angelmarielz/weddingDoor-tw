import { prisma } from "@/lib/db";
import type { EventType, GiftDirection } from "@prisma/client";

export interface GiftInput {
  direction: GiftDirection;
  guestId?: string | null;
  recipientName?: string;
  recipientRole?: string;
  eventType?: EventType | null;
  amount: number;
  currency?: string;
  note?: string;
  receivedAt?: Date | null;
}

export async function listGifts(projectId: string, direction?: GiftDirection) {
  return prisma.gift.findMany({
    where: { projectId, ...(direction && { direction }) },
    orderBy: { receivedAt: "desc" },
    include: { guest: { select: { id: true, name: true, side: true } } },
  });
}

export async function createGift(projectId: string, input: GiftInput) {
  return prisma.gift.create({
    data: {
      projectId,
      direction: input.direction,
      guestId: input.guestId || null,
      recipientName: input.recipientName?.trim() || null,
      recipientRole: input.recipientRole?.trim() || null,
      eventType: input.eventType ?? null,
      amount: Math.max(0, Math.trunc(input.amount)),
      currency: input.currency ?? "TWD",
      note: input.note?.trim() || null,
      receivedAt: input.receivedAt ?? new Date(),
    },
  });
}

export async function updateGift(
  projectId: string,
  giftId: string,
  patch: Partial<GiftInput>,
) {
  const data: Record<string, unknown> = {};
  if (patch.guestId !== undefined) data.guestId = patch.guestId || null;
  if (patch.recipientName !== undefined)
    data.recipientName = patch.recipientName?.trim() || null;
  if (patch.recipientRole !== undefined)
    data.recipientRole = patch.recipientRole?.trim() || null;
  if (patch.eventType !== undefined) data.eventType = patch.eventType ?? null;
  if (patch.amount !== undefined)
    data.amount = Math.max(0, Math.trunc(patch.amount));
  if (patch.note !== undefined) data.note = patch.note?.trim() || null;
  if (patch.receivedAt !== undefined) data.receivedAt = patch.receivedAt;
  return prisma.gift.update({
    where: { id: giftId, projectId },
    data,
  });
}

export async function deleteGift(projectId: string, giftId: string) {
  return prisma.gift.delete({ where: { id: giftId, projectId } });
}

export interface GiftSummary {
  inTotal: number;
  inCount: number;
  outTotal: number;
  outCount: number;
  byEvent: Partial<Record<EventType, number>>;
  averageIn: number;
  largestIn: number;
}

export async function summarizeGifts(projectId: string): Promise<GiftSummary> {
  const gifts = await prisma.gift.findMany({
    where: { projectId },
    select: { direction: true, amount: true, eventType: true },
  });
  const summary: GiftSummary = {
    inTotal: 0,
    inCount: 0,
    outTotal: 0,
    outCount: 0,
    byEvent: {},
    averageIn: 0,
    largestIn: 0,
  };
  for (const g of gifts) {
    if (g.direction === "IN") {
      summary.inTotal += g.amount;
      summary.inCount++;
      summary.largestIn = Math.max(summary.largestIn, g.amount);
    } else {
      summary.outTotal += g.amount;
      summary.outCount++;
    }
    if (g.eventType) {
      summary.byEvent[g.eventType] = (summary.byEvent[g.eventType] ?? 0) + g.amount;
    }
  }
  summary.averageIn =
    summary.inCount > 0 ? Math.round(summary.inTotal / summary.inCount) : 0;
  return summary;
}

/**
 * 紅包金額是否屬於台灣婚禮常見的吉利數字。
 * 規則：避開以 4 開頭的數字（諧音「死」）、避開奇數結尾（除了 0/3/6/8/9）。
 * 這是提醒用的，不會阻擋使用者輸入。
 */
export function checkLuckyAmount(amount: number): {
  lucky: boolean;
  reason?: string;
} {
  if (amount <= 0) return { lucky: true };
  const s = String(amount);
  if (s.startsWith("4")) {
    return { lucky: false, reason: "「4」開頭通常會避開" };
  }
  const last = s[s.length - 1];
  if (last === "4") {
    return { lucky: false, reason: "尾數「4」通常會避開" };
  }
  if (last === "1" || last === "5" || last === "7") {
    return { lucky: false, reason: "尾數單數通常會避開（除 3、9）" };
  }
  return { lucky: true };
}
