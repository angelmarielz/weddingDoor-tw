"use server";

import { revalidatePath, revalidateTag } from "next/cache";
import { requireProjectByEditToken as req } from "@/lib/project";
import { prisma } from "@/lib/db";
import { websiteCacheTag } from "@/lib/website";
import type { EventType } from "@prisma/client";

function rev(token: string, slug: string) {
  revalidatePath(`/p/${token}/website`);
  revalidatePath(`/w/${slug}`);
  // Match `actions.ts` — purge the cached public-website snapshot so
  // visitors see updated venue / date info without waiting for the 5 min
  // ISR window.
  revalidateTag(websiteCacheTag(slug), "max");
}

function parseDate(v: FormDataEntryValue | null): Date | null {
  const s = String(v ?? "").trim();
  if (!s) return null;
  const d = new Date(s);
  return Number.isFinite(d.getTime()) ? d : null;
}

/**
 * Update a single wedding event (date / time / venue / dress code / notes).
 * Used by the "婚禮資訊" page editor.
 */
export async function updateWeddingEventAction(
  token: string,
  eventId: string,
  fd: FormData,
) {
  const project = await req(token);
  const existing = await prisma.weddingEvent.findFirst({
    where: { id: eventId, projectId: project.id },
    select: { id: true },
  });
  if (!existing) return;

  await prisma.weddingEvent.update({
    where: { id: eventId },
    data: {
      title: String(fd.get("title") ?? "").trim() || null,
      date: parseDate(fd.get("date")),
      startTime: String(fd.get("startTime") ?? "").trim() || null,
      endTime: String(fd.get("endTime") ?? "").trim() || null,
      venueName: String(fd.get("venueName") ?? "").trim() || null,
      venueAddress: String(fd.get("venueAddress") ?? "").trim() || null,
      venueMapUrl: String(fd.get("venueMapUrl") ?? "").trim() || null,
      dressCode: String(fd.get("dressCode") ?? "").trim() || null,
      notes: String(fd.get("notes") ?? "").trim() || null,
    },
  });
  rev(token, project.slug);
}

export async function addWeddingEventAction(token: string, fd: FormData) {
  const project = await req(token);
  const type = String(fd.get("type") ?? "OTHER") as EventType;
  await prisma.weddingEvent.create({
    data: {
      projectId: project.id,
      type,
      title: String(fd.get("title") ?? "").trim() || null,
    },
  });
  rev(token, project.slug);
}

export async function deleteWeddingEventAction(token: string, eventId: string) {
  const project = await req(token);
  await prisma.weddingEvent.deleteMany({
    where: { id: eventId, projectId: project.id },
  });
  rev(token, project.slug);
}
