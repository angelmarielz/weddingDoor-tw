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

function strOrNull(v: FormDataEntryValue | null): string | null {
  const s = String(v ?? "").trim();
  return s ? s : null;
}

export async function addNoteAction(token: string, fd: FormData) {
  const p = await req(token);
  const note = await createNote(p.id, {
    title: String(fd.get("title") ?? "新筆記"),
    content: String(fd.get("content") ?? ""),
    mood: strOrNull(fd.get("mood")),
    rantCategory: strOrNull(fd.get("rantCategory")),
    isPrivate: String(fd.get("isPrivate") ?? "") === "true",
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
  // Only update fields explicitly present in the FormData (so toggles don't
  // accidentally clear unrelated fields when partial updates come in).
  const hasMood = fd.has("mood");
  const hasRantCategory = fd.has("rantCategory");
  const hasIsPrivate = fd.has("isPrivate");
  await updateNote(p.id, noteId, {
    title: String(fd.get("title") ?? ""),
    content: String(fd.get("content") ?? ""),
    ...(hasMood && { mood: strOrNull(fd.get("mood")) }),
    ...(hasRantCategory && { rantCategory: strOrNull(fd.get("rantCategory")) }),
    ...(hasIsPrivate && {
      isPrivate: String(fd.get("isPrivate")) === "true",
    }),
  });
  revalidatePath(`/p/${token}/notes`);
}

export async function setNoteMoodAction(
  token: string,
  noteId: string,
  mood: string | null,
  rantCategory: string | null,
) {
  const p = await req(token);
  await updateNote(p.id, noteId, { mood, rantCategory });
  revalidatePath(`/p/${token}/notes`);
}

export async function setNotePrivacyAction(
  token: string,
  noteId: string,
  isPrivate: boolean,
) {
  const p = await req(token);
  await updateNote(p.id, noteId, { isPrivate });
  revalidatePath(`/p/${token}/notes`);
}

export async function deleteNoteAction(token: string, noteId: string) {
  const p = await req(token);
  await deleteNote(p.id, noteId);
  revalidatePath(`/p/${token}/notes`);
}
