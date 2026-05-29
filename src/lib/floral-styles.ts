/**
 * Floral style quiz + florist recommendations.
 * Same pattern as jewelry-styles.ts / dress-styles.ts.
 */

export type FloralStyleKey =
  | "modern"     // 現代簡約
  | "romantic"   // 浪漫鄉村
  | "vintage"    // 復古華麗
  | "wild"       // 自然野趣
  | "oriental"   // 東方禪意
  | "tropical";  // 戶外熱帶

export interface FloralArchetype {
  key: FloralStyleKey;
  emoji: string;
  title: string;
  blurb: string;
  /** Signature flowers + textures */
  keywords: string[];
  /** Suggested bridal bouquet budget NT$ */
  bouquetBudgetTwd: [number, number];
  tone: "rouge" | "plum" | "gold" | "jade";
  /** Typical venue palette */
  paletteHint: string;
  /** Optional real photo from Unsplash. See src/lib/photo-credit.ts */
  photo?: import("./photo-credit").PhotoCredit;
}

export const FLORAL_ARCHETYPES: Record<FloralStyleKey, FloralArchetype> = {
  modern: {
    key: "modern",
    emoji: "◇",
    title: "現代簡約派",
    blurb:
      "單一花材 × 幾何排列。線條俐落、不過度繁複。少即是多，留白本身就是設計。",
    keywords: ["白玫瑰", "尤加利", "單色系", "幾何結構"],
    bouquetBudgetTwd: [3_000, 8_000],
    tone: "plum",
    paletteHint: "白、奶、墨綠",
    photo: {
      source: "unsplash",
      photoId: "photo-1521543832500-49e69fb2bea2",
    },
  },
  romantic: {
    key: "romantic",
    emoji: "✿",
    title: "浪漫鄉村派",
    blurb:
      "粉色玫瑰、繡球、小蒼蘭層層堆疊。捧花圓潤飽滿，像走進田園歐式婚禮。",
    keywords: ["粉玫瑰", "繡球花", "桔梗", "圓形捧花"],
    bouquetBudgetTwd: [4_000, 10_000],
    tone: "rouge",
    paletteHint: "粉紅、香檳、藕色",
    photo: {
      source: "unsplash",
      photoId: "photo-1487530811176-3780de880c2d",
    },
  },
  vintage: {
    key: "vintage",
    emoji: "❀",
    title: "復古華麗派",
    blurb:
      "深酒紅、勃艮第、芍藥、永生花、乾燥花混搭。Art Deco 或 Belle Époque 的時代感。",
    keywords: ["芍藥 Peony", "深紅玫瑰", "乾燥麥穗", "緞帶飾結"],
    bouquetBudgetTwd: [5_000, 15_000],
    tone: "plum",
    paletteHint: "酒紅、勃艮第、古銅金",
  },
  wild: {
    key: "wild",
    emoji: "🌾",
    title: "自然野趣派",
    blurb:
      "尤加利枝、野燕麥、棉花、迷迭香 — 像剛從花園拿進來的捧花。Boho 風代表。",
    keywords: ["尤加利", "棉花", "野燕麥", "麻繩綁束"],
    bouquetBudgetTwd: [2_500, 7_000],
    tone: "jade",
    paletteHint: "綠、米白、土棕",
  },
  oriental: {
    key: "oriental",
    emoji: "☉",
    title: "東方禪意派",
    blurb:
      "蘭花、櫻枝、菊花、白桃枝。線條至上、留白為美。日式生花與中式禪意的結合。",
    keywords: ["蘭花", "桃枝", "白菊", "竹葉"],
    bouquetBudgetTwd: [3_000, 9_000],
    tone: "jade",
    paletteHint: "白、淺粉、墨綠",
  },
  tropical: {
    key: "tropical",
    emoji: "🌴",
    title: "戶外熱帶派",
    blurb:
      "天堂鳥、火鶴、龜背芋葉、椰子花。鮮豔大膽，適合海邊或熱帶花園婚禮。",
    keywords: ["天堂鳥", "火鶴", "龜背芋葉", "鮮豔對比"],
    bouquetBudgetTwd: [3_500, 9_000],
    tone: "gold",
    paletteHint: "橘紅、檸黃、墨綠",
  },
};

export interface FloralQuestion {
  id: string;
  prompt: string;
  why?: string;
  options: { label: string; votes: Partial<Record<FloralStyleKey, number>> }[];
}

