"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { customAlphabet } from "nanoid";
import { findProjectByEditToken } from "@/lib/project";
import { prisma } from "@/lib/db";

const tokenGen = customAlphabet(
  "23456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz",
  20,
);

export async function toggleGuestUploadAction(
  token: string,
  enable: boolean,
): Promise<{ ok: true; uploadToken: string }> {
  const project = await findProjectByEditToken(token);
  if (!project) redirect("/");

  let uploadToken = project.guestUploadToken;
  if (enable && !uploadToken) {
    uploadToken = tokenGen();
  }

  await prisma.project.update({
    where: { id: project.id },
    data: {
      guestUploadEnabled: enable,
      ...(uploadToken && { guestUploadToken: uploadToken }),
    },
  });
  revalidatePath(`/p/${token}/photos`);
  return { ok: true, uploadToken: uploadToken ?? "" };
}

export async function regenerateGuestUploadTokenAction(
  token: string,
): Promise<{ ok: true; uploadToken: string }> {
  const project = await findProjectByEditToken(token);
  if (!project) redirect("/");
  const newToken = tokenGen();
  await prisma.project.update({
    where: { id: project.id },
    data: { guestUploadToken: newToken },
  });
  revalidatePath(`/p/${token}/photos`);
  return { ok: true, uploadToken: newToken };
}
