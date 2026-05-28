"use server";

import { revalidatePath } from "next/cache";
import { requireProjectByEditToken as req } from "@/lib/project";
import {
  createPhoto,
  createPhotosBatch,
  deletePhoto,
  updatePhoto,
} from "@/lib/photos";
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

export async function addPhotoAction(token: string, fd: FormData) {
  const p = await req(token);
  await createPhoto(p.id, {
    url: String(fd.get("url") ?? ""),
    caption: String(fd.get("caption") ?? ""),
    eventType: parseEventType(fd.get("eventType")),
    isPublic: parseBool(fd.get("isPublic")),
  });
  revalidatePath(`/p/${token}/photos`);
  revalidatePath(`/p/${token}`);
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
  revalidatePath(`/p/${token}/photos`);
  revalidatePath(`/p/${token}`);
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
  revalidatePath(`/p/${token}/photos`);
  revalidatePath(`/p/${token}`);
}

export async function togglePhotoPublicAction(
  token: string,
  photoId: string,
  isPublic: boolean,
) {
  const p = await req(token);
  await updatePhoto(p.id, photoId, { isPublic });
  revalidatePath(`/p/${token}/photos`);
  revalidatePath(`/p/${token}`);
}

export async function deletePhotoAction(token: string, photoId: string) {
  const p = await req(token);
  await deletePhoto(p.id, photoId);
  revalidatePath(`/p/${token}/photos`);
  revalidatePath(`/p/${token}`);
}
