import { notFound } from "next/navigation";
import { findProjectByEditToken } from "@/lib/project";
import { prisma } from "@/lib/db";
import { syncEventCards } from "@/lib/milestone-card";
import { CardsClient } from "./cards-client";

export const metadata = { title: "成就卡" };

interface PageProps {
  params: Promise<{ token: string }>;
}

export default async function CardsPage({ params }: PageProps) {
  const { token } = await params;
  const project = await findProjectByEditToken(token);
  if (!project) notFound();

  // Idempotent: makes sure event-driven cards are minted for any past events.
  await syncEventCards(project.id);

  const cards = await prisma.milestoneCard.findMany({
    where: { projectId: project.id },
    orderBy: { unlockedAt: "desc" },
  });

  // Count milestone checklist items that are still unlocked
  const milestoneTotal = await prisma.checklistItem.count({
    where: { projectId: project.id, isMilestone: true },
  });
  const milestoneDone = await prisma.checklistItem.count({
    where: { projectId: project.id, isMilestone: true, done: true },
  });

  return (
    <div className="space-y-6">
      <header>
        <span className="pill pill-gold mb-3">✦ 成就卡 · Album</span>
        <h1 className="font-serif text-3xl sm:text-[2.2rem] mt-1">
          {cards.length === 0
            ? "等你們的第一張卡片"
            : `${cards.length} 張卡片`}
        </h1>
        <p className="text-ink-soft text-sm mt-2 max-w-2xl">
          完成里程碑任務或重要日子過去後，會自動發一張收藏卡。兩人一起完成的會有特別配色。
        </p>
        {milestoneTotal > 0 && (
          <div className="mt-3 inline-flex items-center gap-2 text-xs text-ink-soft">
            <span>里程碑任務完成度</span>
            <span className="px-2 py-0.5 rounded-full bg-gold-soft/60 text-gold tabular-nums">
              {milestoneDone} / {milestoneTotal}
            </span>
          </div>
        )}
      </header>

      <CardsClient
        token={token}
        cards={cards}
        partnerA={project.partnerAName ?? null}
        partnerB={project.partnerBName ?? null}
      />
    </div>
  );
}
