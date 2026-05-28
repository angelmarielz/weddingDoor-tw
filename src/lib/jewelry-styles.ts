/**
 * Jewelry style quiz + brand recommendations.
 *
 * Pure data, no React. Used by:
 *  - /jewelry-style (quiz)
 *  - /jewelry-style/result/[styleKey] (result page with brand grid)
 *
 * Brand data is intentionally text-only (no logos) to avoid trademark / IP
 * issues. Each brand entry is a short editorial description, not a marketing
 * pitch.
 */

export type StyleKey =
  | "classic"     // 經典優雅
  | "modern"      // 簡約現代
  | "vintage"     // 復古浪漫
  | "luxe"        // 奢華貴氣
  | "individual"  // 個性獨特
  | "oriental";   // 東方意境

export interface StyleArchetype {
  key: StyleKey;
  emoji: string;
  title: string;
  /** Short blurb used on result card */
  blurb: string;
  /** 4 keyword chips that describe the style */
  keywords: string[];
  /** Estimated price range in NT$ for "entry-level engagement ring" */
  entryBudgetTwd: [number, number];
  /** Visual accent — must match the design system */
  tone: "rouge" | "plum" | "gold" | "jade";
}

export const STYLE_ARCHETYPES: Record<StyleKey, StyleArchetype> = {
  classic: {
    key: "classic",
    emoji: "✦",
    title: "經典優雅派",
    blurb:
      "時間是你們最好的盟友。重視傳承、品牌歷史、絕對對稱。不追流行，但選的每一件都能傳給下一代。",
    keywords: ["六爪鑲", "圓鑽", "鉑金", "百年品牌"],
    entryBudgetTwd: [200_000, 800_000],
    tone: "rouge",
  },
  modern: {
    key: "modern",
    emoji: "◆",
    title: "簡約現代派",
    blurb:
      "Less is more。乾淨線條、低調金屬、不喧嘩的細節。在意設計師概念勝過品牌名氣。",
    keywords: ["包鑲", "幾何線條", "黃金", "設計師款"],
    entryBudgetTwd: [80_000, 400_000],
    tone: "plum",
  },
  vintage: {
    key: "vintage",
    emoji: "❀",
    title: "復古浪漫派",
    blurb:
      "Art Deco、米拉諾、Belle Époque — 你愛舊時代的工藝細節。Halo、雕花、米拉諾編織都讓你心動。",
    keywords: ["Halo 光環", "雕花", "玫瑰金", "Art Deco"],
    entryBudgetTwd: [150_000, 600_000],
    tone: "plum",
  },
  luxe: {
    key: "luxe",
    emoji: "✧",
    title: "奢華貴氣派",
    blurb:
      "預算不是首要考量，存在感才是。大克拉、滿天星、頂級珠寶屋。婚戒等於收藏品。",
    keywords: ["3 克拉+", "Pavé 微鑲", "Triple Ex", "高珠寶線"],
    entryBudgetTwd: [800_000, 5_000_000],
    tone: "gold",
  },
  individual: {
    key: "individual",
    emoji: "✺",
    title: "個性獨特派",
    blurb:
      "規則是用來打破的。彩鑽、不對稱、雙金屬、雕塑感設計。要的是「沒有第二對」。",
    keywords: ["彩鑽", "不對稱", "雙金屬", "設計師獨家"],
    entryBudgetTwd: [120_000, 600_000],
    tone: "jade",
  },
  oriental: {
    key: "oriental",
    emoji: "☉",
    title: "東方意境派",
    blurb:
      "珍珠、翡翠、東方設計語彙。日本、香港、台灣本土品牌的細膩工藝吸引你。",
    keywords: ["珍珠", "翡翠", "東方設計", "亞洲品牌"],
    entryBudgetTwd: [60_000, 500_000],
    tone: "jade",
  },
};

/* ─── 測驗題目 ─── */

export interface StyleQuestion {
  id: string;
  prompt: string;
  /** Optional hint why we ask. */
  why?: string;
  options: {
    label: string;
    /** Vote count for each style. We sum them up at the end. */
    votes: Partial<Record<StyleKey, number>>;
  }[];
}

