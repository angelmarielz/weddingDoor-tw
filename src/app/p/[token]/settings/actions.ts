"use server";

import { revalidatePath, revalidateTag } from "next/cache";
import { prisma } from "@/lib/db";
import { findProjectByEditToken } from "@/lib/project";
import { websiteCacheTag } from "@/lib/website";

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
  // Couple names render on /w/[slug] — purge the Data Cache slice so
  // visitors see the rename instead of waiting for the 5 min ISR window.
  revalidatePath(`/w/${project.slug}`);
  revalidateTag(websiteCacheTag(project.slug), "max");
}
