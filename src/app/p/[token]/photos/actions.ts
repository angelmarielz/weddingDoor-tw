"use server";

import { revalidatePath, revalidateTag } from "next/cache";
import { requireProjectByEditToken as req } from "@/lib/project";
import {
  createPhoto,
  createPhotosBatch,
  deletePhoto,
  updatePhoto,
} from "@/lib/photos";
import { websiteCacheTag } from "@/lib/website";
import type { EventType } from "@prisma/client";

function parseEventType(
  v: FormDataEntryValue | null,
): EventType | null {
  const s = String(v ?? "").trim();
  if (!s) return null;
  return s as EventType;
}
function parseBool(v: FormDataEntryValue | null) {
  return v === "on" || v === "true" || v === "1";
}

function revAll(token: string, slug: string) {
  revalidatePath(`/p/${token}/photos`);
  revalidatePath(`/p/${token}`);
  revalidatePath(`/w/${slug}`);
  // Photos render on /w/[slug] (album + gallery), so a cached snapshot
  // would otherwise stay stale up to 5 min after an add / delete / toggle.
  revalidateTag(websiteCacheTag(slug), "max");
}

export async function addPhotoAction(token: string, fd: FormData) {
  const p = await req(token);
  await createPhoto(p.id, {
    url: String(fd.get("url") ?? ""),
    caption: String(fd.get("caption") ?? ""),
    eventType: parseEventType(fd.get("eventType")),
    isPublic: parseBool(fd.get("isPublic")),
  });
  revAll(token, p.slug);
}

export async function addPhotosBatchAction(token: string, fd: FormData) {
  const p = await req(token);
  const text = String(fd.get("urls") ?? "");
  const urls = text
    .split(/\r?\n/)
    .map((s) => s.trim())
    .filter((s) => /^https?:\/\//.test(s));
  await createPhotosBatch(p.id, urls, {
    eventType: parseEventType(fd.get("eventType")),
    isPublic: parseBool(fd.get("isPublic")),
  });
  revAll(token, p.slug);
}

export async function updatePhotoAction(
  token: string,
  photoId: string,
  fd: FormData,
) {
  const p = await req(token);
  await updatePhoto(p.id, photoId, {
    caption: String(fd.get("caption") ?? ""),
  });
  revAll(token, p.slug);
}

export async function togglePhotoPublicAction(
  token: string,
  photoId: string,
  isPublic: boolean,
) {
  const p = await req(token);
  await updatePhoto(p.id, photoId, { isPublic });
  revAll(token, p.slug);
}

export async function deletePhotoAction(token: string, photoId: string) {
  const p = await req(token);
  await deletePhoto(p.id, photoId);
  revAll(token, p.slug);
}
