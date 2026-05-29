/**
 * Diamond knowledge data — pure TypeScript, no React.
 *
 * All content lives in static structures so that:
 *  - The /learn/diamond page can render fully server-side (no DB, no API).
 *  - Next.js can mark the route as `revalidate = false` → static export.
 *  - Client bundles stay tiny: only one small island for the carat slider.
 */

/* ─── 4C ────────────────────────────────────────────────── */

export type CKey = "carat" | "clarity" | "color" | "cut";

export interface CCard {
  key: CKey;
  title: string;
  emoji: string;
  tagline: string;
  /** What it actually measures */
  what: string;
  /** Why it matters / how to spend */
  how: string;
  /** Sweet-spot recommendation */
  sweetSpot: string;
  /** Common mistake / scam to avoid */
  watchout: string;
  tone: "rouge" | "plum" | "gold" | "jade";
}

export const FOUR_C: CCard[] = [
  {
    key: "carat",
    title: "Carat 克拉",
    emoji: "⚖️",
    tagline: "克拉是重量，不是大小",
    what:
      "1 克拉 = 0.2 公克。同樣克拉、不同形狀，視覺大小可以差到 20%。",
    how:
      "預算有限時，挑 0.9 克拉的鑽石而不是 1.0 — 價差可以到 30%，但肉眼看不出來。「破百點」的克拉數會有溢價，避開整數點。",
    sweetSpot: "0.5 ~ 0.7 克拉是台灣新人最常選的甜蜜點。",
    watchout: "店家報「30 分」「50 分」其實就是 0.3 / 0.5 克拉。",
    tone: "gold",
  },
  {
    key: "clarity",
    title: "Clarity 淨度",
    emoji: "🔬",
    tagline: "肉眼看不見的差距值得多花錢嗎？",
    what:
      "鑽石內部含的「內含物」多寡。從 FL（完美無瑕）到 I3（明顯瑕疵）共 11 級。",
    how:
      "VS1 / VS2 是肉眼看不見的甜蜜點。FL / IF / VVS 都是「放大鏡才看得到」的差距 — 多花錢的價值有限。",
    sweetSpot: "VS1 或 VS2 — 看起來完美，但便宜 30-50%。",
    watchout: "I 等級（SI 之後）內含物開始用肉眼可見，避開。",
    tone: "plum",
  },
  {
    key: "color",
    title: "Color 顏色",
    emoji: "🌈",
    tagline: "D 是最白，往後越來越黃",
    what:
      "鑽石顏色從 D（完全無色）到 Z（淡黃色）共 23 級。每跳一級價格約差 10-15%。",
    how:
      "D-F 是「無色」，G-J 是「near colorless」 — 鑲在金屬上後肉眼幾乎沒差。",
    sweetSpot: "G / H — 比 D 便宜 25-30%，鑲好後看起來一樣白。",
    watchout: "螢光反應 (Fluorescence) 太強的鑽石在日光下看起來會「霧」。",
    tone: "rouge",
  },
  {
    key: "cut",
    title: "Cut 車工",
    emoji: "✨",
    tagline: "4C 中最重要的一個",
    what:
      "鑽石的切割角度、比例、對稱性。決定了「閃不閃」。",
    how:
      "Excellent (Ex) 是必須，Very Good 也可以接受。Good 以下會明顯「死掉」 — 即使其他 3C 再好也救不回來。",
    sweetSpot: "Triple Excellent (3Ex) — 車工、對稱、拋光全部 Excellent。",
    watchout: "Cut 是 4C 中**唯一可以人為控制**的，店家壓 Cut 等級來壓價是常見手段。",
    tone: "jade",
  },
];

/* ─── Carat 視覺對照 ─── */

export const CARAT_VISUAL: { carat: number; diameterMm: number; label: string }[] = [
  { carat: 0.25, diameterMm: 4.1, label: "0.25 ct" },
  { carat: 0.30, diameterMm: 4.3, label: "0.30 ct" },
  { carat: 0.50, diameterMm: 5.2, label: "0.50 ct" },
  { carat: 0.70, diameterMm: 5.8, label: "0.70 ct" },
  { carat: 1.00, diameterMm: 6.5, label: "1.00 ct" },
  { carat: 1.50, diameterMm: 7.4, label: "1.50 ct" },
  { carat: 2.00, diameterMm: 8.2, label: "2.00 ct" },
  { carat: 3.00, diameterMm: 9.4, label: "3.00 ct" },
];

/* ─── 形狀 ─── */

