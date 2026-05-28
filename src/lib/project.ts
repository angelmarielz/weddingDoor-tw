import { cache } from "react";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import {
  newEditToken,
  newViewToken,
  newSlug,
  newMemberToken,
} from "@/lib/tokens";
import type { Prisma } from "@prisma/client";
import type { PrefillPlan, WizardAnswers } from "@/lib/wizard";
import { buildPrefillPlan } from "@/lib/wizard";

/**
 * Default Taiwan wedding planning data — seeded into every new project so the
 * couple can edit / delete rather than start from a blank slate.
 * All copy authored fresh in Traditional Chinese.
 */
const DEFAULT_BUDGET_CATEGORIES: Array<{ name: string; sortOrder: number }> = [
  { name: "婚宴會館 / 餐廳", sortOrder: 10 },
  { name: "婚紗攝影", sortOrder: 20 },
  { name: "婚禮錄影", sortOrder: 30 },
  { name: "新祕 / 造型", sortOrder: 40 },
  { name: "禮服 / 西服", sortOrder: 50 },
  { name: "婚戒 / 對戒", sortOrder: 60 },
  { name: "喜餅", sortOrder: 70 },
  { name: "伴手禮", sortOrder: 80 },
  { name: "聘金 / 六禮十二禮", sortOrder: 90 },
  { name: "鮮花 / 佈置", sortOrder: 100 },
  { name: "主持人 / 樂團", sortOrder: 110 },
  { name: "禮車", sortOrder: 120 },
  { name: "喜帖 / 印刷", sortOrder: 130 },
  { name: "婚禮顧問", sortOrder: 140 },
  { name: "蜜月旅行", sortOrder: 150 },
  { name: "雜支 / 預備金 (建議 12%)", sortOrder: 999 },
];

const DEFAULT_CHECKLIST: Array<{
  title: string;
  category: string;
  description?: string;
  sortOrder: number;
  isMilestone?: boolean;
}> = [
  // 12 個月前
  { sortOrder: 10, category: "前置", title: "和雙方家長討論婚禮形式與規模" },
  { sortOrder: 20, category: "前置", title: "排訂婚與結婚日期（含農曆吉日）", isMilestone: true },
  { sortOrder: 30, category: "前置", title: "決定主婚人、介紹人 / 媒人" },
  { sortOrder: 40, category: "預算", title: "擬訂總預算與分項預算" },
  // 6-9 個月前
  { sortOrder: 50, category: "場地", title: "預訂婚宴會館 / 餐廳並付訂金", isMilestone: true },
  { sortOrder: 60, category: "婚紗", title: "選定婚紗公司、簽約並安排試紗" },
  { sortOrder: 70, category: "婚紗", title: "拍攝婚紗照", isMilestone: true },
  { sortOrder: 80, category: "賓客", title: "建立完整賓客名單（含家族分組）" },
  // 3-6 個月前
  { sortOrder: 90, category: "喜餅", title: "選定喜餅口味與數量，安排試吃" },
  { sortOrder: 100, category: "婚紗", title: "預訂新祕與當天造型細節" },
  { sortOrder: 110, category: "場地", title: "和會館確認菜單、試菜", isMilestone: true },
  { sortOrder: 120, category: "場地", title: "決定婚禮主題與佈置風格" },
  { sortOrder: 130, category: "賓客", title: "寄送 / 發送喜帖（紙本與電子）", isMilestone: true },
  // 1-2 個月前
  { sortOrder: 140, category: "賓客", title: "追 RSVP，敲定最終出席名單" },
  { sortOrder: 150, category: "場地", title: "完成桌位圖、桌卡與座位卡" },
  { sortOrder: 160, category: "流程", title: "和主持人確認當日流程與稿件" },
  { sortOrder: 170, category: "禮俗", title: "準備聘金、六禮 / 十二禮" },
  { sortOrder: 180, category: "禮俗", title: "準備紅包（媒人、伴娘伴郎、工作人員）" },
  // 兩週內
  { sortOrder: 190, category: "婚紗", title: "禮服試穿與最終調整" },
  { sortOrder: 200, category: "婚紗", title: "預約新娘秘書試妝" },
  { sortOrder: 210, category: "場地", title: "和會館再次確認菜色、人數、桌數" },
  { sortOrder: 220, category: "禮俗", title: "確認迎娶路線、禮車安排" },
  // 婚禮當週
  { sortOrder: 230, category: "前一日", title: "彩排 / 走一次流程" },
  { sortOrder: 240, category: "當日", title: "新娘秘書化妝、迎娶、進場", isMilestone: true },
  { sortOrder: 250, category: "當日", title: "宴客、敬酒、二進、送客", isMilestone: true },
  // 婚禮後
  { sortOrder: 260, category: "後續", title: "歸寧（依習俗）" },
  { sortOrder: 270, category: "後續", title: "紅包對帳、感謝親友" },
  { sortOrder: 280, category: "後續", title: "婚紗照交付、相簿整理" },
];

