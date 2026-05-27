import { prisma } from "@/lib/db";

export async function listNotes(projectId: string, opts?: { includePrivate?: boolean }) {
  return prisma.note.findMany({
    where: {
      projectId,
      ...(opts?.includePrivate === false && { isPrivate: false }),
    },
    orderBy: { updatedAt: "desc" },
  });
}

export async function createNote(
  projectId: string,
  data: {
    title: string;
    content?: string;
    mood?: string | null;
    rantCategory?: string | null;
    isPrivate?: boolean;
  },
) {
  return prisma.note.create({
    data: {
      projectId,
      title: data.title.trim() || "未命名筆記",
      content: (data.content ?? "").slice(0, 50_000),
      mood: data.mood ?? null,
      rantCategory: data.rantCategory ?? null,
      isPrivate: data.isPrivate ?? false,
    },
  });
}

export async function updateNote(
  projectId: string,
  noteId: string,
  data: {
    title?: string;
    content?: string;
    mood?: string | null;
    rantCategory?: string | null;
    isPrivate?: boolean;
  },
) {
  return prisma.note.updateMany({
    where: { id: noteId, projectId },
    data: {
      ...(data.title !== undefined && {
        title: data.title.trim() || "未命名筆記",
      }),
      ...(data.content !== undefined && {
        content: data.content.slice(0, 50_000),
      }),
      ...(data.mood !== undefined && { mood: data.mood }),
      ...(data.rantCategory !== undefined && { rantCategory: data.rantCategory }),
      ...(data.isPrivate !== undefined && { isPrivate: data.isPrivate }),
    },
  });
}

export async function deleteNote(projectId: string, noteId: string) {
  return prisma.note.deleteMany({ where: { id: noteId, projectId } });
}