export interface DiamondShape {
  key: string;
  name: string;
  /** Stable SVG path for the shape outline (centered at 50,50, ~80x80 bbox) */
  svgPath: string;
  /** Brief personality */
  personality: string;
  /** Hand types this shape flatters */
  flatters: string;
  /** Brilliance level 1-5 */
  brilliance: number;
  /** Approximate market share among engagement rings, % */
  popularityPct: number;
  /** Best paired setting */
  pairedSetting: string;
  /** Optional real photo from Unsplash. See src/lib/photo-credit.ts */
  photo?: import("./photo-credit").PhotoCredit;
}

export const DIAMOND_SHAPES: DiamondShape[] = [
  {
    key: "round",
    name: "圓形 Round Brilliant",
    svgPath: "M50,10 a40,40 0 1,0 0.001,0",
    personality: "最閃、最保值、最不容易出錯。所有 cut 中折射最完美，58 個切面是工業標準。",
    flatters: "適合所有手型，是安全選擇。",
    brilliance: 5,
    popularityPct: 60,
    pairedSetting: "經典爪鑲（4 爪或 6 爪）",
    photo: {
      source: "unsplash",
      photoId: "photo-1605100804763-247f67b3557e",
    },
  },
  {
    key: "oval",
    name: "橢圓 Oval",
    svgPath: "M50,10 a25,40 0 1,0 0.001,0",
    personality: "拉長視覺，看起來比實際克拉大 10-15%。獨特但不過度。",
    flatters: "短手指、寬手掌 — 視覺拉長手型。",
    brilliance: 4,
    popularityPct: 12,
    pairedSetting: "東西向爪鑲（橫向擺放）",
    photo: {
      source: "unsplash",
      photoId: "photo-1603561591411-07134e71a2a9",
    },
  },
  {
    key: "princess",
    name: "公主方 Princess",
    svgPath: "M14,14 H86 V86 H14 Z",
    personality: "銳利俐落的現代感。是圓形之外最閃的選擇。",
    flatters: "細長手指。",
    brilliance: 4,
    popularityPct: 8,
    pairedSetting: "V 形爪鑲（保護尖角）",
  },
  {
    key: "cushion",
    name: "枕型 Cushion",
    svgPath: "M22,14 H78 C82,14 86,18 86,22 V78 C86,82 82,86 78,86 H22 C18,86 14,82 14,78 V22 C14,18 18,14 22,14 Z",
    personality: "復古浪漫，圓潤的方形。近年最流行的 vintage 風格。",
    flatters: "幾乎所有手型，特別搭配 halo 鑲嵌。",
    brilliance: 4,
    popularityPct: 6,
    pairedSetting: "Halo 鑲嵌（周圍小鑽包圍）",
  },
  {
    key: "pear",
    name: "梨形 Pear",
    svgPath: "M50,10 C30,30 25,55 30,75 C35,90 65,90 70,75 C75,55 70,30 50,10 Z",
    personality: "不對稱獨特，尖端朝上戴顯瘦。需要找對戒型。",
    flatters: "短手指 — 拉長視覺。",
    brilliance: 3,
    popularityPct: 5,
    pairedSetting: "5 爪鑲（含尖端保護）",
  },
  {
    key: "marquise",
    name: "馬眼 Marquise",
    svgPath: "M50,10 C70,30 70,70 50,90 C30,70 30,30 50,10 Z",
    personality: "拉長視覺，最大化克拉感 — 同樣克拉看起來最大。",
    flatters: "圓潤手型、短手指。",
    brilliance: 3,
    popularityPct: 3,
    pairedSetting: "雙端 V 形爪鑲",
  },
  {
    key: "emerald",
    name: "祖母綠 Emerald",
    svgPath: "M22,18 H78 V82 H22 Z M28,24 H72 V76 H28 Z",
    personality: "乾淨內斂，「光學迷宮」效果（Hall of Mirrors）。淨度要求高。",
    flatters: "細長手指 — 經典 Art Deco 風格。",
    brilliance: 2,
    popularityPct: 3,
    pairedSetting: "包鑲 (Bezel) 或四爪",
  },
  {
    key: "radiant",
    name: "雷地恩 Radiant",
    svgPath: "M30,14 H70 L86,30 V70 L70,86 H30 L14,70 V30 Z",
    personality: "祖母綠的形狀 + 公主方的閃度。最近的 underrated 選擇。",
    flatters: "幾乎所有手型。",
    brilliance: 4,
    popularityPct: 2,
    pairedSetting: "雙端 V 形爪鑲",
  },
];

/* ─── 鑲嵌 ─── */

export interface SettingType {
  key: string;
  name: string;
  emoji: string;
  description: string;
  pros: string[];
  cons: string[];
  bestFor: string;
}

