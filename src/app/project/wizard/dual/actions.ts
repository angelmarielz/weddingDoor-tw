"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import type { WizardAnswers } from "@/lib/wizard";
import { createProject } from "@/lib/project";
import { getCurrentUser } from "@/lib/auth";

export type DualRole = "A" | "B";

/**
 * 建立新的雙人 wizard session — 由邀請人 (role A) 啟動。
 * partnerName 是 optional：填了的話對方點開時會看到「Hi {name}，輪到你了」。
 */
export async function createDualSessionAction(
  inviterName: string,
  partnerName: string | null,
): Promise<{ ok: true; sessionId: string } | { ok: false; error: string }> {
  const a = inviterName.trim().slice(0, 40);
  if (!a) return { ok: false, error: "請填你的名字" };
  const b = partnerName?.trim().slice(0, 40) || null;

  const session = await prisma.wizardSession.create({
    data: {
      inviterName: a,
      partnerName: b,
      inviterAnswers: {},
      partnerAnswers: {},
    },
    select: { id: true },
  });
  return { ok: true, sessionId: session.id };
}

/**
 * 增量保存單題答案。Wizard 每答完一題就呼叫一次，
 * server 用 json_set 的方式合併到對應 role 的 answers 欄位。
 *
 * 我們直接 read-modify-write — 對 wizard 場景下并發極低（同一人一個 tab）
 * 不需要 OCC。
 */
export async function saveDualAnswerAction(
  sessionId: string,
  role: DualRole,
  questionId: string,
  answer: string | string[],
): Promise<{ ok: boolean }> {
  const session = await prisma.wizardSession.findUnique({
    where: { id: sessionId },
    select: { inviterAnswers: true, partnerAnswers: true, projectId: true },
  });
  if (!session) return { ok: false };
  // Once a project is created, the session is "frozen" — refuse further writes
  if (session.projectId) return { ok: false };

  const field = role === "A" ? "inviterAnswers" : "partnerAnswers";
  const current =
    (role === "A" ? session.inviterAnswers : session.partnerAnswers) ?? {};
  const next = {
    ...(current as Record<string, unknown>),
    [questionId]: answer,
  };

  await prisma.wizardSession.update({
    where: { id: sessionId },
    data: { [field]: next },
  });
  return { ok: true };
}

/** 標記某一方完成填答 */
export async function markDualDoneAction(
  sessionId: string,
  role: DualRole,
): Promise<{ ok: boolean; bothDone: boolean }> {
  const field = role === "A" ? "inviterDoneAt" : "partnerDoneAt";
  const session = await prisma.wizardSession.update({
    where: { id: sessionId },
    data: { [field]: new Date() },
    select: { inviterDoneAt: true, partnerDoneAt: true },
  });
  const bothDone = !!session.inviterDoneAt && !!session.partnerDoneAt;
  revalidatePath(`/project/wizard/dual/${sessionId}`);
  if (bothDone) {
    revalidatePath(`/project/wizard/dual/${sessionId}/merge`);
  }
  return { ok: true, bothDone };
}

/**
 * Take the merged answers and create the project.
 * Called once from the /merge step after both partners have reviewed and resolved conflicts.
 */
export async function createProjectFromDualAction(
  sessionId: string,
  mergedAnswers: WizardAnswers,
  extras: {
    partnerAName: string;
    partnerBName?: string;
    ownerName?: string;
  },
): Promise<{ ok: true; editToken: string } | { ok: false; error: string }> {
  const session = await prisma.wizardSession.findUnique({
    where: { id: sessionId },
    select: { projectId: true, inviterDoneAt: true, partnerDoneAt: true },
  });
  if (!session) return { ok: false, error: "找不到 session" };
  if (session.projectId) return { ok: false, error: "此 session 已建立專案" };
  if (!session.inviterDoneAt || !session.partnerDoneAt) {
    return { ok: false, error: "等對方先按完成才能建立專案" };
  }

  const user = await getCurrentUser();
  const region = (mergedAnswers.city as string | undefined) ?? "";

  let project;
  try {
    project = await createProject({
      partnerAName: extras.partnerAName,
      partnerBName: extras.partnerBName,
      ownerName: extras.ownerName,
      region,
      wizardAnswers: mergedAnswers,
      ownerId: user?.id ?? null,
    });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "建立失敗";
    return { ok: false, error: msg };
  }

  // Link session back to project so future visits to /merge can redirect.
  await prisma.wizardSession.update({
    where: { id: sessionId },
    data: { projectId: project.id },
  });

  return { ok: true, editToken: project.editToken };
}
