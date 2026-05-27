"use server";

import { revalidatePath } from "next/cache";
import { findProjectByEditToken } from "@/lib/project";
import {
  createCapsuleEntry,
  deleteCapsuleEntry,
  updateCapsuleEntry,
} from "@/lib/capsule";

export async function addCapsuleAction(token: string, fd: FormData) {
  const project = await findProjectByEditToken(token);
  if (!project) return { error: "not_found" } as const;

  const kindRaw = String(fd.get("kind") ?? "memo");
  const kind: "memo" | "letter" | "milestone" =
    kindRaw === "letter" ? "letter" : kindRaw === "milestone" ? "milestone" : "memo";

  const openAtRaw = String(fd.get("openAt") ?? "").trim();
  const openAt = openAtRaw ? new Date(openAtRaw) : null;
  if (openAt && Number.isNaN(openAt.getTime())) {
    return { error: "invalid_date" } as const;
  }

  try {
    const entry = await createCapsuleEntry(project.id, {
      kind,
      title: String(fd.get("title") ?? "") || null,
      body: String(fd.get("body") ?? ""),
      photoUrl: String(fd.get("photoUrl") ?? "") || null,
      milestoneKey: String(fd.get("milestoneKey") ?? "") || null,
      authorTag: String(fd.get("authorTag") ?? "") || null,
      openAt,
    });
    revalidatePath(`/p/${token}/capsule`);
    revalidatePath(`/p/${token}`);
    return { id: entry.id } as const;
  } catch (e) {
    return { error: e instanceof Error ? e.message : "create_failed" } as const;
  }
}

export async function updateCapsuleAction(
  token: string,
  id: string,
  fd: FormData,
) {
  const project = await findProjectByEditToken(token);
  if (!project) return { error: "not_found" } as const;

  const titleRaw = fd.get("title");
  const bodyRaw = fd.get("body");
  const openAtRaw = fd.get("openAt");

  await updateCapsuleEntry(project.id, id, {
    ...(titleRaw !== null && { title: String(titleRaw) || null }),
    ...(bodyRaw !== null && { body: String(bodyRaw) }),
    ...(openAtRaw !== null && {
      openAt: String(openAtRaw) ? new Date(String(openAtRaw)) : null,
    }),
  });
  revalidatePath(`/p/${token}/capsule`);
  return { ok: true } as const;
}

export async function deleteCapsuleAction(token: string, id: string) {
  const project = await findProjectByEditToken(token);
  if (!project) return { error: "not_found" } as const;
  await deleteCapsuleEntry(project.id, id);
  revalidatePath(`/p/${token}/capsule`);
  return { ok: true } as const;
}
