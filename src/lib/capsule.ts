import { prisma } from "@/lib/db";

export interface CapsuleEntryInput {
  kind?: "memo" | "letter" | "milestone";
  title?: string | null;
  body?: string;
  photoUrl?: string | null;
  milestoneKey?: string | null;
  authorTag?: string | null;
  openAt?: Date | null;
}

export async function listCapsule(projectId: string) {
  return prisma.capsuleEntry.findMany({
    where: { projectId },
    orderBy: { createdAt: "desc" },
  });
}

export async function createCapsuleEntry(
  projectId: string,
  data: CapsuleEntryInput,
) {
  const trimmedBody = (data.body ?? "").trim();
  const trimmedTitle = data.title?.trim() || null;
  if (!trimmedBody && !data.photoUrl) {
    throw new Error("膠囊內容不能完全空白");
  }
  return prisma.capsuleEntry.create({
    data: {
      projectId,
      kind: data.kind ?? "memo",
      title: trimmedTitle,
      body: trimmedBody,
      photoUrl: data.photoUrl ?? null,
      milestoneKey: data.milestoneKey ?? null,
      authorTag: data.authorTag ?? null,
      openAt: data.openAt ?? null,
    },
  });
}

export async function updateCapsuleEntry(
  projectId: string,
  id: string,
  data: CapsuleEntryInput,
) {
  return prisma.capsuleEntry.update({
    where: { id, projectId },
    data: {
      ...(data.title !== undefined && { title: data.title?.trim() || null }),
      ...(data.body !== undefined && { body: data.body.trim() }),
      ...(data.photoUrl !== undefined && { photoUrl: data.photoUrl }),
      ...(data.milestoneKey !== undefined && {
        milestoneKey: data.milestoneKey,
      }),
      ...(data.authorTag !== undefined && { authorTag: data.authorTag }),
      ...(data.openAt !== undefined && { openAt: data.openAt }),
    },
  });
}

export async function deleteCapsuleEntry(projectId: string, id: string) {
  return prisma.capsuleEntry.delete({ where: { id, projectId } });
}
