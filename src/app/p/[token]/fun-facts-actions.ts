"use server";

import { revalidatePath } from "next/cache";
import { findProjectByEditToken } from "@/lib/project";
import { prisma } from "@/lib/db";

export async function setMetKnownAtAction(token: string, iso: string | null) {
  const project = await findProjectByEditToken(token);
  if (!project) return { error: "not_found" } as const;
  const date = iso ? new Date(iso) : null;
  if (date && Number.isNaN(date.getTime())) {
    return { error: "invalid_date" } as const;
  }
  await prisma.project.update({
    where: { id: project.id },
    data: { metKnownAt: date },
  });
  revalidatePath(`/p/${token}`);
  return { ok: true } as const;
}

export async function saveFunFactsAction(
  token: string,
  answers: Record<string, string>,
) {
  const project = await findProjectByEditToken(token);
  if (!project) return { error: "not_found" } as const;
  // Filter empty strings, store trimmed values
  const cleaned: Record<string, string> = {};
  for (const [k, v] of Object.entries(answers)) {
    const t = String(v ?? "").trim();
    if (t) cleaned[k] = t.slice(0, 280); // sane cap per answer
  }
  await prisma.project.update({
    where: { id: project.id },
    data: { funFactsData: cleaned },
  });
  revalidatePath(`/p/${token}`);
  return { ok: true } as const;
}

export async function dismissFunFactsAction(token: string) {
  const project = await findProjectByEditToken(token);
  if (!project) return { error: "not_found" } as const;
  // Save an empty object so we don't ask again
  await prisma.project.update({
    where: { id: project.id },
    data: { funFactsData: { _dismissed: true } },
  });
  revalidatePath(`/p/${token}`);
  return { ok: true } as const;
}
