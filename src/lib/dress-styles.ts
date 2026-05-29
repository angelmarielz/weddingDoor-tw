/**
 * Dress style quiz + bridal brand recommendations.
 * Same pattern as jewelry-styles.ts. Pure data, no React.
 */

export type DressStyleKey =
  | "princess"   // 公主夢幻
  | "minimal"    // 簡約現代
  | "vintage"    // 復古浪漫
  | "sexy"       // 性感優雅
  | "natural"    // 自然清新
  | "oriental";  // 東方韻味

export interface DressArchetype {
  key: DressStyleKey;
  emoji: string;
  title: string;
  blurb: string;
  /** Silhouette / fabric / detail keywords */
  keywords: string[];
  /** Estimated budget range NT$ for "main 婚紗" (single dress) */
  budgetTwd: [number, number];
  tone: "rouge" | "plum" | "gold" | "jade";
  /** Recommended silhouettes from the glossary */
  recommendedSilhouettes: string[];
  /** Optional real photo from Unsplash. See src/lib/photo-credit.ts */
  photo?: import("./photo-credit").PhotoCredit;
}

export const DRESS_ARCHETYPES: Record<DressStyleKey, DressArchetype> = {
  princess: {
    key: "princess",
    emoji: "👑",
    title: "公主夢幻派",
    blurb:
      "你嚮往的是「進場時所有人倒抽一口氣」的瞬間。蓬蓬裙、緞面、水晶點綴 — 走進婚禮現場像走進童話。",
    keywords: ["蓬蓬裙 Ball Gown", "水晶亮片", "Cathedral 拖尾", "公主袖"],
    budgetTwd: [80_000, 350_000],
    tone: "rouge",
    recommendedSilhouettes: ["蓬蓬裙 Ball Gown", "A-Line 公主裙"],
    photo: {
      source: "unsplash",
      photoId: "photo-1549488497-94b52bddac5d",
    },
  },
  minimal: {
    key: "minimal",
    emoji: "◆",
    title: "簡約現代派",
    blurb:
      "Less is more。乾淨的線條、紮實的剪裁、極少裝飾。一件件絲滑布料就能說話 — 不需要鋪張。",
    keywords: ["緞面 Silk Satin", "A-Line", "無蕾絲", "中性線條"],
    budgetTwd: [60_000, 250_000],
    tone: "plum",
    recommendedSilhouettes: ["A-Line 公主裙", "喇叭裙 Trumpet"],
    photo: {
      source: "unsplash",
      photoId: "photo-1622277430358-f4d134452e2e",
    },
  },
  vintage: {
    key: "vintage",
    emoji: "❀",
    title: "復古浪漫派",
    blurb:
      "你愛 Art Deco、Victorian、1950s 的纖細感。手工蕾絲、舊式珠工、立領 — 走的是時代感。",
    keywords: ["Chantilly 蕾絲", "立領 / 一字領", "玫瑰金細節", "Vintage 頭紗"],
    budgetTwd: [70_000, 300_000],
    tone: "plum",
    recommendedSilhouettes: ["A-Line 公主裙", "蓬蓬裙 Ball Gown"],
  },
  sexy: {
    key: "sexy",
    emoji: "✧",
    title: "性感優雅派",
    blurb:
      "魚尾、露背、深 V — 你不害怕展現曲線。整體要剪裁俐落而不俗艷，靠身材線條取勝。",
    keywords: ["魚尾 Mermaid", "Open Back", "深 V", "微透肌效果"],
    budgetTwd: [80_000, 300_000],
    tone: "rouge",
    recommendedSilhouettes: ["魚尾裙 Mermaid", "喇叭裙 Trumpet"],
  },
  natural: {
    key: "natural",
    emoji: "🌿",
    title: "自然清新派",
    blurb:
      "戶外婚禮、Boho 風、亞麻或薄紗。不需要 bling bling，需要的是舒適、靈動、與大自然合拍。",
    keywords: ["Boho 風", "薄紗 Chiffon", "葉脈刺繡", "波西米亞冠飾"],
    budgetTwd: [40_000, 180_000],
    tone: "jade",
    recommendedSilhouettes: ["A-Line 公主裙", "喇叭裙 Trumpet"],
  },
  oriental: {
    key: "oriental",
    emoji: "🎋",
    title: "東方韻味派",
    blurb:
      "旗袍、龍鳳褂、改良中式 — 西式婚紗之外，你也想留住東方傳統。可以是進場、敬酒、或文定的選擇。",
    keywords: ["旗袍", "龍鳳褂", "改良中式", "東方刺繡"],
    budgetTwd: [50_000, 250_000],
    tone: "jade",
    recommendedSilhouettes: ["旗袍", "龍鳳褂"],
    photo: {
      source: "unsplash",
      photoId: "photo-1679032658892-e3bb9e057834",
    },
  },
};

