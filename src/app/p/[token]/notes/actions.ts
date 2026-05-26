"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { findProjectByEditToken } from "@/lib/project";
import { createNote, deleteNote, updateNote } from "@/lib/notes";

async function req(token: string) {
  const p = await findProjectByEditToken(token);
  if (!p) redirect("/");
  return p;
}

export async function addNoteAction(token: string, fd: FormData) {
  const p = await req(token);
  const note = await createNote(p.id, {
    title: String(fd.get("title") ?? "新筆記"),
    content: String(fd.get("content") ?? ""),
  });
  revalidatePath(`/p/${token}/notes`);
  return note.id;
}

export async function updateNoteAction(
  token: string,
  noteId: string,
  fd: FormData,
) {
  const p = await req(token);
  await updateNote(p.id, noteId, {
    title: String(fd.get("title") ?? ""),
    content: String(fd.get("content") ?? ""),
  });
  revalidatePath(`/p/${token}/notes`);
}

export async function deleteNoteAction(token: string, noteId: string) {
  const p = await req(token);
  await deleteNote(p.id, noteId);
  revalidatePath(`/p/${token}/notes`);
}