const DEFAULT_DAY_OF_TIMELINE: Array<{
  time: string;
  title: string;
  description?: string;
  durationMin: number;
  sortOrder: number;
}> = [
  { sortOrder: 10, time: "05:30", title: "新娘新祕到場、開始上妝", durationMin: 90 },
  { sortOrder: 20, time: "07:00", title: "新郎著裝、伴郎集合", durationMin: 30 },
  { sortOrder: 30, time: "07:30", title: "新郎車隊出發、放鞭炮", durationMin: 30 },
  { sortOrder: 40, time: "08:00", title: "迎娶（敲門、闖關、過火盆）", durationMin: 60 },
  { sortOrder: 50, time: "09:00", title: "拜別父母、上禮車、潑水", durationMin: 30 },
  { sortOrder: 60, time: "10:00", title: "抵達男方家、過火 / 跨米篩", durationMin: 30 },
  { sortOrder: 70, time: "10:30", title: "拜祖先、敬茶", durationMin: 30 },
  { sortOrder: 80, time: "11:30", title: "新人補妝、與雙方家人合影", durationMin: 30 },
  { sortOrder: 90, time: "12:00", title: "賓客報到、進場前準備", durationMin: 30 },
  { sortOrder: 100, time: "12:30", title: "新人一進（音樂、燈光、走道）", durationMin: 15 },
  { sortOrder: 110, time: "12:45", title: "證婚、交換戒指、敬天敬地敬父母", durationMin: 20 },
  { sortOrder: 120, time: "13:05", title: "切蛋糕、香檳塔、感謝詞", durationMin: 15 },
  { sortOrder: 130, time: "13:20", title: "開動、上菜（前菜～湯品）", durationMin: 30 },
  { sortOrder: 140, time: "13:50", title: "新人換裝（二進準備）", durationMin: 20 },
  { sortOrder: 150, time: "14:10", title: "新人二進、敬酒（依桌次）", durationMin: 60 },
  { sortOrder: 160, time: "15:10", title: "上甜點、最後菜色", durationMin: 20 },
  { sortOrder: 170, time: "15:30", title: "送客、收紅包與禮金桌結算", durationMin: 30 },
  { sortOrder: 180, time: "16:00", title: "拆場、合照、感謝工作人員", durationMin: 30 },
];

const DEFAULT_MENU_COURSES: Array<{
  name: string;
  description?: string;
  sortOrder: number;
  vegetarian?: boolean;
}> = [
  { sortOrder: 10, name: "龍鳳呈祥拼盤", description: "冷盤六小品" },
  { sortOrder: 20, name: "佛跳牆", description: "干貝、鮑魚、栗子、芋頭、排骨" },
  { sortOrder: 30, name: "百年好合鮮蝦球", description: "鳳梨蝦球或川燙白蝦" },
  { sortOrder: 40, name: "翡翠干貝盅", description: "蘿蔔絲乾貝湯" },
  { sortOrder: 50, name: "蜜汁火腿夾餅" },
  { sortOrder: 60, name: "清蒸石斑魚", description: "活魚現蒸" },
  { sortOrder: 70, name: "蒜泥白切雞 / 蔥油雞" },
  { sortOrder: 80, name: "鮑魚菇娃娃菜", vegetarian: true },
  { sortOrder: 90, name: "干貝海鮮米糕" },
  { sortOrder: 100, name: "雙喜紅豆湯圓", description: "象徵圓滿" },
  { sortOrder: 110, name: "季節水果盤", vegetarian: true },
  { sortOrder: 120, name: "喜餅 / 茶點", description: "送客小禮" },
];

