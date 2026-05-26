import { prisma } from "@/lib/db";

export async function listNotes(projectId: string) {
  return prisma.note.findMany({
    where: { projectId },
    orderBy: { updatedAt: "desc" },
  });
}

export async function createNote(
  projectId: string,
  data: { title: string; content?: string },
) {
  return prisma.note.create({
    data: {
      projectId,
      title: data.title.trim() || "未命名筆記",
      content: (data.content ?? "").slice(0, 50_000),
    },
  });
}

export async function updateNote(
  projectId: string,
  noteId: string,
  data: { title?: string; content?: string },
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
    },
  });
}

export async function deleteNote(projectId: string, noteId: string) {
  return prisma.note.deleteMany({ where: { id: noteId, projectId } });
}