export const STYLE_QUESTIONS: StyleQuestion[] = [
  {
    id: "element",
    prompt: "婚戒上最吸引你的元素是？",
    why: "你的視覺偏好。",
    options: [
      { label: "極簡的線條 — 越乾淨越好", votes: { modern: 3, individual: 1 } },
      { label: "細緻的雕花、藤蔓、米拉諾", votes: { vintage: 3, oriental: 1 } },
      { label: "燦爛閃耀、滿天星", votes: { luxe: 3, classic: 1 } },
      { label: "不對稱、看起來「不一樣」的設計", votes: { individual: 3 } },
    ],
  },
  {
    id: "setting",
    prompt: "鑲嵌方式你偏好哪一種？",
    options: [
      { label: "單顆主鑽 + 經典爪鑲", votes: { classic: 3, modern: 1 } },
      { label: "主鑽 + 周圍小鑽（Halo）", votes: { vintage: 3, luxe: 1 } },
      { label: "整個戒環都是排鑽（Eternity 風）", votes: { luxe: 3 } },
      { label: "包鑲、看不見爪子", votes: { modern: 3, individual: 1 } },
    ],
  },
  {
    id: "metal",
    prompt: "金屬色你會選？",
    options: [
      { label: "鉑金 / 白 K 金 — 中性百搭", votes: { classic: 2, modern: 2 } },
      { label: "黃 K 金 — 溫暖經典", votes: { vintage: 2, oriental: 2 } },
      { label: "玫瑰金 — 浪漫柔和", votes: { vintage: 3 } },
      { label: "雙色或多色金屬組合", votes: { individual: 3, luxe: 1 } },
    ],
  },
  {
    id: "shank",
    prompt: "戒環細節呢？",
    options: [
      { label: "純素環，完全沒有裝飾", votes: { modern: 3, classic: 1 } },
      { label: "細排鑽戒環", votes: { luxe: 2, vintage: 1 } },
      { label: "細緻雕花戒環", votes: { vintage: 3, oriental: 1 } },
      { label: "扭曲、編織、雙環交錯", votes: { individual: 3 } },
    ],
  },
  {
    id: "vibe",
    prompt: "你希望被形容成？",
    options: [
      { label: "經典而優雅", votes: { classic: 3 } },
      { label: "現代而冷靜", votes: { modern: 3 } },
      { label: "浪漫而懷舊", votes: { vintage: 3 } },
      { label: "獨特而難以複製", votes: { individual: 3, luxe: 1 } },
      { label: "雍容而貴氣", votes: { luxe: 3 } },
      { label: "細膩而東方", votes: { oriental: 3 } },
    ],
  },
  {
    id: "budget",
    prompt: "婚戒單支預算大概？",
    why: "影響我們推薦的品牌組合。",
    options: [
      { label: "10 萬以內", votes: { modern: 2, individual: 2, oriental: 1 } },
      { label: "10-30 萬", votes: { modern: 1, vintage: 1, individual: 1, oriental: 1 } },
      { label: "30-80 萬", votes: { classic: 2, vintage: 1, individual: 1 } },
      { label: "80 萬以上", votes: { luxe: 3, classic: 1 } },
    ],
  },
];

/** Score answers and return the winning style key. */
export function calculateStyle(
  answers: Record<string, number>,
): StyleKey {
  const scores: Record<StyleKey, number> = {
    classic: 0,
    modern: 0,
    vintage: 0,
    luxe: 0,
    individual: 0,
    oriental: 0,
  };
  for (const q of STYLE_QUESTIONS) {
    const idx = answers[q.id];
    if (idx === undefined) continue;
    const opt = q.options[idx];
    if (!opt) continue;
    for (const [k, v] of Object.entries(opt.votes)) {
      scores[k as StyleKey] += v;
    }
  }
  let best: StyleKey = "classic";
  let bestScore = -1;
  // Ties broken by enum order (classic → modern → vintage → luxe → individual → oriental)
  const order: StyleKey[] = ["classic", "modern", "vintage", "luxe", "individual", "oriental"];
  for (const k of order) {
    if (scores[k] > bestScore) {
      best = k;
      bestScore = scores[k];
    }
  }
  return best;
}

/* ─── 品牌推薦 ─── */

export interface Brand {
  /** URL-safe slug, lowercase, hyphen-separated. Stable across renames. */
  slug: string;
  name: string;
  /** Country / heritage */
  origin: string;
  /** Founded year */
  since: number;
  /** Short editorial description — keep neutral, no marketing fluff */
  blurb: string;
  /** Why it fits this style */
  fitFor: StyleKey[];
  /** Tier: $ / $$ / $$$ / $$$$ / $$$$$ */
  tier: 1 | 2 | 3 | 4 | 5;
  /** Notable signature line */
  signature: string;
  /** Whether they have Taiwan boutique */
  twPresence: "boutique" | "department" | "online" | "none";
  /** Optional extended editorial fields (rendered on detail page) */
  legacy?: string;
  /** 3-5 short bullet points about distinctive features */
  whyChoose?: string[];
  /** Notable historical / cultural references — public info only, no endorsements */
  notable?: string;
}