export const SETTING_TYPES: SettingType[] = [
  {
    key: "prong",
    name: "爪鑲 Prong",
    emoji: "👑",
    description: "用 4-6 根金屬爪固定主鑽。最經典、最閃 — 因為金屬擋住的面積最小。",
    pros: ["光線最大化", "視覺上鑽石看起來更大", "經典不退流行"],
    cons: ["爪子容易勾衣服", "爪子鬆掉時鑽石可能掉"],
    bestFor: "所有形狀、追求最大閃度的人",
  },
  {
    key: "bezel",
    name: "包鑲 Bezel",
    emoji: "🛡️",
    description: "金屬完全包覆鑽石邊緣。安全、現代簡約。",
    pros: ["最安全，鑽石不會掉", "不勾衣服", "現代風格"],
    cons: ["看起來鑽石小一點", "閃度略降"],
    bestFor: "活動量大的人、極簡風格、運動員",
  },
  {
    key: "channel",
    name: "槽鑲 Channel",
    emoji: "📏",
    description: "排鑽嵌在兩條金屬軌道中間，常用於戒環上的配鑽。",
    pros: ["鑽石排列整齊", "戒指側面看也閃"],
    cons: ["排鑽會卡灰塵", "難維修"],
    bestFor: "戒環上的小鑽、永恆戒（Eternity）",
  },
  {
    key: "pave",
    name: "微鑲 Pavé",
    emoji: "✨",
    description: "鑽石緊密排列像鋪滿，用極小的金屬釘固定。「滿天星」效果。",
    pros: ["奢華閃耀", "視覺上主鑽更大"],
    cons: ["小鑽容易掉", "難清潔"],
    bestFor: "Halo 鑲嵌、追求最大閃度",
  },
  {
    key: "halo",
    name: "Halo 光環鑲",
    emoji: "🌟",
    description: "主鑽周圍鑲一圈小鑽。視覺上把主鑽變大 30-50%。",
    pros: ["「假大」效果驚人", "預算友善的奢華感"],
    cons: ["維護成本高", "需要定期檢查小鑽"],
    bestFor: "預算有限但想要奢華感、復古風",
  },
  {
    key: "tension",
    name: "張力鑲 Tension",
    emoji: "⚡",
    description: "鑽石看起來「浮」在金屬之間，沒有可見的爪。極現代。",
    pros: ["最現代的設計", "戴起來輕盈"],
    cons: ["極難改尺寸", "工藝難度高"],
    bestFor: "極簡現代派、不打算改戒圍",
  },
];

/* ─── 預算行情（NT$，2024-2026 台灣常見落點）─── */

export interface BudgetRow {
  carat: number;
  /** [entry, mid, high] in NT$ */
  rangeTwd: [number, number, number];
}

export const DIAMOND_BUDGET_TABLE: BudgetRow[] = [
  { carat: 0.30, rangeTwd: [30_000,   55_000,   90_000] },
  { carat: 0.50, rangeTwd: [70_000,   130_000,  220_000] },
  { carat: 0.70, rangeTwd: [130_000,  220_000,  380_000] },
  { carat: 1.00, rangeTwd: [260_000,  480_000,  900_000] },
  { carat: 1.50, rangeTwd: [550_000,  950_000,  1_800_000] },
  { carat: 2.00, rangeTwd: [1_100_000, 1_800_000, 3_500_000] },
];

/** Get a NT$ band for a given carat, interpolated to the closest table row. */
export function priceFor(carat: number, tier: 0 | 1 | 2 = 1): [number, number] {
  const sorted = [...DIAMOND_BUDGET_TABLE].sort(
    (a, b) => Math.abs(a.carat - carat) - Math.abs(b.carat - carat),
  );
  const closest = sorted[0];
  const mid = closest.rangeTwd[tier];
  return [Math.round(mid * 0.85), Math.round(mid * 1.15)];
}

/* ─── 冷知識（首頁角落彩蛋）─── */

export const DIAMOND_TRIVIA: string[] = [
  "鑽石其實有 96 種螢光反應，最常見的是藍色 — 但太強會讓鑽石看起來「霧」。",
  "全球第一顆人工鑽石在 1954 年由 GE 製成，但商業化等了 50 年。",
  "「鑽石恆久遠」是 1947 年 De Beers 的廣告詞，發明了訂婚鑽石的整個傳統。",
  "印度是鑽石切割中心 — 全球 90% 的小鑽都在印度蘇拉特切割。",
  "0.99 克拉和 1.00 克拉的價差可以到 30%，只因為過了整數點。",
  "Tiffany 在 1886 年發明了現在最經典的「六爪鑲」（Tiffany Setting）。",
  "鑽石是地球上**最硬**的天然物質，但脆性也大 — 用錘子可以敲碎。",
  "30 分（0.30 克拉）以下的「小鑽」其實多數來自實驗室合成，肉眼分不出來。",
];
