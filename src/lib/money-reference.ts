/**
 * 地區別婚禮行情參考表 — hardcoded reference data.
 *
 * Source: aggregated public surveys + 2024 community polls, rounded to
 * round numbers. Values intentionally conservative so the UI never claims
 * "你應該包 X 元" with confidence. Always presented as「參考區間」.
 *
 * Used by:
 *  - /reference/red-envelope public page (SEO)
 *  - /p/[token]/budget side card linking to the reference
 */

export type Region = "TW" | "HK" | "SGMY" | "NA";

export const REGIONS: { key: Region; label: string; currency: string; flag: string }[] = [
  { key: "TW",   label: "台灣",            currency: "TWD", flag: "🇹🇼" },
  { key: "HK",   label: "香港 / 澳門",     currency: "HKD", flag: "🇭🇰" },
  { key: "SGMY", label: "新加坡 / 馬來西亞", currency: "SGD/MYR", flag: "🇸🇬" },
  { key: "NA",   label: "北美華人",        currency: "USD/CAD", flag: "🇺🇸" },
];

export interface MoneyBand {
  min: number;
  max: number;
  /** Optional contextual note */
  note?: string;
}

/* ─── 紅包行情（包給新人，以人為單位）─────────────────────────── */
// 「同事」「普通朋友」 等是站在來賓的角度，金額是來賓包給新人。

export interface RedEnvelopeRow {
  relation: string;
  emoji: string;
  /** When venue level matters (北部 / 中南部 / 一般 / 高級) */
  context?: string;
  bandsByRegion: Record<Region, MoneyBand>;
}

export const RED_ENVELOPE_TABLE: RedEnvelopeRow[] = [
  {
    relation: "同事 / 普通朋友",
    emoji: "🧑‍💼",
    context: "中南部 / 一般場地",
    bandsByRegion: {
      TW:   { min: 1600,  max: 2600,   note: "未出席約 1200, 出席 2200 起" },
      HK:   { min: 800,   max: 1200,   note: "出席約 HK$ 800–1000" },
      SGMY: { min: 100,   max: 180,    note: "S$/RM 端視場地" },
      NA:   { min: 100,   max: 200,    note: "USD per person" },
    },
  },
  {
    relation: "同事 / 普通朋友",
    emoji: "🧑‍💼",
    context: "北部 / 五星飯店",
    bandsByRegion: {
      TW:   { min: 2200,  max: 3600 },
      HK:   { min: 1200,  max: 2000 },
      SGMY: { min: 180,   max: 300 },
      NA:   { min: 150,   max: 250 },
    },
  },
  {
    relation: "好朋友",
    emoji: "🤝",
    context: "比照同事再 +20–30%",
    bandsByRegion: {
      TW:   { min: 2600,  max: 4600 },
      HK:   { min: 1500,  max: 2800 },
      SGMY: { min: 200,   max: 400 },
      NA:   { min: 200,   max: 400 },
    },
  },
  {
    relation: "麻吉 / 多年好友",
    emoji: "💞",
    context: "拿來算進禮金本",
    bandsByRegion: {
      TW:   { min: 3600,  max: 6800 },
      HK:   { min: 2000,  max: 5000 },
      SGMY: { min: 300,   max: 600 },
      NA:   { min: 300,   max: 600 },
    },
  },
  {
    relation: "親戚（一般）",
    emoji: "🧓",
    context: "舅舅、阿姨、表哥姐",
    bandsByRegion: {
      TW:   { min: 3600,  max: 6600 },
      HK:   { min: 2000,  max: 5000 },
      SGMY: { min: 300,   max: 600 },
      NA:   { min: 300,   max: 600 },
    },
  },
  {
    relation: "長輩 / 直系親屬",
    emoji: "👴",
    context: "爺爺奶奶、外公外婆、伯叔",
    bandsByRegion: {
      TW:   { min: 6600,  max: 12000 },
      HK:   { min: 5000,  max: 10000 },
      SGMY: { min: 500,   max: 1500 },
      NA:   { min: 500,   max: 1500 },
    },
  },
  {
    relation: "父母（自家）",
    emoji: "❤️",
    context: "通常合包一份大紅包",
    bandsByRegion: {
      TW:   { min: 36000, max: 200000, note: "禮俗 + 心意 + 嫁妝混合" },
      HK:   { min: 20000, max: 100000 },
      SGMY: { min: 3000,  max: 20000 },
      NA:   { min: 3000,  max: 20000 },
    },
  },
];

/* ─── 聘金 / 嫁妝 行情（雙方家庭間）─────────────────────────── */

export interface CustomRow {
  item: string;
  emoji: string;
  desc: string;
  bandsByRegion: Record<Region, MoneyBand>;
}