export const BRANDS: Brand[] = [
  /* CLASSIC */
  {
    slug: "tiffany",
    name: "Tiffany & Co.",
    origin: "美國",
    since: 1837,
    blurb: "六爪鑲的發明者。Tiffany Setting 是「訂婚戒」的視覺原型。",
    fitFor: ["classic"],
    tier: 4,
    signature: "Tiffany Setting / Tiffany True",
    twPresence: "boutique",
    legacy:
      "1837 年由 Charles Lewis Tiffany 創立於紐約。1886 年發明的「Tiffany Setting」 (六爪鑲) 把鑽石高高托起讓光線最大化，定義了現代訂婚戒的視覺語言。1961 年電影《第凡內早餐》讓品牌名聲達到流行文化高峰。2021 年被 LVMH 收購。",
    whyChoose: [
      "六爪鑲的發明者，最經典的訂婚戒視覺",
      "Tiffany Blue 包裝本身就是符號",
      "保證 buy-back 政策，未來可加值更換",
      "全球 300+ 門市，台灣 6 間專櫃",
    ],
    notable:
      "1961 年電影《第凡內早餐》讓 Tiffany 成為流行文化符號。2021 年被 LVMH 集團以 158 億美元收購。",
  },
  {
    slug: "cartier",
    name: "Cartier",
    origin: "法國",
    since: 1847,
    blurb: "「珠寶商之王」。Love 系列和 Trinity 三環設計是經典中的經典。",
    fitFor: ["classic", "luxe"],
    tier: 5,
    signature: "Solitaire 1895 / Love Ring",
    twPresence: "boutique",
  },
  {
    slug: "harry-winston",
    name: "Harry Winston",
    origin: "美國",
    since: 1932,
    blurb: "「鑽石之王」。大克拉、頂級顏色淨度，是高珠寶線的代名詞。",
    fitFor: ["classic", "luxe"],
    tier: 5,
    signature: "HW Logo Ring / Classic Winston",
    twPresence: "boutique",
  },
  {
    slug: "mikimoto",
    name: "Mikimoto",
    origin: "日本",
    since: 1893,
    blurb: "「珍珠之王」。發明養殖珍珠。鑽石線同樣精準保守。",
    fitFor: ["classic", "oriental"],
    tier: 4,
    signature: "Akoya 珍珠系列 / Diamond Heritage",
    twPresence: "boutique",
  },

  /* MODERN */
  {
    slug: "forevermark",
    name: "De Beers Forevermark",
    origin: "英國",
    since: 1888,
    blurb: "全球鑽石供應鏈源頭。Forevermark 是該集團的「可追溯來源」現代線。",
    fitFor: ["modern", "classic"],
    tier: 4,
    signature: "Forevermark Setting / Avaanti",
    twPresence: "department",
  },
  {
    slug: "bvlgari",
    name: "Bvlgari",
    origin: "義大利",
    since: 1884,
    blurb: "義式設計語彙。B.zero1 是現代主義的標誌作品。",
    fitFor: ["modern", "luxe"],
    tier: 5,
    signature: "B.zero1 / Serpenti",
    twPresence: "boutique",
  },
  {
    slug: "niessing",
    name: "Niessing",
    origin: "德國",
    since: 1873,
    blurb: "張力鑲 (Tension Setting) 的開創者。鑽石彷彿浮在空中。",
    fitFor: ["modern", "individual"],
    tier: 3,
    signature: "Niessing Tension Ring",
    twPresence: "online",
  },
  {
    slug: "lin-shiao-tung",
    name: "林曉同 Lin Shiao-Tung",
    origin: "台灣",
    since: 2002,
    blurb: "台灣設計師品牌。極簡線條、東方水墨意境、價格友善。",
    fitFor: ["modern", "oriental"],
    tier: 2,
    signature: "心相系列 / 水墨刻紋",
    twPresence: "boutique",
  },

  /* VINTAGE */
  {
    slug: "buccellati",
    name: "Buccellati",
    origin: "義大利",
    since: 1919,
    blurb: "米拉諾雕花工藝的代表。每件作品都像文藝復興雕塑。",
    fitFor: ["vintage", "luxe"],
    tier: 5,
    signature: "Rigato 米拉諾雕花 / Macri",
    twPresence: "boutique",
  },
  {
    slug: "chaumet",
    name: "Chaumet",
    origin: "法國",
    since: 1780,
    blurb: "皇室御用品牌，拿破崙加冕珠寶的製作者。Tiara 王冠系列著名。",
    fitFor: ["vintage", "luxe"],
    tier: 5,
    signature: "Joséphine / Bee my Love",
    twPresence: "boutique",
  },
  {
    slug: "chaumet-liens",
    name: "Chaumet Liens",
    origin: "法國",
    since: 1780,
    blurb: "Chaumet 的較親民訂婚線。Liens 系列為當代復古浪漫的代表。",
    fitFor: ["vintage"],
    tier: 4,
    signature: "Liens d'Amour",
    twPresence: "boutique",
  },
  {
    slug: "boucheron",
    name: "Boucheron",
    origin: "法國",
    since: 1858,
    blurb: "Vendôme 廣場珠寶老店之一。Quatre 四款交織戒環有強烈裝飾藝術風格。",
    fitFor: ["vintage", "individual"],
    tier: 5,
    signature: "Quatre / Serpent Bohème",
    twPresence: "boutique",
  },

  /* LUXE */
  {
    slug: "graff",
    name: "Graff",
    origin: "英國",
    since: 1953,
    blurb: "「彩鑽之王」。粉鑽、藍鑽的頂級收藏。",
    fitFor: ["luxe", "individual"],
    tier: 5,
    signature: "Graff Pink / Promise",
    twPresence: "online",
  },
  {
    slug: "vca",
    name: "Van Cleef & Arpels",
    origin: "法國",
    since: 1906,
    blurb: "魔幻工藝、Alhambra 四葉幸運草。「神祕鑲嵌」是專利。",
    fitFor: ["luxe", "vintage"],
    tier: 5,
    signature: "Alhambra / Mystery Setting",
    twPresence: "boutique",
  },
  {
    slug: "chopard",
    name: "Chopard",
    origin: "瑞士",
    since: 1860,
    blurb: "Happy Diamonds 飄浮鑽石技術。坎城電影節合作多年。",
    fitFor: ["luxe"],
    tier: 4,
    signature: "Happy Diamonds / IceCube",
    twPresence: "boutique",
  },

  /* INDIVIDUAL */
  {
    slug: "repossi",
    name: "Repossi",
    origin: "義大利 → 法國",
    since: 1920,
    blurb: "巴黎當代珠寶。耳骨夾、單耳獨戴的時尚標誌。",
    fitFor: ["individual", "modern"],
    tier: 3,
    signature: "Berbère 耳骨夾 / Antifer",
    twPresence: "online",
  },
  {
    slug: "vania-leles",
    name: "Vania Leles",
    origin: "英國",
    since: 2011,
    blurb: "非洲彩鑽專家，每件作品都有溯源故事。獨立珠寶屋。",
    fitFor: ["individual", "luxe"],
    tier: 4,
    signature: "Avem 系列",
    twPresence: "online",
  },
  {
    slug: "hum",
    name: "Hum",
    origin: "韓國",
    since: 2013,
    blurb: "極簡 unisex 線條，韓系設計師代表。性別中立珠寶。",
    fitFor: ["individual", "modern"],
    tier: 2,
    signature: "Hum Symbol Ring",
    twPresence: "online",
  },
  {
    slug: "jing-hua-wen-wan",
    name: "鏡花文翫",
    origin: "台灣",
    since: 2014,
    blurb: "台灣設計師品牌。結合琉璃、古玉、現代金工。",
    fitFor: ["individual", "oriental"],
    tier: 2,
    signature: "琉璃系列",
    twPresence: "boutique",
  },

  /* ORIENTAL */
  {
    slug: "tasaki",
    name: "Tasaki",
    origin: "日本",
    since: 1954,
    blurb: "日本珍珠工藝集大成。Balance 系列融合現代與東方。",
    fitFor: ["oriental", "modern"],
    tier: 3,
    signature: "Balance / Refined Rebellion",
    twPresence: "boutique",
  },
  {
    slug: "chow-tai-fook",
    name: "周大福 Chow Tai Fook",
    origin: "香港",
    since: 1929,
    blurb: "華人圈最大珠寶集團。傳統黃金、現代鑽石產品線完整。",
    fitFor: ["oriental"],
    tier: 2,
    signature: "T-Mark / Soinlove",
    twPresence: "boutique",
  },
  {
    slug: "chow-sang-sang",
    name: "點睛品 Chow Sang Sang",
    origin: "香港",
    since: 1934,
    blurb: "周生生集團子品牌。Infini Love Diamond 全球可追溯。",
    fitFor: ["oriental", "modern"],
    tier: 2,
    signature: "Infini Love / Cnc 純銀",
    twPresence: "boutique",
  },
  {
    slug: "tasaki-ginza",
    name: "銀座田崎 Tasaki Ginza",
    origin: "日本",
    since: 1954,
    blurb: "Tasaki 銀座本店線。極致工藝、限量設計。",
    fitFor: ["oriental", "luxe"],
    tier: 4,
    signature: "Atelier Tasaki",
    twPresence: "online",
  },
];

export function brandsForStyle(key: StyleKey): Brand[] {
  return BRANDS.filter((b) => b.fitFor.includes(key))
    .sort((a, b) => a.tier - b.tier);
}

export function tierLabel(tier: 1 | 2 | 3 | 4 | 5): string {
  return "$".repeat(tier);
}

export function presenceLabel(p: Brand["twPresence"]): string {
  switch (p) {
    case "boutique": return "📍 台灣專櫃";
    case "department": return "🏬 百貨";
    case "online": return "💻 線上";
    case "none": return "✈️ 需海外";
  }
}
