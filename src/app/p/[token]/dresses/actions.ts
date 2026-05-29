"use server";

import { revalidatePath } from "next/cache";
import { requireProjectByEditToken as req } from "@/lib/project";
import { prisma } from "@/lib/db";
import type { DressOccasion, DressStatus, Prisma } from "@prisma/client";

const VALID_OCCASIONS: DressOccasion[] = [
  "ENGAGEMENT",
  "TEA_CEREMONY",
  "CEREMONY_MAIN",
  "RECEPTION_SECOND",
  "RECEPTION_THIRD",
  "SEND_OFF",
  "RETURN_VISIT",
  "OTHER",
];

const VALID_STATUSES: DressStatus[] = [
  "WISHLIST",
  "TRIED_ON",
  "BOOKED",
  "PAID",
  "PICKED_UP",
  "RETURNED",
];

function parseOccasion(v: FormDataEntryValue | null): DressOccasion {
  const s = String(v ?? "CEREMONY_MAIN") as DressOccasion;
  return VALID_OCCASIONS.includes(s) ? s : "CEREMONY_MAIN";
}
function parseStatus(v: FormDataEntryValue | null): DressStatus {
  const s = String(v ?? "WISHLIST") as DressStatus;
  return VALID_STATUSES.includes(s) ? s : "WISHLIST";
}
function parseBool(v: FormDataEntryValue | null) {
  return v === "on" || v === "true" || v === "1";
}
function parseNum(v: FormDataEntryValue | null): number | null {
  const s = String(v ?? "").trim();
  if (!s) return null;
  const n = Number(s.replace(/,/g, ""));
  return Number.isFinite(n) && n >= 0 ? Math.round(n) : null;
}
function parseDate(v: FormDataEntryValue | null): Date | null {
  const s = String(v ?? "").trim();
  if (!s) return null;
  const d = new Date(s);
  return Number.isFinite(d.getTime()) ? d : null;
}
function s(v: FormDataEntryValue | null, max = 200) {
  return String(v ?? "").trim().slice(0, max) || null;
}

export async function addDressAction(token: string, fd: FormData) {
  const p = await req(token);
  const occasion = parseOccasion(fd.get("occasion"));

  // Auto-assign sortOrder: append to end of this occasion's list
  const lastInOccasion = await prisma.dressOutfit.findFirst({
    where: { projectId: p.id, occasion },
    orderBy: { sortOrder: "desc" },
    select: { sortOrder: true },
  });
  const sortOrder = (lastInOccasion?.sortOrder ?? -1) + 1;

  const data: Prisma.DressOutfitUncheckedCreateInput = {
    projectId: p.id,
    occasion,
    label: s(fd.get("label"), 100),
    styleKey: s(fd.get("styleKey"), 40),
    color: s(fd.get("color"), 40),
    silhouette: s(fd.get("silhouette"), 60),
    fabric: s(fd.get("fabric"), 60),
    vendor: s(fd.get("vendor"), 120),
    isRental: parseBool(fd.get("isRental")) || fd.get("isRental") === null,
    priceTwd: parseNum(fd.get("priceTwd")),
    pickupDate: parseDate(fd.get("pickupDate")),
    returnDate: parseDate(fd.get("returnDate")),
    status: parseStatus(fd.get("status")),
    photoUrl: s(fd.get("photoUrl"), 500),
    notes: s(fd.get("notes"), 500),
    sortOrder,
  };

  await prisma.dressOutfit.create({ data });
  revalidatePath(`/p/${token}/dresses`);
  revalidatePath(`/p/${token}`);
}

export async function updateDressAction(
  token: string,
  outfitId: string,
  fd: FormData,
) {
  const p = await req(token);
  const existing = await prisma.dressOutfit.findFirst({
    where: { id: outfitId, projectId: p.id },
    select: { id: true },
  });
  if (!existing) return;

  await prisma.dressOutfit.update({
    where: { id: outfitId },
    data: {
      occasion: parseOccasion(fd.get("occasion")),
      label: s(fd.get("label"), 100),
      styleKey: s(fd.get("styleKey"), 40),
      color: s(fd.get("color"), 40),
      silhouette: s(fd.get("silhouette"), 60),
      fabric: s(fd.get("fabric"), 60),
      vendor: s(fd.get("vendor"), 120),
      isRental: parseBool(fd.get("isRental")),
      priceTwd: parseNum(fd.get("priceTwd")),
      pickupDate: parseDate(fd.get("pickupDate")),
      returnDate: parseDate(fd.get("returnDate")),
      status: parseStatus(fd.get("status")),
      photoUrl: s(fd.get("photoUrl"), 500),
      notes: s(fd.get("notes"), 500),
    },
  });
  revalidatePath(`/p/${token}/dresses`);
  revalidatePath(`/p/${token}`);
}

export async function deleteDressAction(token: string, outfitId: string) {
  const p = await req(token);
  await prisma.dressOutfit.deleteMany({
    where: { id: outfitId, projectId: p.id },
  });
  revalidatePath(`/p/${token}/dresses`);
  revalidatePath(`/p/${token}`);
}

/** Quick status bump from list view */
export async function setDressStatusAction(
  token: string,
  outfitId: string,
  status: DressStatus,
) {
  const p = await req(token);
  if (!VALID_STATUSES.includes(status)) return;
  await prisma.dressOutfit.updateMany({
    where: { id: outfitId, projectId: p.id },
    data: { status },
  });
  revalidatePath(`/p/${token}/dresses`);
}
