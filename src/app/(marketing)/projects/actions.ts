"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/db";

/** Accepts either a full edit-link URL or just the editToken string. */
function extractEditToken(raw: string): string | null {
  const s = raw.trim();
  if (!s) return null;
  // Match /p/<token> with optional trailing slash or path
  const m = s.match(/\/p\/([A-Za-z0-9_-]+)/);
  if (m) return m[1];
  // Plain token, allow letters / digits / - _ only
  if (/^[A-Za-z0-9_-]+$/.test(s)) return s;
  return null;
}

export async function claimProjectAction(fd: FormData) {
  const user = await requireUser();
  const raw = String(fd.get("token") ?? "");
  const token = extractEditToken(raw);
  if (!token) {
    redirect(
      "/projects?err=" +
        encodeURIComponent("無法解析這個連結或 token，請貼編輯連結的完整網址"),
    );
  }

  const project = await prisma.project.findUnique({
    where: { editToken: token },
  });
  if (!project) {
    redirect(
      "/projects?err=" + encodeURIComponent("找不到對應的婚禮專案"),
    );
  }

  if (project.ownerId && project.ownerId !== user.id) {
    redirect(
      "/projects?err=" +
        encodeURIComponent("這個專案已經屬於其他帳號了"),
    );
  }

  if (project.ownerId !== user.id) {
    await prisma.project.update({
      where: { id: project.id },
      data: { ownerId: user.id },
    });
  }

  revalidatePath("/projects");
  redirect("/projects?ok=claimed");
}
