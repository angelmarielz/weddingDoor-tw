"use server";

import { revalidatePath } from "next/cache";
import { findGuestByRsvpToken, submitRsvp } from "@/lib/rsvp";
import type { Dietary, Rsvp } from "@prisma/client";

function parseRsvp(v: FormDataEntryValue | null): Rsvp {
  const s = String(v ?? "PENDING") as Rsvp;
  if (
    s === "YES" ||
    s === "NO" ||
    s === "MAYBE" ||
    s === "PENDING" ||
    s === "NOT_INVITED"
  )
    return s;
  return "PENDING";
}
function parseDietary(v: FormDataEntryValue | null): Dietary {
  const s = String(v ?? "STANDARD") as Dietary;
  return s;
}
function parseBool(v: FormDataEntryValue | null) {
  return v === "on" || v === "true" || v === "1";
}
function parseInt0(v: FormDataEntryValue | null) {
  const n = Number(v);
  return Number.isFinite(n) ? Math.max(0, Math.trunc(n)) : 0;
}

export async function submitRsvpAction(rsvpToken: string, fd: FormData) {
  const guest = await findGuestByRsvpToken(rsvpToken);
  if (!guest) return { ok: false as const, error: "not_found" };

  await submitRsvp(guest.id, {
    attendEngagement: fd.has("attendEngagement")
      ? parseRsvp(fd.get("attendEngagement"))
      : undefined,
    attendWedding: fd.has("attendWedding")
      ? parseRsvp(fd.get("attendWedding"))
      : undefined,
    plusOne: parseBool(fd.get("plusOne")),
    plusOneName: String(fd.get("plusOneName") ?? ""),
    withChildren: parseBool(fd.get("withChildren")),
    childCount: parseInt0(fd.get("childCount")),
    dietary: parseDietary(fd.get("dietary")),
    allergies: String(fd.get("allergies") ?? ""),
    notes: String(fd.get("notes") ?? ""),
  });

  revalidatePath(`/r/${rsvpToken}`);
  return { ok: true as const };
}