/* ─── 6 題測驗 ─── */

export interface DressQuestion {
  id: string;
  prompt: string;
  why?: string;
  options: { label: string; votes: Partial<Record<DressStyleKey, number>> }[];
}

export const DRESS_QUESTIONS: DressQuestion[] = [
  {
    id: "vibe",
    prompt: "你進場時想被怎麼形容？",
    options: [
      { label: "「天啊那個拖尾！」 — 戲劇感最大化", votes: { princess: 3 } },
      { label: "「她真的很有自己風格」 — 個人特色明顯", votes: { minimal: 2, vintage: 1, sexy: 1 } },
      { label: "「她看起來好放鬆好快樂」 — 自然感", votes: { natural: 3 } },
      { label: "「太美了，跟她平常完全不一樣」 — 反差感", votes: { sexy: 2, oriental: 2 } },
    ],
  },
  {
    id: "silhouette",
    prompt: "你最想試的版型是？",
    options: [
      { label: "蓬蓬大裙擺", votes: { princess: 3 } },
      { label: "A-Line 簡單俐落", votes: { minimal: 3, vintage: 1 } },
      { label: "魚尾 / 緊身展現曲線", votes: { sexy: 3 } },
      { label: "薄紗 / 飄逸感", votes: { natural: 3 } },
      { label: "旗袍 / 龍鳳褂", votes: { oriental: 3 } },
    ],
  },
  {
    id: "fabric",
    prompt: "想穿在身上的布料感是？",
    options: [
      { label: "緞面 — 重量感 + 反光", votes: { princess: 2, minimal: 2, sexy: 1 } },
      { label: "蕾絲 — 細膩、有故事感", votes: { vintage: 3, princess: 1 } },
      { label: "薄紗 / 雪紡 — 輕盈飄逸", votes: { natural: 3 } },
      { label: "刺繡織錦 — 東方華麗", votes: { oriental: 3 } },
    ],
  },
  {
    id: "detail",
    prompt: "領口和袖型偏好？",
    options: [
      { label: "一字領 / 露肩", votes: { vintage: 2, sexy: 2, minimal: 1 } },
      { label: "深 V / 大露背", votes: { sexy: 3 } },
      { label: "高領 / 立領", votes: { vintage: 2, oriental: 3 } },
      { label: "細肩帶 / 無肩帶", votes: { natural: 2, minimal: 2, princess: 1 } },
      { label: "公主袖 / 燈籠袖", votes: { princess: 3, vintage: 1 } },
    ],
  },
  {
    id: "venue",
    prompt: "婚禮場地是？",
    why: "場地會嚴重影響服款選擇。",
    options: [
      { label: "五星飯店宴會廳", votes: { princess: 2, vintage: 1, sexy: 1 } },
      { label: "現代飯店或文創場館", votes: { minimal: 3, sexy: 1 } },
      { label: "戶外、莊園、教堂", votes: { natural: 3, princess: 1 } },
      { label: "傳統餐廳、中式空間", votes: { oriental: 3 } },
    ],
  },
  {
    id: "budget",
    prompt: "婚紗預算大概是？",
    options: [
      { label: "5 萬以內", votes: { natural: 2, minimal: 1, oriental: 1 } },
      { label: "5-15 萬", votes: { minimal: 2, natural: 2, vintage: 1, oriental: 1 } },
      { label: "15-30 萬", votes: { princess: 1, vintage: 2, sexy: 2 } },
      { label: "30 萬以上", votes: { princess: 3, sexy: 1, vintage: 1 } },
    ],
  },
];

export function calculateDressStyle(
  answers: Record<string, number>,
): DressStyleKey {
  const scores: Record<DressStyleKey, number> = {
    princess: 0, minimal: 0, vintage: 0, sexy: 0, natural: 0, oriental: 0,
  };
  for (const q of DRESS_QUESTIONS) {
    const idx = answers[q.id];
    if (idx === undefined) continue;
    const opt = q.options[idx];
    if (!opt) continue;
    for (const [k, v] of Object.entries(opt.votes)) {
      scores[k as DressStyleKey] += v;
    }
  }
  const order: DressStyleKey[] = ["princess", "minimal", "vintage", "sexy", "natural", "oriental"];
  let best: DressStyleKey = "minimal";
  let bestScore = -1;
  for (const k of order) {
    if (scores[k] > bestScore) {
      best = k;
      bestScore = scores[k];
    }
  }
  return best;
}

