"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { findProjectByEditToken } from "@/lib/project";
import {
  createTimelineEvent,
  deleteTimelineEvent,
  insertTimelineAfter,
  updateTimelineEvent,
} from "@/lib/schedule";

async function req(token: string) {
  const p = await findProjectByEditToken(token);
  if (!p) redirect("/");
  return p;
}

function numOrNull(v: FormDataEntryValue | null) {
  if (v == null || v === "") return null;
  const n = Number(v);
  return Number.isFinite(n) ? Math.max(0, Math.trunc(n)) : null;
}

export async function addTimelineAction(
  token: string,
  scope: "LONG_TERM" | "DAY_OF",
  fd: FormData,
) {
  const p = await req(token);
  const title = String(fd.get("title") ?? "").trim();
  if (!title) return;
  await createTimelineEvent(p.id, scope, {
    time: String(fd.get("time") ?? ""),
    title,
    description: String(fd.get("description") ?? ""),
    location: String(fd.get("location") ?? ""),
    durationMin: numOrNull(fd.get("durationMin")),
  });
  revalidatePath(`/p/${token}/timeline`);
}

export async function updateTimelineAction(
  token: string,
  eventId: string,
  fd: FormData,
) {
  const p = await req(token);
  const patch: {
    time?: string;
    title?: string;
    description?: string;
    location?: string;
    durationMin?: number | null;
  } = {};
  if (fd.has("time")) patch.time = String(fd.get("time"));
  if (fd.has("title")) patch.title = String(fd.get("title"));
  if (fd.has("description")) patch.description = String(fd.get("description"));
  if (fd.has("location")) patch.location = String(fd.get("location"));
  if (fd.has("durationMin")) patch.durationMin = numOrNull(fd.get("durationMin"));
  await updateTimelineEvent(p.id, eventId, patch);
  revalidatePath(`/p/${token}/timeline`);
}

export async function deleteTimelineAction(token: string, eventId: string) {
  const p = await req(token);
  await deleteTimelineEvent(p.id, eventId);
  revalidatePath(`/p/${token}/timeline`);
}

export async function reorderTimelineAction(
  token: string,
  scope: "LONG_TERM" | "DAY_OF",
  orderedIds: string[],
) {
  const p = await req(token);
  await Promise.all(
    orderedIds.map((id, i) =>
      updateTimelineEvent(p.id, id, { sortOrder: (i + 1) * 10 }).catch(
        () => null,
      ),
    ),
  );
  revalidatePath(`/p/${token}/timeline`);
}

export async function insertTimelineAfterAction(
  token: string,
  scope: "LONG_TERM" | "DAY_OF",
  afterId: string | null,
  fd: FormData,
) {
  const p = await req(token);
  const title = String(fd.get("title") ?? "").trim();
  if (!title) return;
  await insertTimelineAfter(p.id, scope, afterId, {
    time: String(fd.get("time") ?? ""),
    title,
    description: String(fd.get("description") ?? ""),
    location: String(fd.get("location") ?? ""),
    durationMin: numOrNull(fd.get("durationMin")),
  });
  revalidatePath(`/p/${token}/timeline`);
}
