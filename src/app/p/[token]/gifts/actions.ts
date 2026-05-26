"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { findProjectByEditToken } from "@/lib/project";
import {
  createGift,
  deleteGift,
  updateGift,
} from "@/lib/gifts";
import type { EventType, GiftDirection } from "@prisma/client";

async function req(token: string) {
  const p = await findProjectByEditToken(token);
  if (!p) redirect("/");
  return p;
}

function parseEventType(v: FormDataEntryValue | null): EventType | null {
  const s = String(v ?? "").trim();
  if (!s) return null;
  return s as EventType;
}
function parseDirection(v: FormDataEntryValue | null): GiftDirection {
  return String(v ?? "IN") === "OUT" ? "OUT" : "IN";
}
function parseAmount(v: FormDataEntryValue | null): number {
  const n = Number(v);
  return Number.isFinite(n) ? Math.max(0, Math.trunc(n)) : 0;
}
function parseDate(v: FormDataEntryValue | null): Date | null {
  const s = String(v ?? "").trim();
  if (!s) return null;
  const d = new Date(s);
  return Number.isFinite(d.getTime()) ? d : null;
}

export async function addGiftAction(token: string, fd: FormData) {
  const p = await req(token);
  await createGift(p.id, {
    direction: parseDirection(fd.get("direction")),
    guestId: String(fd.get("guestId") ?? "") || null,
    recipientName: String(fd.get("recipientName") ?? ""),
    recipientRole: String(fd.get("recipientRole") ?? ""),
    eventType: parseEventType(fd.get("eventType")),
    amount: parseAmount(fd.get("amount")),
    note: String(fd.get("note") ?? ""),
    receivedAt: parseDate(fd.get("receivedAt")) ?? new Date(),
  });
  revalidatePath(`/p/${token}/gifts`);
}

export async function updateGiftAction(
  token: string,
  giftId: string,
  fd: FormData,
) {
  const p = await req(token);
  const patch: Parameters<typeof updateGift>[2] = {};
  if (fd.has("amount")) patch.amount = parseAmount(fd.get("amount"));
  if (fd.has("note")) patch.note = String(fd.get("note"));
  if (fd.has("guestId")) patch.guestId = String(fd.get("guestId")) || null;
  await updateGift(p.id, giftId, patch);
  revalidatePath(`/p/${token}/gifts`);
}

export async function deleteGiftAction(token: string, giftId: string) {
  const p = await req(token);
  await deleteGift(p.id, giftId);
  revalidatePath(`/p/${token}/gifts`);
}
