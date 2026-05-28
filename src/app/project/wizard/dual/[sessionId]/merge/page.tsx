import { notFound, redirect } from "next/navigation";
import type { Metadata } from "next";
import { prisma } from "@/lib/db";
import type { WizardAnswers } from "@/lib/wizard";
import { MergeClient } from "./merge-client";

export const metadata: Metadata = {
  title: "對答案 — 雙人籌備測驗合併",
  robots: { index: false, follow: false },
};

interface PageProps {
  params: Promise<{ sessionId: string }>;
}

export default async function MergePage({ params }: PageProps) {
  const { sessionId } = await params;
  const session = await prisma.wizardSession.findUnique({
    where: { id: sessionId },
    select: {
      id: true,
      inviterName: true,
      partnerName: true,
      inviterAnswers: true,
      partnerAnswers: true,
      inviterDoneAt: true,
      partnerDoneAt: true,
      projectId: true,
    },
  });
  if (!session) notFound();

  // If project already created, send everyone to the dashboard.
  if (session.projectId) {
    const project = await prisma.project.findUnique({
      where: { id: session.projectId },
      select: { editToken: true },
    });
    if (project) redirect(`/p/${project.editToken}`);
  }

  // Block merge until both are done
  if (!session.inviterDoneAt || !session.partnerDoneAt) {
    redirect(`/project/wizard/dual/${sessionId}`);
  }

  return (
    <MergeClient
      sessionId={sessionId}
      inviterName={session.inviterName}
      partnerName={session.partnerName}
      inviterAnswers={(session.inviterAnswers as WizardAnswers) ?? {}}
      partnerAnswers={(session.partnerAnswers as WizardAnswers) ?? {}}
    />
  );
}
