import { notFound } from "next/navigation";
import { findProjectByEditToken } from "@/lib/project";
import { listGifts, summarizeGifts } from "@/lib/gifts";
import { prisma } from "@/lib/db";
import { formatTWD } from "@/lib/utils";
import { GiftLedger } from "./ledger";

export const metadata = { title: "紅包與禮金帳本" };

interface PageProps {
  params: Promise<{ token: string }>;
}

export default async function GiftsPage({ params }: PageProps) {
  const { token } = await params;
  const project = await findProjectByEditToken(token);
  if (!project) notFound();

  const [incoming, outgoing, summary, guests] = await Promise.all([
    listGifts(project.id, "IN"),
    listGifts(project.id, "OUT"),
    summarizeGifts(project.id),
    prisma.guest.findMany({
      where: { projectId: project.id },
      select: { id: true, name: true, side: true, giftReceived: true },
      orderBy: [{ side: "asc" }, { name: "asc" }],
    }),
  ]);

  const net = summary.inTotal - summary.outTotal;

  return (
    <div className="space-y-8">
      <header>
        <span className="pill pill-rouge mb-3">紅包帳本</span>
        <h1 className="font-serif text-3xl sm:text-[2.2rem] mb-2">
          {formatTWD(net)}
        </h1>
        <p className="text-ink-soft text-sm">
          收入 {formatTWD(summary.inTotal)}・支出 {formatTWD(summary.outTotal)}
          {summary.inCount > 0 && (
            <> · 平均單筆收入 {formatTWD(summary.averageIn)}</>
          )}
        </p>
      </header>

      <section className="grid sm:grid-cols-4 gap-3">
        <StatCard label="收禮金筆數" value={summary.inCount.toString()} tone="rouge" />
        <StatCard label="收禮金總額" value={formatTWD(summary.inTotal)} tone="rouge" />
        <StatCard label="包紅包筆數" value={summary.outCount.toString()} tone="plum" />
        <StatCard label="紅包支出總額" value={formatTWD(summary.outTotal)} tone="plum" />
      </section>

      <GiftLedger
        token={token}
        incoming={incoming}
        outgoing={outgoing}
        guests={guests}
      />
    </div>
  );
}

function StatCard({
  label,
  value,
  tone,
}: {
  label: string;
  value: string;
  tone: "rouge" | "plum";
}) {
  const toneCls =
    tone === "rouge"
      ? "bg-rouge-tint border-rouge-soft"
      : "bg-plum-soft/40 border-plum-soft";
  return (
    <div className={`card-soft p-4 ${toneCls}`}>
      <div className="text-xs text-ink-soft mb-1">{label}</div>
      <div className="font-semibold text-lg tabular-nums break-all">{value}</div>
    </div>
  );
}