const DEFAULT_WEBSITE_PAGES: Array<{
  pageKey: string;
  title: string;
  sortOrder: number;
}> = [
  { pageKey: "home",      title: "首頁",        sortOrder: 10 },
  { pageKey: "story",     title: "新人故事",     sortOrder: 20 },
  { pageKey: "info",      title: "婚禮資訊",     sortOrder: 30 },
  { pageKey: "rsvp",      title: "線上回函",     sortOrder: 40 },
  { pageKey: "location",  title: "地點與交通",   sortOrder: 50 },
  { pageKey: "album",     title: "相簿",        sortOrder: 60 },
  { pageKey: "guestbook", title: "留言板",      sortOrder: 70 },
];

export interface CreateProjectInput {
  partnerAName?: string;
  partnerBName?: string;
  ownerName?: string;
  region?: string;
  ownerId?: string | null;
  /**
   * Optional answers from the wedding personality wizard. When provided,
   * we generate a personality-aware pre-fill plan and merge it on top of
   * the base defaults (overriding events / replacing budget categories etc).
   */
  wizardAnswers?: WizardAnswers;
}

export async function createProject(input: CreateProjectInput) {
  const editToken = newEditToken();
  const viewToken = newViewToken();
  let slug = newSlug();

  // Ensure unique slug (cheap retry — extremely unlikely to collide).
  for (let i = 0; i < 5; i++) {
    const exists = await prisma.project.findUnique({ where: { slug } });
    if (!exists) break;
    slug = newSlug();
  }

  const plan: PrefillPlan | null = input.wizardAnswers
    ? buildPrefillPlan(input.wizardAnswers)
    : null;

  // Wizard answers override default events / budget; otherwise we use the
  // generic seeds so the experience for users who skip the wizard is unchanged.
  const eventsCreate = plan
    ? plan.events.map((e) => ({
        type: e.type,
        title: e.title,
        date:
          plan.weddingDate && typeof e.daysOffset === "number"
            ? new Date(
                plan.weddingDate.getTime() + e.daysOffset * 24 * 60 * 60 * 1000,
              )
            : null,
      }))
    : [
        { type: "ENGAGEMENT" as const, title: "訂婚" },
        { type: "WEDDING" as const, title: "結婚 / 喜宴" },
      ];

  const budgetCreate = plan
    ? plan.budget.map((b) => ({
        name: b.categoryName,
        sortOrder: b.sortOrder,
      }))
    : DEFAULT_BUDGET_CATEGORIES.map((c) => ({
        name: c.name,
        sortOrder: c.sortOrder,
      }));

  // Always include the base checklist; append personality-specific addons.
  const checklistCreate = [
    ...DEFAULT_CHECKLIST.map((c) => ({
      title: c.title,
      category: c.category,
      description: c.description,
      sortOrder: c.sortOrder,
      isMilestone: c.isMilestone ?? false,
    })),
    ...(plan?.checklist ?? []).map((c) => ({
      title: c.title,
      category: c.category,
      description: c.description,
      sortOrder: c.sortOrder,
    })),
  ];

  return prisma.$transaction(
    async (tx) => {
      const project = await tx.project.create({
      data: {
        slug,
        editToken,
        viewToken,
        ownerId: input.ownerId ?? null,
        partnerAName: input.partnerAName?.trim() || null,
        partnerBName: input.partnerBName?.trim() || null,
        region: input.region || null,
        // Persist wizard signals
        ...(plan && {
          wizardData: input.wizardAnswers as Prisma.InputJsonValue,
          weddingPersonalityKey: plan.personality.key,
          estimatedGuests: plan.estimatedGuests,
          estimatedBudgetTwd: plan.budgetTotalTwd,
          weddingDate: plan.weddingDate ?? null,
        }),
        events: { create: eventsCreate },
        members: {
          create: [
            {
              name: input.ownerName?.trim() || "建立者",
              role: "OWNER",
              token: newMemberToken(),
            },
          ],
        },
        budgetCats: { create: budgetCreate },
        checklist: { create: checklistCreate },
        timeline: {
          create: DEFAULT_DAY_OF_TIMELINE.map((c) => ({
            scope: "DAY_OF" as const,
            eventType: "WEDDING" as const,
            time: c.time,
            title: c.title,
            description: c.description,
            durationMin: c.durationMin,
            sortOrder: c.sortOrder,
          })),
        },
        menuCourses: {
          create: DEFAULT_MENU_COURSES.map((c) => ({
            name: c.name,
            description: c.description,
            sortOrder: c.sortOrder,
            vegetarian: c.vegetarian ?? false,
          })),
        },
        websitePages: {
          create: DEFAULT_WEBSITE_PAGES.map((p) => ({
            pageKey: p.pageKey,
            title: p.title,
            sortOrder: p.sortOrder,
            isPublic: true,
          })),
        },
        // Personality card note (only when wizard was used)
        ...(plan && plan.notes.length > 0 && {
          notes: {
            create: plan.notes.map((n) => ({
              title: n.title,
              content: n.body,
            })),
          },
        }),
        // Personality-aware budget item suggestions
        // (separate from category creation because BudgetItem needs categoryId)
        // We populate it in a follow-up step inside the transaction.
      },
    });

    // After project + budget categories exist, attach a suggested
    // BudgetItem to each category so users see realistic numbers.
    // Use createMany so we do ONE network round-trip instead of N — this
    // matters on Neon over the pooler where each query adds ~150–400 ms
    // and the default 5 s Prisma transaction timeout was being blown.
    if (plan) {
      const cats = await tx.budgetCategory.findMany({
        where: { projectId: project.id },
        select: { id: true, name: true },
      });
      const byName = new Map(cats.map((c) => [c.name, c.id]));
      const itemsToCreate = plan.budget
        .map((item) => {
          const categoryId = byName.get(item.categoryName);
          if (!categoryId) return null;
          return {
            categoryId,
            description: "建議預算（依性格卡計算）",
            plannedAmount: item.suggestedTwd,
            actualAmount: 0,
            notes: `占總預算 ${item.percent}%`,
          };
        })
        .filter((x): x is NonNullable<typeof x> => x !== null);

      if (itemsToCreate.length > 0) {
        await tx.budgetItem.createMany({ data: itemsToCreate });
      }
    }

    return project;
  },
  {
    // Default 5 s is too tight for the wizard path on Neon over the pooler:
    // we create project + ~30 checklist items + ~12 budget cats + 8 events +
    // 12 timeline rows + 6 menu courses + 4 website pages + 1 note +
    // ~12 budget items, ~10–15 round-trips total. Give it more headroom.
    maxWait: 10_000,
    timeout: 25_000,
  });
}

/**
 * Look up a project by its edit token. Wrapped in `React.cache` so that
 * every server component (layout + page + nested helpers) within a single
 * request shares one Neon round-trip instead of N. Server actions can call
 * this freely; `cache()` is per-request so different tokens don't collide.
 */
export const findProjectByEditToken = cache(async (token: string) => {
  return prisma.project.findUnique({ where: { editToken: token } });
});

export const findProjectByViewToken = cache(async (token: string) => {
  return prisma.project.findUnique({ where: { viewToken: token } });
});

/**
 * Shared helper used by every server action under `/p/[token]/*`. Returns
 * the project or redirects to `/` (preserving the prior per-file `req()`
 * behaviour exactly — we intentionally do NOT change to `notFound()` here
 * because that's a UX decision still pending review).
 */
export async function requireProjectByEditToken(token: string) {
  const project = await findProjectByEditToken(token);
  if (!project) redirect("/");
  return project;
}
