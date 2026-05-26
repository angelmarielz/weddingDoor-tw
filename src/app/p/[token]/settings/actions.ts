"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { findProjectByEditToken } from "@/lib/project";

export async function updateSettingsAction(token: string, fd: FormData) {
  const project = await findProjectByEditToken(token);
  if (!project) return;
  await prisma.project.update({
    where: { id: project.id },
    data: {
      partnerAName: String(fd.get("partnerAName") ?? "").trim() || null,
      partnerBName: String(fd.get("partnerBName") ?? "").trim() || null,
      region: String(fd.get("region") ?? "").trim() || null,
    },
  });
  revalidatePath(`/p/${token}`);
}
