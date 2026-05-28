import { notFound, redirect } from "next/navigation";
import type { Metadata } from "next";
import { prisma } from "@/lib/db";
import type { WizardAnswers } from "@/lib/wizard";
import { DualWizardClient } from "./dual-wizard-client";

export const metadata: Metadata = {
  title: "雙人籌備測驗",
  robots: { index: false, follow: false },
};

interface PageProps {
  params: Promise<{ sessionId: string }>;
  searchParams: Promise<{ role?: string }>;
}

export default async function DualSessionPage({
  params,
  searchParams,
}: PageProps) {
  const { sessionId } = await params;
  const { role: roleParam } = await searchParams;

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

  // If a project has already been created from this session, jump straight there.
  if (session.projectId) {
    const project = await prisma.project.findUnique({
      where: { id: session.projectId },
      select: { editToken: true },
    });
    if (project) redirect(`/p/${project.editToken}`);
  }

  // Default role: A if you have no explicit role and the session looks fresh,
  // otherwise B (so the partner clicking a shared link without ?role= still works).
  const explicit = roleParam === "A" || roleParam === "B";
  const role: "A" | "B" = explicit
    ? (roleParam as "A" | "B")
    : session.inviterDoneAt
      ? "B"
      : "A";

  const myAnswers = (role === "A"
    ? session.inviterAnswers
    : session.partnerAnswers) as WizardAnswers;
  const myDoneAt = role === "A" ? session.inviterDoneAt : session.partnerDoneAt;
  const otherDoneAt =
    role === "A" ? session.partnerDoneAt : session.inviterDoneAt;
  const myName = role === "A" ? session.inviterName : session.partnerName;
  const otherName = role === "A" ? session.partnerName : session.inviterName;

  return (
    <DualWizardClient
      sessionId={sessionId}
      role={role}
      myName={myName}
      otherName={otherName}
      initialAnswers={myAnswers ?? {}}
      iAmDone={!!myDoneAt}
      otherIsDone={!!otherDoneAt}
    />
  );
}
