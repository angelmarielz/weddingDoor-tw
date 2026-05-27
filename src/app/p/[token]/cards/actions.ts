"use server";

import { revalidatePath } from "next/cache";
import { findProjectByEditToken } from "@/lib/project";
import { prisma } from "@/lib/db";

export async function attachCardNoteAction(
  token: string,
  cardId: string,
  note: string,
) {
  const p = await findProjectByEditToken(token);
  if (!p) return { error: "not_found" } as const;
  await prisma.milestoneCard.update({
    where: { id: cardId, projectId: p.id },
    data: { noteFromCouple: note.trim() || null },
  });
  revalidatePath(`/p/${token}/cards`);
  return { ok: true } as const;
}

export async function deleteCardAction(token: string, cardId: string) {
  const p = await findProjectByEditToken(token);
  if (!p) return { error: "not_found" } as const;
  await prisma.milestoneCard.delete({
    where: { id: cardId, projectId: p.id },
  });
  revalidatePath(`/p/${token}/cards`);
  return { ok: true } as const;
}
