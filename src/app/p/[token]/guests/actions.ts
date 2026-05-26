"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { findProjectByEditToken } from "@/lib/project";
import { notifyProject } from "@/lib/realtime";
import {
  createFamily,
  createGuest,
  deleteFamily,
  deleteGuest,
  updateGuest,
  type GuestInput,
} from "@/lib/guests";
import type { Dietary, PartnerSide, Rsvp } from "@prisma/client";

async function requireEditAccess(token: string) {
  const project = await findProjectByEditToken(token);
  if (!project) redirect("/");
  return project;
}

function parseSide(v: FormDataEntryValue | null): PartnerSide {
  const s = String(v ?? "NEUTRAL");
  if (s === "BRIDE" || s === "GROOM" || s === "NEUTRAL") return s;
  return "NEUTRAL";
}
function parseDietary(v: FormDataEntryValue | null): Dietary {
  const s = String(v ?? "STANDARD") as Dietary;
  return s;
}
function parseRsvp(v: FormDataEntryValue | null): Rsvp {
  const s = String(v ?? "PENDING") as Rsvp;
  return s;
}
function parseInt0(v: FormDataEntryValue | null): number {
  const n = Number(v);
  return Number.isFinite(n) ? Math.max(0, Math.trunc(n)) : 0;
}
function parseIntOrNull(v: FormDataEntryValue | null): number | null {
  if (v == null || v === "") return null;
  const n = Number(v);
  return Number.isFinite(n) ? Math.trunc(n) : null;
}
function parseBool(v: FormDataEntryValue | null): boolean {
  return v === "on" || v === "true" || v === "1";
}

export async function addGuestAction(token: string, formData: FormData) {
  const project = await requireEditAccess(token);
  const name = String(formData.get("name") ?? "").trim();
  if (!name) return;

  const input: GuestInput = {
    name,
    nameEn: String(formData.get("nameEn") ?? ""),
    side: parseSide(formData.get("side")),
    familyId: (String(formData.get("familyId") ?? "") || null) as string | null,
    relation: String(formData.get("relation") ?? ""),
    phone: String(formData.get("phone") ?? ""),
    email: String(formData.get("email") ?? ""),
    dietary: parseDietary(formData.get("dietary")),
    plusOne: parseBool(formData.get("plusOne")),
    plusOneName: String(formData.get("plusOneName") ?? ""),
    withChildren: parseBool(formData.get("withChildren")),
    childCount: parseInt0(formData.get("childCount")),
    rsvpEngagement: parseRsvp(formData.get("rsvpEngagement")),
    rsvpWedding: parseRsvp(formData.get("rsvpWedding")),
    rsvpTea: parseRsvp(formData.get("rsvpTea")),
    giftExpected: parseIntOrNull(formData.get("giftExpected")),
    giftReceived: parseIntOrNull(formData.get("giftReceived")),
    notes: String(formData.get("notes") ?? ""),
    preferredTable: String(formData.get("preferredTable") ?? ""),
    allergies: String(formData.get("allergies") ?? ""),
  };
  await createGuest(project.id, input);
  revalidatePath(`/p/${token}/guests`);
  notifyProject(project.id, "guests");
}

export async function updateGuestAction(
  token: string,
  guestId: string,
  formData: FormData,
) {
  const project = await requireEditAccess(token);
  const patch: Partial<GuestInput> = {};
  if (formData.has("name")) patch.name = String(formData.get("name"));
  if (formData.has("side")) patch.side = parseSide(formData.get("side"));
  if (formData.has("familyId"))
    patch.familyId = String(formData.get("familyId") ?? "") || null;
  if (formData.has("dietary"))
    patch.dietary = parseDietary(formData.get("dietary"));
  if (formData.has("rsvpEngagement"))
    patch.rsvpEngagement = parseRsvp(formData.get("rsvpEngagement"));
  if (formData.has("rsvpWedding"))
    patch.rsvpWedding = parseRsvp(formData.get("rsvpWedding"));
  if (formData.has("rsvpTea"))
    patch.rsvpTea = parseRsvp(formData.get("rsvpTea"));
  if (formData.has("preferredTable"))
    patch.preferredTable = String(formData.get("preferredTable"));
  if (formData.has("giftExpected"))
    patch.giftExpected = parseIntOrNull(formData.get("giftExpected"));
  if (formData.has("giftReceived"))
    patch.giftReceived = parseIntOrNull(formData.get("giftReceived"));
  if (formData.has("notes")) patch.notes = String(formData.get("notes"));
  if (formData.has("phone")) patch.phone = String(formData.get("phone"));
  if (formData.has("email")) patch.email = String(formData.get("email"));
  await updateGuest(project.id, guestId, patch);
  revalidatePath(`/p/${token}/guests`);
  notifyProject(project.id, "guests");
}

export async function deleteGuestAction(token: string, guestId: string) {
  const project = await requireEditAccess(token);
  await deleteGuest(project.id, guestId);
  revalidatePath(`/p/${token}/guests`);
  notifyProject(project.id, "guests");
}

export async function addFamilyAction(token: string, formData: FormData) {
  const project = await requireEditAccess(token);
  const name = String(formData.get("name") ?? "").trim();
  if (!name) return;
  const side = parseSide(formData.get("side"));
  await createFamily(project.id, name, side);
  revalidatePath(`/p/${token}/guests`);
  notifyProject(project.id, "guests");
}

export async function deleteFamilyAction(token: string, familyId: string) {
  const project = await requireEditAccess(token);
  await deleteFamily(project.id, familyId);
  revalidatePath(`/p/${token}/guests`);
  notifyProject(project.id, "guests");
}
