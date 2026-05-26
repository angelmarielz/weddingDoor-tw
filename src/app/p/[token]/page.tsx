import { notFound } from "next/navigation";
import Link from "next/link";
import { findProjectByEditToken } from "@/lib/project";
import { prisma } from "@/lib/db";
import { Card } from "@/components/ui/card";
import { formatTWD } from "@/lib/utils";
import { WelcomePanel } from "./welcome-panel";

interface PageProps {
  params: Promise<{ token: string }>;
  searchParams: Promise<{ welcome?: string }>;
}

const MODULES = [
  { key: "guests",    title: "賓客名單", href: "guests",    desc: "建立家族、出席狀態、飲食與紅包" },
  { key: "budget",    title: "預算試算", href: "budget",    desc: "分類記帳、訂金尾款、預備金" },
  { key: "gifts",     title: "紅包帳本", href: "gifts",     desc: "收禮金、包紅包出去全部一張表" },
  { key: "checklist", title: "籌備清單", href: "checklist", desc: "婚禮前所有要做的事按順序排好" },
  { key: "timeline",  title: "當日流程", href: "timeline",  desc: "從化妝到送客的分鐘級時程" },
  { key: "seating",   title: "桌位圖",   href: "seating",   desc: "拖曳排桌、主桌、家族避諱" },
  { key: "menu",      title: "喜宴菜單", href: "menu",      desc: "選菜、列印給賓客" },
  { key: "website",   title: "婚禮網站", href: "website",   desc: "公開資訊頁與線上回函" },
  { key: "photos",    title: "婚禮相簿", href: "photos",    desc: "新人和賓客一起上傳照片" },
  { key: "notes",     title: "筆記",     href: "notes",     desc: "靈感、稿件、廠商備忘錄" },
  { key: "share",     title: "分享與權限", href: "share",   desc: "編輯連結、瀏覽連結、QR Code" },
  { key: "settings",  title: "專案設定", href: "settings",  desc: "新人姓名、日期、地點、刪除專案" },
];

export default async function ProjectDashboardPage({ params, searchParams }: PageProps) {
  const { token } = await params;
  const sp = await searchParams;
  const project = await findProjectByEditToken(token);
  if (!project) notFound();

  const [guestCount, rsvpYes, budgetTotal, paidTotal, giftIn, checklistDone, checklistTotal] =
    await Promise.all([
      prisma.guest.count({ where: { projectId: project.id } }),
      prisma.guest.count({
        where: {
          projectId: project.id,
          OR: [{ rsvpWedding: "YES" }, { rsvpEngagement: "YES" }],
        },
      }),
      prisma.budgetItem.aggregate({
        where: { category: { projectId: project.id } },
        _sum: { plannedAmount: true },
      }),
      prisma.budgetItem.aggregate({
        where: { category: { projectId: project.id } },
        _sum: { actualAmount: true },
      }),
      prisma.gift.aggregate({
        where: { projectId: project.id, direction: "IN" },
        _sum: { amount: true },
      }),
      prisma.checklistItem.count({ where: { projectId: project.id, done: true } }),
      prisma.checklistItem.count({ where: { projectId: project.id } }),
    ]);

  const coupleLabel =
    [project.partnerAName, project.partnerBName].filter(Boolean).join(" & ") ||
    "新人姓名待設定";

  return (
    <div className="space-y-8">
      {sp.welcome ? <WelcomePanel editToken={project.editToken} viewToken={project.viewToken} /> : null}

      <header>
        <p className="text-rouge text-xs tracking-widest mb-2">婚禮籌備中</p>
        <h1 className="font-serif text-3xl sm:text-4xl mb-2">{coupleLabel}</h1>
        <p className="text-ink-soft text-sm">
          專案編號 {project.slug} · {project.region ?? "未設定地區"} ·
          建立於 {new Date(project.createdAt).toLocaleDateString("zh-TW")}
        </p>
      </header>

      <section className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <Stat label="賓客 (出席/總數)" value={`${rsvpYes} / ${guestCount}`} />
        <Stat
          label="待辦完成度"
          value={
            checklistTotal > 0
              ? `${checklistDone} / ${checklistTotal}`
              : "—"
          }
        />
        <Stat
          label="預算 (預估 / 實際)"
          value={`${formatTWD(budgetTotal._sum.plannedAmount)} / ${formatTWD(paidTotal._sum.actualAmount)}`}
        />
        <Stat label="已收禮金" value={formatTWD(giftIn._sum.amount ?? 0)} />
      </section>

      <section>
        <h2 className="font-serif text-xl mb-4">所有工具</h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {MODULES.map((m) => (
            <Link
              key={m.key}
              href={`/p/${token}/${m.href}`}
              className="card-soft p-5 hover:border-rouge transition-colors group"
            >
              <div className="flex items-start justify-between mb-2">
                <h3 className="font-semibold group-hover:text-rouge">
                  {m.title}
                </h3>
                <span className="text-rouge opacity-0 group-hover:opacity-100">
                  →
                </span>
              </div>
              <p className="text-sm text-ink-soft">{m.desc}</p>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <Card className="p-4">
      <div className="text-xs text-ink-soft mb-1">{label}</div>
      <div className="font-semibold text-lg break-all">{value}</div>
    </Card>
  );
}
