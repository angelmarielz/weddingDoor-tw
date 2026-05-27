"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { findProjectByEditToken } from "@/lib/project";
import { prisma } from "@/lib/db";
import {
  assignChecklistItem,
  createChecklistItem,
  deleteChecklistItem,
  toggleChecklist,
  updateChecklistItem,
} from "@/lib/schedule";
import {
  buildSnapshot,
  detectNewlyUnlocked,
  achievementToCardData,
} from "@/lib/achievements";
import {
  checklistItemToCard,
  unlockCard,
} from "@/lib/milestone-card";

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

/** Toggle done state. Also detects newly-unlocked achievements + mints cards. */
export async function toggleChecklistAction(
  token: string,
  itemId: string,
  done: boolean,
) {
  const p = await req(token);

  // Snapshot BEFORE the change for achievement diffing
  const itemsBefore = await prisma.checklistItem.findMany({
    where: { projectId: p.id },
    select: { done: true, category: true },
  });
  const before = buildSnapshot(itemsBefore);

  // Toggle
  const updated = await toggleChecklist(p.id, itemId, done);

  // If marking done + this is a flagged milestone item → mint a card
  if (done && updated.isMilestone) {
    await unlockCard(
      p.id,
      checklistItemToCard({
        id: updated.id,
        title: updated.title,
        category: updated.category,
        doneAt: updated.doneAt,
        assignedTo: updated.assignedTo,
      }),
    );
  }

  // Snapshot AFTER
  const itemsAfter = await prisma.checklistItem.findMany({
    where: { projectId: p.id },
    select: { done: true, category: true },
  });
  const after = buildSnapshot(itemsAfter);

  // Detect newly-unlocked achievement cards + mint them
  const unlocked = detectNewlyUnlocked(
    before,
    after,
    updated.category ?? null,
    done,
  );
  for (const ach of unlocked) {
    const data = achievementToCardData(ach);
    await unlockCard(p.id, { ...data, completedBy: "system" });
  }

  revalidatePath(`/p/${token}/checklist`);
  revalidatePath(`/p/${token}`);
  if (unlocked.length > 0) revalidatePath(`/p/${token}/cards`);

  return { unlocked: unlocked.map((u) => u.key) };
}

/** Set the partner tag (couple mode 雙人挑戰 — 我 / 對方 / 兩人一起 / 未指派). */
export async function assignChecklistAction(
  token: string,
  itemId: string,
  assignedTo: string | null,
) {
  const p = await req(token);
  const value =
    assignedTo === "partnerA" ||
    assignedTo === "partnerB" ||
    assignedTo === "both"
      ? assignedTo
      : null;
  await assignChecklistItem(p.id, itemId, value);
  revalidatePath(`/p/${token}/checklist`);
  revalidatePath(`/p/${token}`);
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
