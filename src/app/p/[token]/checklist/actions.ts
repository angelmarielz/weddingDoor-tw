"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { findProjectByEditToken } from "@/lib/project";
import {
  createChecklistItem,
  deleteChecklistItem,
  toggleChecklist,
  updateChecklistItem,
} from "@/lib/schedule";

async function req(token: string) {
  const p = await findProjectByEditToken(token);
  if (!p) redirect("/");
  return p;
}

function dateOrNull(v: FormDataEntryValue | null) {
  const s = String(v ?? "").trim();
  if (!s) return null;
  const d = new Date(s);
  return Number.isFinite(d.getTime()) ? d : null;
}

export async function addChecklistAction(token: string, fd: FormData) {
  const p = await req(token);
  const title = String(fd.get("title") ?? "").trim();
  if (!title) return;
  await createChecklistItem(p.id, {
    title,
    category: String(fd.get("category") ?? ""),
    description: String(fd.get("description") ?? ""),
    dueDate: dateOrNull(fd.get("dueDate")),
  });
  revalidatePath(`/p/${token}/checklist`);
}

export async function toggleChecklistAction(
  token: string,
  itemId: string,
  done: boolean,
) {
  const p = await req(token);
  await toggleChecklist(p.id, itemId, done);
  revalidatePath(`/p/${token}/checklist`);
}

export async function updateChecklistAction(
  token: string,
  itemId: string,
  fd: FormData,
) {
  const p = await req(token);
  await updateChecklistItem(p.id, itemId, {
    title: String(fd.get("title") ?? ""),
    category: String(fd.get("category") ?? ""),
    description: String(fd.get("description") ?? ""),
    dueDate: dateOrNull(fd.get("dueDate")),
  });
  revalidatePath(`/p/${token}/checklist`);
}

export async function deleteChecklistAction(token: string, itemId: string) {
  const p = await req(token);
  await deleteChecklistItem(p.id, itemId);
  revalidatePath(`/p/${token}/checklist`);
}