export const FLORAL_QUESTIONS: FloralQuestion[] = [
  {
    id: "venue",
    prompt: "婚禮會場是？",
    why: "場地會嚴重影響花藝選擇。",
    options: [
      { label: "五星飯店宴會廳 / 現代空間", votes: { modern: 2, romantic: 1 } },
      { label: "歐式婚禮會館 / 莊園", votes: { romantic: 3, vintage: 2 } },
      { label: "戶外草坪 / 莊園花園", votes: { wild: 3, romantic: 1 } },
      { label: "中式餐廳 / 文創園區", votes: { oriental: 3 } },
      { label: "海邊 / 熱帶度假村", votes: { tropical: 3 } },
    ],
  },
  {
    id: "color",
    prompt: "你最愛的婚禮主色調？",
    options: [
      { label: "純白 + 奶色 — 乾淨", votes: { modern: 2, oriental: 2 } },
      { label: "粉紅 + 香檳 — 浪漫", votes: { romantic: 3 } },
      { label: "酒紅 + 勃艮第 — 沉穩", votes: { vintage: 3 } },
      { label: "綠 + 棕 + 米白 — 自然", votes: { wild: 3 } },
      { label: "橘 + 黃 + 墨綠 — 鮮豔對比", votes: { tropical: 3 } },
    ],
  },
  {
    id: "bouquet",
    prompt: "你喜歡的捧花外型是？",
    options: [
      { label: "圓形飽滿、層層花瓣", votes: { romantic: 3, vintage: 1 } },
      { label: "緊密幾何、單色系", votes: { modern: 3 } },
      { label: "蓬鬆不對稱、像剛採的", votes: { wild: 3 } },
      { label: "細長垂墜、強調線條", votes: { oriental: 3, modern: 1 } },
      { label: "大膽豔麗、亮色對比", votes: { tropical: 3 } },
    ],
  },
  {
    id: "flower",
    prompt: "你最想用的花材是？",
    options: [
      { label: "玫瑰 / 繡球 — 經典浪漫", votes: { romantic: 3 } },
      { label: "芍藥 / 牡丹 — 華麗", votes: { vintage: 3, romantic: 1 } },
      { label: "尤加利 / 棉花 — 自然", votes: { wild: 3 } },
      { label: "蘭花 / 桃枝 — 東方", votes: { oriental: 3 } },
      { label: "天堂鳥 / 龜背芋 — 熱帶", votes: { tropical: 3 } },
      { label: "白色單一花材 — 極簡", votes: { modern: 3 } },
    ],
  },
  {
    id: "table",
    prompt: "桌花想呈現的感覺？",
    options: [
      { label: "低矮中央花飾 — 不擋視線", votes: { modern: 2, oriental: 2, wild: 1 } },
      { label: "高瓶豐盛花藝 — 戲劇感", votes: { vintage: 3, romantic: 2 } },
      { label: "野花瓶罐散落 — 自然", votes: { wild: 3 } },
      { label: "簡單蘭花一枝 — 禪意", votes: { oriental: 3 } },
      { label: "鮮豔葉材高低混搭", votes: { tropical: 3 } },
    ],
  },
  {
    id: "budget",
    prompt: "整場婚禮花藝預算大概？",
    options: [
      { label: "3 萬以內", votes: { modern: 2, wild: 2, oriental: 1 } },
      { label: "3-8 萬", votes: { modern: 1, romantic: 2, wild: 1, oriental: 1, tropical: 1 } },
      { label: "8-15 萬", votes: { romantic: 2, vintage: 2, tropical: 1 } },
      { label: "15 萬以上", votes: { vintage: 3, romantic: 1 } },
    ],
  },
];

export function calculateFloralStyle(
  answers: Record<string, number>,
): FloralStyleKey {
  const scores: Record<FloralStyleKey, number> = {
    modern: 0, romantic: 0, vintage: 0, wild: 0, oriental: 0, tropical: 0,
  };
  for (const q of FLORAL_QUESTIONS) {
    const idx = answers[q.id];
    if (idx === undefined) continue;
    const opt = q.options[idx];
    if (!opt) continue;
    for (const [k, v] of Object.entries(opt.votes)) {
      scores[k as FloralStyleKey] += v;
    }
  }
  const order: FloralStyleKey[] = ["modern", "romantic", "vintage", "wild", "oriental", "tropical"];
  let best: FloralStyleKey = "modern";
  let bestScore = -1;
  for (const k of order) {
    if (scores[k] > bestScore) {
      best = k;
      bestScore = scores[k];
    }
  }
  return best;
}

/* ─── 花藝工作室推薦 ─── */

export interface Florist {
  slug: string;
  name: string;
  origin: string;
  blurb: string;
  fitFor: FloralStyleKey[];
  tier: 1 | 2 | 3 | 4 | 5;
  signature: string;
  area: string;
}