/* ─── 婚紗品牌 ─── */

export interface BridalBrand {
  slug: string;
  name: string;
  origin: string;
  since: number;
  blurb: string;
  fitFor: DressStyleKey[];
  tier: 1 | 2 | 3 | 4 | 5;
  signature: string;
  twPresence: "boutique" | "department" | "online" | "none";
  /** Optional extended editorial content for /learn/brand/[slug] */
  legacy?: string;
  whyChoose?: string[];
  notable?: string;
}

export const BRIDAL_BRANDS: BridalBrand[] = [
  /* 國際 — Princess / Luxe */
  {
    slug: "vera-wang",
    name: "Vera Wang",
    origin: "美國",
    since: 1990,
    blurb: "現代婚紗的代名詞。剪裁解構、視覺戲劇 — 重新定義「白色」。",
    fitFor: ["princess", "sexy", "minimal"],
    tier: 5,
    signature: "Anatomical Drape / Black Wedding Dress",
    twPresence: "boutique",
    legacy:
      "1989 年自己結婚時找不到喜歡的婚紗，於是 1990 年開設第一家婚紗店。前職涯是 Vogue 編輯與 Ralph Lauren 設計總監。2002 年首次推出黑色婚紗，徹底打破「白色 = 婚紗」傳統，從此被稱為「現代婚紗的革命者」。",
    whyChoose: [
      "現代婚紗的代名詞",
      "剪裁解構，視覺戲劇感強",
      "明星紅毯婚紗常客",
      "台北 BHLDN 與專門婚紗店有授權",
    ],
    notable:
      "Kim Kardashian、Mariah Carey、Chelsea Clinton、Ariana Grande 等的婚紗皆出自 Vera Wang。",
  },
  {
    slug: "pronovias",
    name: "Pronovias",
    origin: "西班牙",
    since: 1922,
    blurb: "歐洲最大婚紗集團之一。從入門到高訂線完整。",
    fitFor: ["princess", "vintage"],
    tier: 3,
    signature: "Atelier Pronovias 系列",
    twPresence: "boutique",
    legacy:
      "1922 年由 Alberto Palatchi 創立於巴塞隆納，最初是蕾絲店。1964 年開始生產婚紗。今天是歐洲規模最大的婚紗集團之一，旗下品牌覆蓋從入門到 Atelier 高訂線。",
    whyChoose: [
      "歐洲最大婚紗集團",
      "從入門到 Atelier 高訂線完整",
      "西班牙手工蕾絲傳統",
      "全球 105 國銷售，售後服務廣",
    ],
  },
  {
    slug: "galia-lahav",
    name: "Galia Lahav",
    origin: "以色列",
    since: 1986,
    blurb: "高訂婚紗品牌。透視蕾絲、性感剪裁的代表。",
    fitFor: ["sexy", "vintage", "princess"],
    tier: 5,
    signature: "Couture Collection",
    twPresence: "online",
    legacy:
      "1986 年由 Bezalel 美術學院畢業的 Sharon Hamou 與其女兒 Galia Lahav 共同創立於 Tel Aviv。專注高訂婚紗，透視蕾絲、性感剪裁、訂製專屬服款是品牌標誌。客戶包括各國皇室成員與好萊塢明星。",
    whyChoose: [
      "高訂婚紗的代名詞",
      "透視蕾絲 + 性感剪裁專長",
      "訂製專屬服款，從 6 個月起製作",
      "出嫁名人之選 — Beyoncé 等",
    ],
    notable: "Beyoncé 第二次婚禮、Nikki Bella、Tinashe 婚禮婚紗皆出自 Galia Lahav。",
  },
  {
    slug: "reem-acra",
    name: "Reem Acra",
    origin: "黎巴嫩 / 紐約",
    since: 1997,
    blurb: "好萊塢明星愛用。中東風情 + 西式剪裁的奢華婚紗。",
    fitFor: ["princess", "vintage", "oriental"],
    tier: 5,
    signature: "Embroidered Couture",
    twPresence: "online",
    legacy:
      "Reem Acra 在貝魯特長大、紐約 FIT 學設計。1997 年創立同名品牌，融合中東傳統刺繡與西式剪裁。每件高訂婚紗都使用印度、瑞士的進口蕾絲與珠飾，是「公主夢幻派」的極致表現。",
    whyChoose: [
      "中東刺繡 + 西式剪裁的奢華結合",
      "高訂線使用印度、瑞士進口蕾絲",
      "美國名媛、中東皇室常用",
      "適合大型奢華婚禮",
    ],
  },
  {
    slug: "monique-lhuillier",
    name: "Monique Lhuillier",
    origin: "菲律賓 / 美國",
    since: 1996,
    blurb: "好萊塢紅毯常見。蕾絲、緞面、浪漫粉色調的高訂婚紗。",
    fitFor: ["princess", "vintage"],
    tier: 5,
    signature: "Bliss Collection",
    twPresence: "online",
    legacy:
      "Monique Lhuillier 菲律賓出生，美國長大。1996 年自己結婚時找不到喜歡的婚紗，於是創立同名品牌。Bliss Collection 是入門線，高訂線「Atelier Monique Lhuillier」是浪漫粉色調的代名詞。",
    whyChoose: [
      "Bliss 入門線價格友善",
      "浪漫粉色調招牌",
      "好萊塢紅毯常見",
      "全美 30+ 婚紗零售商可訂製",
    ],
    notable: "Reese Witherspoon、Britney Spears、Hilary Duff 等好萊塢明星的婚紗。",
  },
  {
    slug: "inbal-dror",
    name: "Inbal Dror",
    origin: "以色列",
    since: 2010,
    blurb: "極致性感的高訂婚紗。深 V、透視、訂製專屬剪裁。",
    fitFor: ["sexy"],
    tier: 5,
    signature: "Couture Bridal",
    twPresence: "online",
    legacy:
      "2010 年由設計師 Inbal Dror 創立於以色列特拉維夫。以「極致性感的高訂婚紗」聞名 — 深 V、透視蕾絲、貼身剪裁是品牌簽名。每件作品幾乎都是訂製，從歐洲頂級蕾絲、手工繡珠到合身試穿都在特拉維夫工作室完成。",
    whyChoose: [
      "極致性感的代表品牌",
      "深 V、透視、貼身剪裁的代名詞",
      "每件高度訂製",
      "適合戶外、海島、晚宴場合",
    ],
    notable:
      "Beyoncé、Sofia Vergara、Bar Refaeli 等好萊塢與名模都曾穿著 Inbal Dror 拍攝雜誌或出席婚禮。",
  },
  {
    slug: "jenny-packham",
    name: "Jenny Packham",
    origin: "英國",
    since: 1988,
    blurb: "凱特王妃御用設計師之一。Art Deco 與蕾絲珠工專家。",
    fitFor: ["vintage", "princess"],
    tier: 5,
    signature: "Art Deco Embellishment",
    twPresence: "online",
    legacy:
      "1988 年由 Jenny Packham 創立於倫敦。Art Deco 風格的蕾絲與珠工 (beading) 是品牌標誌。凱特王妃 (Princess of Wales) 多次公開穿著，是英國皇室御用設計師之一。",
    whyChoose: [
      "凱特王妃御用品牌",
      "Art Deco + 珠工專長",
      "英國皇室與紅毯常見",
      "適合復古風新娘",
    ],
    notable: "凱特王妃公開穿著 Jenny Packham 超過 12 次，包括寶寶誕生後的初次亮相。",
  },
  {
    slug: "stella-mccartney-bridal",
    name: "Stella McCartney Bridal",
    origin: "英國",
    since: 2001,
    blurb: "純素材質婚紗，環保理念。中性線條 + 極簡風格。",
    fitFor: ["minimal", "natural"],
    tier: 5,
    signature: "Vegan Bridal Capsule",
    twPresence: "online",
    legacy:
      "Stella McCartney 是 The Beatles 成員 Paul McCartney 的女兒。她創立的同名品牌以純素 (vegan)、永續為核心 — 不使用皮草、皮革、動物纖維。婚紗線 2018 年正式推出，融合英倫剪裁與環保理念。",
    whyChoose: [
      "100% 純素 / 環保婚紗",
      "中性線條 + 極簡風格",
      "Meghan Markle 第二套婚紗品牌",
      "英倫剪裁，可日常重穿",
    ],
    notable: "Meghan Markle 與哈利王子婚禮的第二套婚紗 (晚宴) 由 Stella McCartney 設計。",
  },
  {
    slug: "rosa-clara",
    name: "Rosa Clará",
    origin: "西班牙",
    since: 1995,
    blurb: "歐洲新娘最愛之一。價格友善、剪裁紮實。",
    fitFor: ["vintage", "minimal", "princess"],
    tier: 3,
    signature: "Soft Collection",
    twPresence: "boutique",
    legacy:
      "1995 年由 Rosa Clará 創立於巴塞隆納。和 Pronovias 同為西班牙婚紗業的領導品牌。設計語彙簡潔、版型紮實、不過度華麗，在歐洲新娘市場長年熱銷。全球 100+ 國家銷售。",
    whyChoose: [
      "歐洲新娘長年熱銷品牌",
      "剪裁紮實，不會過時",
      "價格友善，CP 值高",
      "西班牙傳統蕾絲工藝",
    ],
  },

  /* 台灣本土 */
  {
    slug: "sofyer",
    name: "蘇菲雅 Sofyer",
    origin: "台灣",
    since: 1992,
    blurb: "台灣最大婚紗集團之一。從入門 NT$ 3 萬到高訂線都有。包套服務完整。",
    fitFor: ["princess", "vintage", "natural", "minimal"],
    tier: 2,
    signature: "歐式蕾絲線、高訂線",
    twPresence: "boutique",
    legacy:
      "1992 年創立，是台灣本土最大的婚紗集團之一。從入門婚紗 NT$ 3 萬到高訂線都有，包套服務涵蓋婚紗 + 婚攝 + 婚錄 + 新祕 + 喜帖。台北、台中、高雄都有分店。",
    whyChoose: [
      "台灣本土最大婚紗集團之一",
      "從入門到高訂線完整",
      "包套服務省事",
      "全台 6 家分店",
    ],
  },
  {
    slug: "jw-wedding",
    name: "JW Wedding",
    origin: "台灣",
    since: 2010,
    blurb: "韓系現代婚紗代表。重視剪裁線條和當代美學。",
    fitFor: ["minimal", "sexy"],
    tier: 3,
    signature: "極簡韓系系列",
    twPresence: "boutique",
    legacy:
      "2010 年成立，是台灣引進韓系婚紗風格的早期品牌之一。重視剪裁線條與當代美學，與韓國設計師合作引進最新款式。台北信義、東區有分店。",
    whyChoose: [
      "韓系現代婚紗代表",
      "剪裁俐落",
      "與韓國設計師合作",
      "適合 minimal / sexy 風格",
    ],
  },
  {
    slug: "lecanto",
    name: "Lecanto 黛安娜",
    origin: "台灣",
    since: 2000,
    blurb: "中高價位婚紗品牌。歐式手工蕾絲、長拖尾為招牌。",
    fitFor: ["princess", "vintage"],
    tier: 3,
    signature: "歐式高訂線",
    twPresence: "boutique",
    legacy:
      "2000 年成立的台灣婚紗品牌，主打中高價位市場。歐式手工蕾絲、長拖尾與重磅珠工是品牌簽名。台北、台中、高雄都有門市，是想要「歐洲皇室公主感」的台灣新娘常見選擇之一。",
    whyChoose: [
      "歐式公主風的台灣代表",
      "手工蕾絲與重磅珠工是招牌",
      "長拖尾婚紗款式選擇多",
      "全台多家分店，試穿方便",
    ],
  },
  {
    slug: "i-primo",
    name: "I-Primo / 君上婚紗",
    origin: "台灣",
    since: 2000,
    blurb: "中價位婚紗 + 婚攝包套。新人首次嘗試的常見選擇。",
    fitFor: ["princess", "minimal", "natural"],
    tier: 2,
    signature: "套餐婚紗 + 婚攝",
    twPresence: "boutique",
    legacy:
      "中價位婚紗包套品牌，主打「婚紗 + 婚攝 + 新祕」一條龍服務。包套定價透明，是預算 NT$ 5-10 萬的新人首次接洽婚紗店時的常見選擇。",
    whyChoose: [
      "包套服務一站到位",
      "價格透明，預算掌握容易",
      "適合首次接觸婚紗的新人",
      "全台分店多",
    ],
  },
  {
    slug: "tymakeup",
    name: "自由溺愛 Tymakeup",
    origin: "台灣",
    since: 2014,
    blurb: "獨立設計師婚紗品牌。風格自由、客製化彈性高。",
    fitFor: ["minimal", "natural", "vintage"],
    tier: 3,
    signature: "客製化線條",
    twPresence: "boutique",
    legacy:
      "2014 年由獨立設計師創立。和大型包套婚紗店不同，主打「為這位新娘量身設計」的高度客製化服務 — 從版型、材質、細節都可以討論調整。適合不想穿「眾人都看過」款式的新人。",
    whyChoose: [
      "高度客製化，幾乎不撞款",
      "獨立設計師主導，風格鮮明",
      "適合 minimal / natural 風格",
      "可與設計師深度討論版型",
    ],
  },
  {
    slug: "lina-bridal",
    name: "Lina Bridal",
    origin: "台灣",
    since: 2015,
    blurb: "新生代設計師品牌。Boho 風、自然系婚紗。",
    fitFor: ["natural", "minimal"],
    tier: 2,
    signature: "Boho Capsule",
    twPresence: "boutique",
    legacy:
      "2015 年成立的新生代台灣婚紗品牌。專注 Boho 自然風 — 蕾絲、雪紡、寬鬆剪裁是品牌簽名。在台灣戶外婚禮、海島婚禮的新娘中很受歡迎。",
    whyChoose: [
      "Boho 自然風的代表品牌",
      "適合戶外、海島、莊園場地",
      "輕盈版型適合舞動和拍照",
      "新生代品牌，價格友善",
    ],
  },

  /* 中式 / 東方 */
  {
    slug: "linn-lee",
    name: "黎詠琴 Linn Lee",
    origin: "台灣",
    since: 2008,
    blurb: "改良式中式禮服專家。文定龍鳳褂、訂婚旗袍細節考究。",
    fitFor: ["oriental", "vintage"],
    tier: 3,
    signature: "改良龍鳳褂",
    twPresence: "boutique",
    legacy:
      "2008 年成立，是台灣少數專注「改良式中式禮服」的設計工作室。文定龍鳳褂、訂婚旗袍、敬酒中式禮服都可訂製。傳統工法 (盤金、潮繡) 與現代版型結合，是想要文定當天穿中式但又不要太老派的新娘的選擇。",
    whyChoose: [
      "改良中式禮服的代表",
      "傳統工法 + 現代版型",
      "適合文定、奉茶、敬酒場合",
      "與長輩偏好的「正統感」取得平衡",
    ],
  },
  {
    slug: "guhua",
    name: "古華旗袍",
    origin: "香港 / 台灣",
    since: 1995,
    blurb: "傳統旗袍訂製。從訂婚到敬酒都可以穿。",
    fitFor: ["oriental"],
    tier: 3,
    signature: "古典旗袍訂製",
    twPresence: "boutique",
    legacy:
      "1995 年成立的傳統旗袍工作室，香港起家，後於台灣設點。專注古典旗袍版型、手工盤扣、絲綢與緞面材質。文定、奉茶、歸寧敬酒等不同場合的旗袍款式都可訂製。長輩接受度極高。",
    whyChoose: [
      "傳統旗袍工藝代表",
      "從文定到敬酒一條龍",
      "長輩接受度極高",
      "可選擇傳統紅色或改良色系",
    ],
  },
  {
    slug: "lan-ruo-ting",
    name: "蘭若庭",
    origin: "中國 / 台灣",
    since: 2018,
    blurb: "新中式婚紗品牌。融合宋朝、唐朝服飾元素的現代化詮釋。",
    fitFor: ["oriental", "vintage"],
    tier: 2,
    signature: "宋韻系列 / 唐風系列",
    twPresence: "online",
    legacy:
      "2018 年成立，從中國蘇杭起家，近年於台灣有線上接單與少數實體合作店。專注「新中式」婚紗 — 宋朝、唐朝服飾元素的現代化詮釋，比傳統龍鳳褂更輕盈、配色更柔。在年輕一代華人新娘中崛起極快。",
    whyChoose: [
      "新中式婚紗的代表",
      "比傳統龍鳳褂輕盈",
      "宋韻 / 唐風配色清雅",
      "適合喜歡漢服美學的新人",
    ],
  },
];

export function bridalBrandsForStyle(key: DressStyleKey): BridalBrand[] {
  return BRIDAL_BRANDS.filter((b) => b.fitFor.includes(key)).sort(
    (a, b) => a.tier - b.tier,
  );
}
