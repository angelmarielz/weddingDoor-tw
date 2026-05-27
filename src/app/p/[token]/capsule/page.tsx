import { notFound } from "next/navigation";
import { findProjectByEditToken } from "@/lib/project";
import { listCapsule } from "@/lib/capsule";
import { prisma } from "@/lib/db";
import { CapsuleClient } from "./capsule-client";

export const metadata = { title: "婚禮膠囊" };

interface PageProps {
  params: Promise<{ token: string }>;
  searchParams: Promise<{
    new?: string;
    kind?: string;
    milestone?: string;
  }>;
}

export default async function CapsulePage({ params, searchParams }: PageProps) {
  const { token } = await params;
  const sp = await searchParams;
  const project = await findProjectByEditToken(token);
  if (!project) notFound();

  const [entries, weddingEvent, engagementEvent] = await Promise.all([
    listCapsule(project.id),
    prisma.weddingEvent.findFirst({
      where: { projectId: project.id, type: "WEDDING" },
      select: { date: true, title: true },
    }),
    prisma.weddingEvent.findFirst({
      where: { projectId: project.id, type: "ENGAGEMENT" },
      select: { date: true, title: true },
    }),
  ]);
  const weddingDate = weddingEvent?.date ?? project.weddingDate ?? null;

  return (
    <div className="space-y-6">
      <header>
        <span className="pill pill-rouge mb-3">✦ 婚禮膠囊</span>
        <h1 className="font-serif text-3xl sm:text-[2.2rem] mt-1">
          {entries.length === 0
            ? "把這一段時光保存下來"
            : `${entries.length} 個珍貴瞬間`}
        </h1>
        <p className="text-ink-soft text-sm mt-2 max-w-2xl">
          每完成一個里程碑、想到一句話、上傳一張照片，就收進這個膠囊。
          也可以寫信給一年後的自己，到時候系統會自動解鎖。
        </p>
      </header>

      <CapsuleClient
        token={token}
        entries={entries}
        weddingDate={weddingDate}
        engagementDate={engagementEvent?.date ?? null}
        partnerA={project.partnerAName ?? null}
        partnerB={project.partnerBName ?? null}
        initialOpenCompose={sp.new === "1"}
        initialKind={(sp.kind as "memo" | "letter" | "milestone") ?? "memo"}
        initialMilestone={sp.milestone ?? null}
      />
    </div>
  );
}