export const FLORISTS: Florist[] = [
  {
    slug: "wolfberry",
    name: "Wolfberry & Co.",
    origin: "台北",
    blurb: "現代簡約花藝代表。受歐美 minimalist 風格影響，多單一花材高設計感作品。",
    fitFor: ["modern"],
    tier: 4,
    signature: "極簡幾何捧花",
    area: "台北信義",
  },
  {
    slug: "lavender",
    name: "薰衣花房",
    origin: "台北",
    blurb: "浪漫歐式花藝專家。婚宴桌花、新娘捧花、拱門設計都有。性價比高。",
    fitFor: ["romantic", "vintage"],
    tier: 3,
    signature: "圓形飽滿捧花",
    area: "台北大安",
  },
  {
    slug: "petite-fleur",
    name: "Petite Fleur 小花",
    origin: "台北",
    blurb: "輕日系自然風花藝。乾燥花、永生花、進口花材都做。客製化彈性高。",
    fitFor: ["wild", "modern"],
    tier: 2,
    signature: "Boho 自然系",
    area: "台北中山",
  },
  {
    slug: "loft",
    name: "LOFT 花藝",
    origin: "台中",
    blurb: "中部最大婚禮花藝工作室之一。完整婚禮花藝包套服務。",
    fitFor: ["romantic", "modern", "vintage"],
    tier: 3,
    signature: "婚禮全包式花藝",
    area: "台中西區",
  },
  {
    slug: "flo",
    name: "FLO 花職人",
    origin: "高雄",
    blurb: "南台灣花藝設計師品牌。海邊婚禮、熱帶風花藝經驗豐富。",
    fitFor: ["tropical", "wild", "romantic"],
    tier: 3,
    signature: "熱帶 / 海邊婚禮",
    area: "高雄左營",
  },
  {
    slug: "mui",
    name: "MUI 花物",
    origin: "台北",
    blurb: "東方禪意花藝代表。日式生花與中式插花技法，適合中式婚禮、文創場館。",
    fitFor: ["oriental", "modern"],
    tier: 4,
    signature: "日式生花",
    area: "台北永康街",
  },
  {
    slug: "atelier-vert",
    name: "Atelier Vert",
    origin: "台北",
    blurb: "高訂婚禮花藝工作室。預算 20 萬以上的奢華婚禮專屬。",
    fitFor: ["vintage", "romantic"],
    tier: 5,
    signature: "拱門 / 通道大型花藝",
    area: "台北信義",
  },
  {
    slug: "wild-grass",
    name: "野草花",
    origin: "宜蘭",
    blurb: "Boho 與田園風婚禮花藝。戶外、莊園婚禮專長。提供麻繩、乾燥草等天然材料。",
    fitFor: ["wild", "romantic"],
    tier: 2,
    signature: "麻繩 + 乾燥草",
    area: "宜蘭礁溪",
  },
  {
    slug: "kakebana",
    name: "掛花 Kakebana",
    origin: "台北",
    blurb: "現代日式花藝工作室。蘭花、櫻枝、白桃枝為主，極簡禪風。",
    fitFor: ["oriental", "modern"],
    tier: 4,
    signature: "蘭花 + 櫻枝",
    area: "台北東門",
  },
  {
    slug: "rose-garden",
    name: "Rose Garden 玫瑰花園",
    origin: "桃園",
    blurb: "中價位婚禮花藝。歐美玫瑰品種齊全，浪漫粉色系強項。",
    fitFor: ["romantic", "vintage"],
    tier: 2,
    signature: "歐美玫瑰",
    area: "桃園中壢",
  },
  {
    slug: "verde",
    name: "Verde Studio",
    origin: "台北",
    blurb: "葉材 + 綠色系花藝專家。婚禮拱門、長桌花裝飾為招牌。",
    fitFor: ["wild", "modern"],
    tier: 3,
    signature: "葉材長桌花",
    area: "台北中正",
  },
  {
    slug: "blossom",
    name: "Blossom Atelier",
    origin: "新北",
    blurb: "進口花材專家。芍藥、牡丹、繡球當季新鮮空運。客單高。",
    fitFor: ["vintage", "romantic"],
    tier: 4,
    signature: "進口芍藥牡丹",
    area: "新北板橋",
  },
];

export function floristsForStyle(key: FloralStyleKey): Florist[] {
  return FLORISTS.filter((f) => f.fitFor.includes(key)).sort(
    (a, b) => a.tier - b.tier,
  );
}