export const CUSTOMS_TABLE: CustomRow[] = [
  {
    item: "聘金（大聘）",
    emoji: "🧧",
    desc: "傳統大餅錢，現多為象徵性。常見「禮到聘退」之做法。",
    bandsByRegion: {
      TW:   { min: 60000,  max: 360000,  note: "南部習俗較看重，可能更高" },
      HK:   { min: 30000,  max: 200000 },
      SGMY: { min: 5000,   max: 20000 },
      NA:   { min: 2000,   max: 20000,   note: "多為象徵，常退回" },
    },
  },
  {
    item: "聘金（小聘）",
    emoji: "💍",
    desc: "另奉之私房錢，通常為大聘的 1/6 ~ 1/3。",
    bandsByRegion: {
      TW:   { min: 12000,  max: 66000 },
      HK:   { min: 6000,   max: 50000 },
      SGMY: { min: 1000,   max: 5000 },
      NA:   { min: 500,    max: 5000 },
    },
  },
  {
    item: "嫁妝（含金飾現金）",
    emoji: "💎",
    desc: "新娘家準備，常含金飾、現金、被單枕頭等。",
    bandsByRegion: {
      TW:   { min: 36000,  max: 200000 },
      HK:   { min: 20000,  max: 150000 },
      SGMY: { min: 3000,   max: 20000 },
      NA:   { min: 2000,   max: 20000 },
    },
  },
  {
    item: "媒人禮",
    emoji: "👰‍♀️",
    desc: "通常雙方各包，金額相同。",
    bandsByRegion: {
      TW:   { min: 1200,   max: 6000 },
      HK:   { min: 1000,   max: 5000 },
      SGMY: { min: 100,    max: 500 },
      NA:   { min: 100,    max: 500 },
    },
  },
  {
    item: "伴郎伴娘紅包",
    emoji: "💐",
    desc: "送伴娘伴郎，新人各包一份。",
    bandsByRegion: {
      TW:   { min: 1200,   max: 3600 },
      HK:   { min: 800,    max: 2000 },
      SGMY: { min: 100,    max: 300 },
      NA:   { min: 100,    max: 300 },
    },
  },
  {
    item: "工作人員 / 主持人",
    emoji: "🎤",
    desc: "司儀、新祕、招待等。各自一份。",
    bandsByRegion: {
      TW:   { min: 2200,   max: 6600 },
      HK:   { min: 1000,   max: 5000 },
      SGMY: { min: 100,    max: 500 },
      NA:   { min: 100,    max: 500 },
    },
  },
];

/* ─── 總預算結構占比建議 ─────────────────────────── */

export interface BudgetSplitRow {
  category: string;
  emoji: string;
  /** Suggested % of total budget; varies a bit by region. */
  percentByRegion: Record<Region, [number, number]>; // [min, max]
}

export const BUDGET_SPLIT_TABLE: BudgetSplitRow[] = [
  { category: "場地 + 餐飲",  emoji: "🏛", percentByRegion: { TW: [35, 50], HK: [40, 55], SGMY: [40, 55], NA: [40, 55] } },
  { category: "婚紗 + 攝影",  emoji: "📷", percentByRegion: { TW: [12, 20], HK: [10, 18], SGMY: [10, 15], NA: [10, 18] } },
  { category: "造型 + 禮服",  emoji: "👗", percentByRegion: { TW: [5, 10],  HK: [5, 10],  SGMY: [5, 10],  NA: [5, 12] } },
  { category: "婚錄",        emoji: "🎥", percentByRegion: { TW: [3, 8],   HK: [3, 8],   SGMY: [3, 8],   NA: [3, 8] } },
  { category: "喜餅 + 喜帖",  emoji: "🎁", percentByRegion: { TW: [5, 10],  HK: [4, 8],   SGMY: [3, 8],   NA: [3, 7] } },
  { category: "聘金 / 嫁妝",  emoji: "🧧", percentByRegion: { TW: [8, 18],  HK: [6, 15],  SGMY: [5, 12],  NA: [3, 8] } },
  { category: "婚禮顧問",     emoji: "🤵", percentByRegion: { TW: [3, 8],   HK: [3, 8],   SGMY: [2, 6],   NA: [5, 10] } },
  { category: "蜜月旅行",     emoji: "✈️", percentByRegion: { TW: [5, 15],  HK: [8, 18],  SGMY: [8, 15],  NA: [6, 12] } },
  { category: "預備金 (建議)", emoji: "💼", percentByRegion: { TW: [10, 15], HK: [10, 15], SGMY: [10, 15], NA: [10, 15] } },
];

/** Pretty-format a MoneyBand for a region. */
export function formatBand(
  band: MoneyBand,
  region: Region,
): string {
  const currency =
    region === "TW"
      ? "NT$"
      : region === "HK"
        ? "HK$"
        : region === "SGMY"
          ? "S$/RM"
          : "US$";
  const sep = (n: number) => n.toLocaleString("en-US");
  return `${currency} ${sep(band.min)} – ${sep(band.max)}`;
}
