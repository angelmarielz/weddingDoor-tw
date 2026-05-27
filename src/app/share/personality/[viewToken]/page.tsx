import { notFound } from "next/navigation";
import type { Metadata } from "next";
import Link from "next/link";
import { prisma } from "@/lib/db";
import { getPersonality, type PersonalityKey } from "@/lib/wizard";

interface PageProps {
  params: Promise<{ viewToken: string }>;
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { viewToken } = await params;
  const project = await prisma.project.findUnique({
    where: { viewToken },
    select: {
      partnerAName: true,
      partnerBName: true,
      weddingPersonalityKey: true,
    },
  });
  const couple =
    [project?.partnerAName, project?.partnerBName].filter(Boolean).join(" & ") ||
    "我們";
  const personalityKey = (project?.weddingPersonalityKey ?? "minimal_modern") as PersonalityKey;
  const p = getPersonality(personalityKey);
  const title = `${couple} · ${p.emoji} ${p.title}`;
  const description = p.blurb;
  return {
    title,
    description,
    openGraph: { title, description },
    twitter: { card: "summary_large_image", title, description },
  };
}

export default async function PersonalitySharePage({ params }: PageProps) {
  const { viewToken } = await params;
  const project = await prisma.project.findUnique({
    where: { viewToken },
    select: {
      partnerAName: true,
      partnerBName: true,
      weddingPersonalityKey: true,
      estimatedBudgetTwd: true,
      estimatedGuests: true,
    },
  });
  if (!project) notFound();

  const personalityKey = (project.weddingPersonalityKey ?? "minimal_modern") as PersonalityKey;
  const p = getPersonality(personalityKey);
  const couple =
    [project.partnerAName, project.partnerBName].filter(Boolean).join(" & ") || "我們";

  return (
    <main className="min-h-screen bg-paper py-16 px-5">
      <div className="max-w-xl mx-auto">
        <p className="text-center text-[10.5px] uppercase tracking-[0.22em] text-ink-mute mb-3">
          ✦ {couple} 的婚禮性格卡
        </p>
        <h1 className="text-center font-serif text-3xl mb-6">
          {p.emoji} {p.title}
        </h1>

        <div className="rounded-3xl border border-line ring-4 ring-rouge-soft/40 bg-gradient-to-br from-rouge-tint/70 via-paper to-plum-soft/40 p-7 sm:p-9 text-center">
          <p className="text-[14px] text-ink-soft leading-[1.7] max-w-md mx-auto mb-5">
            {p.blurb}
          </p>
          <div className="grid grid-cols-3 gap-3 max-w-md mx-auto">
            <div className="bg-white/60 backdrop-blur rounded-xl px-3 py-2.5 border border-line-soft">
              <div className="text-[10px] uppercase tracking-wider text-ink-mute mb-1">建議籌備</div>
              <div className="font-serif text-lg tabular-nums">{p.prepMonths.min}–{p.prepMonths.max} 個月</div>
            </div>
            <div className="bg-white/60 backdrop-blur rounded-xl px-3 py-2.5 border border-line-soft">
              <div className="text-[10px] uppercase tracking-wider text-ink-mute mb-1">預算範圍</div>
              <div className="font-serif text-lg tabular-nums">
                {Math.round(p.budgetTwd.min / 10000)}–{Math.round(p.budgetTwd.max / 10000)} 萬
              </div>
            </div>
            <div className="bg-white/60 backdrop-blur rounded-xl px-3 py-2.5 border border-line-soft">
              <div className="text-[10px] uppercase tracking-wider text-ink-mute mb-1">預估賓客</div>
              <div className="font-serif text-lg tabular-nums">{project.estimatedGuests ?? "—"} 人</div>
            </div>
          </div>
        </div>

        <div className="mt-8 text-center">
          <Link
            href="/project/wizard"
            className="inline-block px-5 py-3 rounded-full bg-rouge text-white text-sm font-medium hover:bg-rouge-deep transition-colors"
          >
            👀 也來測測你們的婚禮性格
          </Link>
          <p className="mt-3 text-[11px] text-ink-mute">3 分鐘，免登入</p>
        </div>
      </div>
    </main>
  );
}
