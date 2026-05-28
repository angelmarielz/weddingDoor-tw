import { notFound } from "next/navigation";
import { findProjectByEditToken } from "@/lib/project";
import { prisma } from "@/lib/db";
import { formatTWD } from "@/lib/utils";
import { getLunarInfo, weddingVerdict } from "@/lib/lunar";
import { getPersonality, type PersonalityKey } from "@/lib/wizard";
import { WelcomePanel } from "./welcome-panel";
import { PersonalityBanner } from "./personality-banner";
import { MilestoneBanner, WeddingDayOverlay } from "./milestone-banner";
import { DaysSinceMetBadge } from "./days-met-badge";
import { FunFactsModal, FunFactsRibbon } from "./fun-facts";
import {
  DashHero,
  ModuleSection,
  QuickActions,
  VisualStat,
  type HeroLunarInfo,
  type ModuleCardProps,
} from "./dashboard-parts";

interface PageProps {
  params: Promise<{ token: string }>;
  searchParams: Promise<{ welcome?: string; personality?: string }>;
}

export default async function ProjectDashboardPage({ params, searchParams }: PageProps) {
  const { token } = await params;
  const sp = await searchParams;
  const project = await findProjectByEditToken(token);
  if (!project) notFound();

  const [
    guestCount,
    rsvpYes,
    rsvpPending,
    budgetSums,
    giftAggsByDirection,
    checklistDoneAggs,
    checklistAssignedAggs,
    timelineCount,
    tableCount,
    seatedCount,
    photoCount,
    noteCount,
    menuCount,
    events,
    cardCount,
  ] = await Promise.all([
    prisma.guest.count({ where: { projectId: project.id } }),
    prisma.guest.count({
      where: {
        projectId: project.id,
        OR: [{ rsvpWedding: "YES" }, { rsvpEngagement: "YES" }],
      },
    }),
    prisma.guest.count({
      where: { projectId: project.id, rsvpWedding: "PENDING" },
    }),
    // Combined budget sums: 1 aggregate replaces 2.
    prisma.budgetItem.aggregate({
      where: { category: { projectId: project.id } },
      _sum: { plannedAmount: true, actualAmount: true },
    }),
    // Both IN + OUT gift aggregates in one groupBy.
    prisma.gift.groupBy({
      by: ["direction"],
      where: { projectId: project.id },
      _sum: { amount: true },
      _count: true,
    }),
    // total + done count via one groupBy on `done`.
    prisma.checklistItem.groupBy({
      by: ["done"],
      where: { projectId: project.id },
      _count: { _all: true },
    }),
    // assigned non-null + assigned "both" via one groupBy on assignedTo.
    prisma.checklistItem.groupBy({
      by: ["assignedTo"],
      where: { projectId: project.id },
      _count: { _all: true },
    }),
    prisma.timelineEvent.count({ where: { projectId: project.id, scope: "DAY_OF" } }),
    prisma.seatingTable.count({ where: { chart: { projectId: project.id } } }),
    prisma.seat.count({
      where: { table: { chart: { projectId: project.id } }, guestId: { not: null } },
    }),
    prisma.photo.count({ where: { projectId: project.id } }),
    prisma.note.count({ where: { projectId: project.id } }),
    prisma.menuCourse.count({ where: { projectId: project.id } }),
    prisma.weddingEvent.findMany({
      where: { projectId: project.id, type: { in: ["WEDDING", "ENGAGEMENT"] } },
      orderBy: { date: "asc" },
    }),
    prisma.milestoneCard.count({ where: { projectId: project.id } }),
  ]);

  // ── Reshape collapsed aggregates back into the variables the JSX expects ──
  const budgetPlanned = { _sum: { plannedAmount: budgetSums._sum.plannedAmount } };
  const budgetActual = { _sum: { actualAmount: budgetSums._sum.actualAmount } };
  const giftIn = giftAggsByDirection.find((g) => g.direction === "IN");
  const giftOut = giftAggsByDirection.find((g) => g.direction === "OUT");
  const giftInAgg = {
    _sum: { amount: giftIn?._sum.amount ?? 0 },
    _count: giftIn?._count ?? 0,
  };
  const giftOutAgg = {
    _sum: { amount: giftOut?._sum.amount ?? 0 },
    _count: giftOut?._count ?? 0,
  };
  const checklistDone =
    checklistDoneAggs.find((c) => c.done === true)?._count._all ?? 0;
  const checklistTotal = checklistDoneAggs.reduce(
    (acc, c) => acc + c._count._all,
    0,
  );
  const checklistAssignedCount = checklistAssignedAggs
    .filter((c) => c.assignedTo !== null)
    .reduce((acc, c) => acc + c._count._all, 0);
  const checklistAssignedBothCount =
    checklistAssignedAggs.find((c) => c.assignedTo === "both")?._count._all ?? 0;

  const weddingDate = events.find((e) => e.type === "WEDDING")?.date ?? null;
  const engagementDate = events.find((e) => e.type === "ENGAGEMENT")?.date ?? null;
  const venue = events.find((e) => e.type === "WEDDING")?.venueName ?? null;

  // Server-compute the hero's lunar sub-line so that dashboard-parts.tsx
  // stays a server component and lunar-typescript never ships to the client.
  let heroLunarInfo: HeroLunarInfo | null = null;
  if (weddingDate) {
    const info = getLunarInfo(weddingDate);
    const v = weddingVerdict(info);
    heroLunarInfo = {
      lunarShort: info.lunarShort,
      chongAnimal: info.chongAnimal,
      verdictText: v.text,
      verdictTone: v.tone,
    };
  }

  const planned = budgetPlanned._sum.plannedAmount ?? 0;
  const actual = budgetActual._sum.actualAmount ?? 0;
  const budgetPercent = planned > 0 ? Math.round((actual / planned) * 100) : 0;
  const checklistPercent =
    checklistTotal > 0 ? Math.round((checklistDone / checklistTotal) * 100) : 0;
  const rsvpPercent = guestCount > 0 ? Math.round((rsvpYes / guestCount) * 100) : 0;

  const coupleLabel =
    [project.partnerAName, project.partnerBName].filter(Boolean).join(" & ") ||
    "新人姓名待設定";

  // 神隊友指數：what % of checklist items are assigned to someone
  // (single partner or both). 100% = fully divided up, 0% = nobody owns anything.
  const teammateIndex =
    checklistTotal > 0
      ? Math.round((checklistAssignedCount / checklistTotal) * 100)
      : 0;
  const bothPercent =
    checklistTotal > 0
      ? Math.round((checklistAssignedBothCount / checklistTotal) * 100)
      : 0;

  const funFactsRaw = project.funFactsData as Record<string, string> | null;
  const showFunFactsModal =
    funFactsRaw === null || funFactsRaw === undefined;
  const funFactsForRibbon =
    funFactsRaw && !("_dismissed" in funFactsRaw) ? funFactsRaw : null;

  /* ── Module cards with live data ──────────────────────────── */

  const base = `/p/${token}`;

  const planningModules: ModuleCardProps[] = [
    {
      href: `${base}/guests`,
      title: "賓客名單",
      desc: "建立家族、出席狀態、飲食與紅包",
      icon: "💌",
      tone: "rouge",
      badge:
        guestCount > 0 ? `${guestCount} 位 ・ 已收 ${rsvpYes}` : "尚未建立",
    },
    {
      href: `${base}/budget`,
      title: "預算試算",
      desc: "分類記帳、訂金尾款、預備金",
      icon: "💰",
      tone: "gold",
      badge:
        planned > 0
          ? `${formatTWD(actual)} / ${formatTWD(planned)} ・ ${budgetPercent}%`
          : "尚未編列",
    },
    {
      href: `${base}/gifts`,
      title: "紅包帳本",
      desc: "收禮金、包紅包出去全部一張表",
      icon: "🧧",
      tone: "plum",
      badge:
        giftInAgg._count > 0 || giftOutAgg._count > 0
          ? `收 ${giftInAgg._count} 筆 ・ 出 ${giftOutAgg._count} 筆`
          : "尚未紀錄",
    },
    {
      href: `${base}/checklist`,
      title: "籌備清單",
      desc: "婚禮前所有要做的事按順序排好",
      icon: "✅",
      tone: "jade",
      badge:
        checklistTotal > 0
          ? `${checklistDone} / ${checklistTotal} ・ ${checklistPercent}%`
          : "—",
    },
  ];

  const dayOfModules: ModuleCardProps[] = [
    {
      href: `${base}/timeline`,
      title: "當日流程",
      desc: "從化妝到送客的分鐘級時程",
      icon: "⏰",
      tone: "rouge",
      badge: timelineCount > 0 ? `${timelineCount} 段流程` : "未排定",
    },
    {
      href: `${base}/seating`,
      title: "桌位圖",
      desc: "拖曳排桌、主桌、家族避諱",
      icon: "🪑",
      tone: "plum",
      badge:
        tableCount > 0
          ? `${tableCount} 桌 ・ 已排 ${seatedCount} 位`
          : "尚未配置",
    },
    {
      href: `${base}/menu`,
      title: "喜宴菜單",
      desc: "選菜、列印給賓客",
      icon: "🍽",
      tone: "gold",
      badge: menuCount > 0 ? `${menuCount} 道菜` : "尚未選菜",
    },
  ];

  const shareModules: ModuleCardProps[] = [
    {
      href: `${base}/website`,
      title: "婚禮網站",
      desc: "公開資訊頁與線上回函",
      icon: "🌐",
      tone: "jade",
      badge: rsvpPending > 0 ? `${rsvpPending} 位待回覆` : null,
    },
    {
      href: `${base}/photos`,
      title: "婚禮相簿",
      desc: "新人和賓客一起上傳照片",
      icon: "📷",
      tone: "rouge",
      badge: photoCount > 0 ? `${photoCount} 張` : "—",
    },
    {
      href: `${base}/share`,
      title: "分享與權限",
      desc: "編輯連結、瀏覽連結、QR Code",
      icon: "🔗",
      tone: "plum",
    },
  ];

  const otherModules: ModuleCardProps[] = [
    {
      href: `${base}/notes`,
      title: "筆記",
      desc: "靈感、稿件、廠商備忘錄",
      icon: "📝",
      tone: "gold",
      badge: noteCount > 0 ? `${noteCount} 篇` : null,
    },
    {
      href: `${base}/settings`,
      title: "專案設定",
      desc: "新人姓名、日期、地點、刪除專案",
      icon: "⚙️",
      tone: "plum",
    },
  ];

  // Personality banner — show on every load if project has wizardData,
  // not just on the welcome redirect (so the couple sees it later too).
  const personalityKey = (sp.personality ??
    project.weddingPersonalityKey ??
    null) as PersonalityKey | null;
  const personality = personalityKey ? getPersonality(personalityKey) : null;

  return (
    <div className="space-y-8">
      {sp.welcome ? <WelcomePanel editToken={project.editToken} viewToken={project.viewToken} /> : null}

      {weddingDate && (
        <MilestoneBanner
          weddingDate={weddingDate}
          capsuleHref={`/p/${token}/capsule?new=1`}
        />
      )}

      {personality && (
        <PersonalityBanner
          personality={personality}
          fresh={!!sp.welcome}
          viewToken={project.viewToken}
        />
      )}

      <div className="relative">
        <DashHero
          couple={coupleLabel}
          weddingDate={weddingDate}
          engagementDate={engagementDate}
          region={project.region ?? null}
          venue={venue}
          lunarInfo={heroLunarInfo}
        />
        <DaysSinceMetBadge
          token={token}
          metKnownAt={project.metKnownAt ? project.metKnownAt.toISOString() : null}
        />
      </div>

      {funFactsForRibbon && <FunFactsRibbon answers={funFactsForRibbon} />}

      <FunFactsModal token={token} open={showFunFactsModal} />

      {weddingDate && (
        <WeddingDayOverlay
          weddingDate={weddingDate}
          partnerA={project.partnerAName ?? null}
          partnerB={project.partnerBName ?? null}
          capsuleHref={`/p/${token}/capsule?new=1&kind=memo&milestone=event:WEDDING`}
        />
      )}

      <QuickActions token={token} />

      <section className="grid grid-cols-2 lg:grid-cols-5 gap-3">
        <VisualStat
          label="賓客 RSVP"
          icon="💌"
          tone="rouge"
          value={guestCount > 0 ? `${rsvpYes} / ${guestCount}` : "—"}
          sub={guestCount > 0 ? `${rsvpPercent}% 已確認出席` : "尚未建立名單"}
          percent={rsvpPercent}
        />
        <VisualStat
          label="待辦完成度"
          icon="✅"
          tone="jade"
          value={
            checklistTotal > 0 ? `${checklistDone} / ${checklistTotal}` : "—"
          }
          sub={checklistTotal > 0 ? `${checklistPercent}% 已完成` : "尚未列待辦"}
          percent={checklistPercent}
        />
        <VisualStat
          label="預算"
          icon="💰"
          tone="gold"
          value={planned > 0 ? formatTWD(actual) : "—"}
          sub={
            planned > 0
              ? `預計 ${formatTWD(planned)} ・ ${budgetPercent}%`
              : "尚未編列預算"
          }
          percent={budgetPercent}
        />
        <VisualStat
          label="神隊友指數"
          icon="💑"
          tone="rouge"
          value={checklistTotal > 0 ? `${teammateIndex}%` : "—"}
          sub={
            checklistTotal > 0
              ? bothPercent > 0
                ? `兩人共擔 ${bothPercent}% · 已分工 ${teammateIndex}%`
                : "任務未分工 — 試試在清單上指派"
              : "尚未列待辦"
          }
          percent={teammateIndex}
        />
        <VisualStat
          label="成就卡"
          icon="🎴"
          tone="plum"
          value={cardCount > 0 ? `${cardCount} 張` : "—"}
          sub={cardCount > 0 ? "完成里程碑會自動解鎖" : "勾完里程碑任務就會發卡"}
        />
      </section>

      <div className="space-y-8">
        <ModuleSection title="籌備中心" modules={planningModules} />
        <ModuleSection title="婚禮當日" modules={dayOfModules} />
        <ModuleSection title="對外與分享" modules={shareModules} />
        <ModuleSection title="其他" modules={otherModules} />
      </div>

      <footer className="pt-4 text-center text-xs text-ink-mute">
        專案編號 {project.slug} ・ 建立於{" "}
        {new Date(project.createdAt).toLocaleDateString("zh-TW")}
      </footer>
    </div>
  );
}
