/**
 * Marketing display stories — shown on the homepage as "別人的婚禮這樣安排".
 *
 * Two sources, switched automatically based on DB state:
 *  - Real `Testimonial` rows (when 3+ approved exist)
 *  - Fictional `SCENARIOS` fallback (always present so the page is never empty)
 *
 * Callers use `getDisplayStories()` and don't care which source.
 *
 * The fallback `SCENARIOS` are clearly labelled「情境範例」 with a disclaimer
 * on the page so users never confuse them with real testimonials.
 */

import { prisma } from "@/lib/db";
import type { PersonalityKey } from "@/lib/wizard";

export interface Scenario {
  /** Fake-but-natural couple label (used as title) */
  couple: string;
  /** Their wedding personality archetype */
  personalityKey: PersonalityKey;
  /** Region for context */
  region: string;
  /** Wedding date in copy */
  weddingMonth: string;
  /** Personality emoji */
  emoji: string;
  /** Quoted "voice" — written as if the couple is talking. Marked as 情境. */
  story: string;
  /** Key feature they relied on most */
  featureHighlight: string;
  /** Outcome / what they wish they'd known earlier */
  takeaway: string;
  /** Accent for visual variety */
  tone: "rouge" | "plum" | "gold" | "jade";
  /** Whether this is a real user testimonial or a fictional scenario. */
  isReal: boolean;
}

export const SCENARIOS: Scenario[] = [
  {
    couple: "雅婷 & 明洋",
    personalityKey: "classic_traditional",
    region: "台中",
    weddingMonth: "10 月",
    emoji: "🏮",
    story:
      "雙方家族都非常重視禮俗，光是聘金的細節我們就跟長輩討論了三輪。後來用了流程圖把訂婚、結婚、歸寧三個事件視覺化，雙方爸媽一看就知道哪天要做什麼。終於不用再開家庭會議。",
    featureHighlight: "流程圖 — 訂婚 / 結婚 / 歸寧 三場視覺化",
    takeaway: "禮俗事先攤開來討論比婚禮當天少踩 100 個地雷。",
    tone: "rouge",
    isReal: false,
  },
  {
    couple: "怡君 & 子豪",
    personalityKey: "minimal_modern",
    region: "台北",
    weddingMonth: "12 月",
    emoji: "💎",
    story:
      "我們訂結合一場，賓客控制在 150 人左右。最後 60% 預算花在五星飯店、20% 婚紗、剩下平均分配。性格測驗的預算分配建議完全符合我們的取捨方向 — 連我們自己都還沒想清楚的時候。",
    featureHighlight: "性格測驗自動預填 — 預算結構建議",
    takeaway: "預算這件事其實沒那麼難。重點是先想清楚優先順序。",
    tone: "plum",
    isReal: false,
  },
  {
    couple: "佳穎 & 宇文",
    personalityKey: "outdoor_party",
    region: "宜蘭",
    weddingMonth: "5 月",
    emoji: "🌿",
    story:
      "我們堅持要辦戶外草坪婚禮。最擔心的是雨備方案、長輩交通、音響電源。系統幫我們在性格卡的時候就點出這三件「Top 3 容易踩雷」 — 之後流程圖也自動加上接駁車預約節點。預先想到比婚禮當天慌張好太多。",
    featureHighlight: "性格卡踩雷提醒 + 流程圖自動建議節點",
    takeaway: "戶外婚禮真的不能只考慮浪漫，要考慮 100 種會出包的情況。",
    tone: "gold",
    isReal: false,
  },
  {
    couple: "綺真 & 凱文",
    personalityKey: "destination",
    region: "京都 + 台北補請",
    weddingMonth: "11 月（海外）／ 1 月（補請）",
    emoji: "✈️",
    story:
      "京都辦小型海外婚禮，回台北再補請。最頭痛的是兩場活動要分開規劃 — 賓客名單、預算、時程都得拆開算。系統的兩階段時間軸幫了大忙，沒有重複填名單。",
    featureHighlight: "雙場活動分軌規劃 — 賓客名單與預算獨立計算",
    takeaway: "海外婚禮要做雙倍計劃，但有對的工具就少一半的混亂。",
    tone: "jade",
    isReal: false,
  },
];

export function scenariosForArchetype(key: PersonalityKey): Scenario[] {
  return SCENARIOS.filter((s) => s.personalityKey === key);
}

/**
 * Pick the display stories: real testimonials first (when 3+ approved exist),
 * otherwise the fictional fallback. Cached for 1 hour via `revalidate` on the
 * caller; this function itself just queries.
 */
export async function getDisplayStories(): Promise<Scenario[]> {
  try {
    const approved = await prisma.testimonial.findMany({
      where: { isApproved: true },
      orderBy: { approvedAt: "desc" },
      take: 8,
    });
    if (approved.length >= 3) {
      return approved.map((t) => ({
        couple: t.coupleLabel,
        personalityKey: (t.personalityKey ?? "minimal_modern") as PersonalityKey,
        region: t.region ?? "",
        weddingMonth: t.weddingMonth ?? "",
        emoji: t.emoji,
        story: t.story,
        featureHighlight: t.featureHighlight,
        takeaway: t.takeaway ?? "",
        tone: (t.tone as Scenario["tone"]) ?? "rouge",
        isReal: true,
      }));
    }
  } catch {
    // DB unreachable during build / migrations → fall back to scenarios.
  }
  return SCENARIOS;
}
