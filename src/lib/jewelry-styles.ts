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
    legacy:
      "1847 年由 Louis-François Cartier 創立於巴黎。1899 年遷入凡登廣場 13 號至今。是英國皇室、各國王室與奧斯卡明星的珠寶供應商。Love Ring 1969 年問世以鑲嵌螺絲為符號，象徵「鎖住的愛情」 — 至今仍是品牌最暢銷的款式之一。",
    whyChoose: [
      "Solitaire 1895 是訂婚戒的歐式經典",
      "Love 系列象徵性強，是結婚對戒的世界共通語彙",
      "全球皇室御用，品牌歷史深厚",
      "終身免費保養 + 改尺寸服務",
    ],
    notable:
      "英國女王伊麗莎白二世、溫莎公爵夫人、Grace Kelly 的珠寶皆有 Cartier 蹤跡。LVMH 的競爭集團 Richemont 旗下品牌。",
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
    legacy:
      "1932 年由 Harry Winston 創立於紐約。50 年代起把好萊塢紅毯變成自家伸展台 — 是史上第一個出借鑽石給女星紅毯使用的品牌。經手過希望之鑽 (Hope Diamond) 等史上最著名的彩鑽。",
    whyChoose: [
      "頂級顏色淨度標準，3 克拉以上選擇豐富",
      "好萊塢紅毯首選，存在感極強",
      "高珠寶線 (Haute Joaillerie) 是博物館等級",
      "保證 100% 衝突無關鑽石來源",
    ],
    notable:
      "曾收藏過希望之鑽、Lesotho Diamond 等史上最著名彩鑽。歷年奧斯卡頒獎典禮上至少一半女星佩戴 Harry Winston。",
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
    legacy:
      "1893 年由 Mikimoto Kōkichi 在三重縣成功培育出史上第一顆養殖珍珠，徹底改變珠寶業。1899 年在東京銀座開設第一間專賣店。Mikimoto 至今仍是 Akoya 珍珠的全球標竿，鑽石線同樣以保守精準的工藝聞名。",
    whyChoose: [
      "Akoya 珍珠的代名詞",
      "百年品牌信譽，保固服務完整",
      "東方審美的代表品牌",
      "鑽石線適合不愛張揚的新人",
    ],
    notable:
      "1939 年紐約世博會中 Mikimoto 的「珍珠寶塔」轟動國際。在台灣有 6 家專櫃，包括台北 101 與信義新光三越。",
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
    legacy:
      "母公司 De Beers 1888 年由 Cecil Rhodes 在南非創立，曾掌控全球 80% 以上的鑽石供應。Forevermark 是 De Beers 2008 年推出的「可追溯來源」現代線 — 每顆鑽石都刻有肉眼看不見的微型編號，可追蹤到開採礦區。在台灣百貨多有設櫃。",
    whyChoose: [
      "鑽石可追溯來源 — 道德採購保證",
      "微雕編號是品牌獨家認證",
      "百貨設櫃方便試戴",
      "鑽石本身品質有 De Beers 集團背書",
    ],
    notable:
      "De Beers 是 1947 年「鑽石恆久遠 (A Diamond is Forever)」廣告語的創造者，徹底改變了 20 世紀的結婚文化。",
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
    legacy:
      "1884 年 Sotirios Bvlgaris 從希臘移居羅馬創立。設計語言深受古羅馬建築啟發 — B.zero1 系列直接取材自羅馬競技場的迴廊結構。1934 年遷入西班牙廣場至今。2011 年被 LVMH 收購。",
    whyChoose: [
      "羅馬建築語彙 — 設計獨特而識別性強",
      "B.zero1 是現代訂婚戒的新經典",
      "義式工藝結合大膽彩色寶石組合",
      "存在感強，適合不愛低調的新人",
    ],
    notable:
      "1962 年 Elizabeth Taylor 在拍《埃及艷后》期間，Richard Burton 送她的 Bvlgari 翡翠項鍊估值 1100 萬美元。",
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
    legacy:
      "1873 年創立於德國 Vreden。1979 年發明 Tension Setting (張力鑲) — 用兩端金屬的精密壓力固定鑽石，看起來像「鑽石浮在空中」。是工藝史上的突破，至今仍是該品牌的標誌。",
    whyChoose: [
      "張力鑲的發明者，獨家工藝",
      "極簡現代美學的代表",
      "鑽石看起來最大化（沒有爪子遮擋）",
      "適合不愛傳統爪鑲的新人",
    ],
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
    legacy:
      "2002 年由設計師林曉同創立。融合東方水墨美學與當代設計，作品多次獲日本 Good Design Award 等國際設計獎。是台灣本土設計師品牌中影響力最大的之一。",
    whyChoose: [
      "台灣本土設計師品牌",
      "東方意境 + 現代極簡",
      "價格友善，入門 NT$ 3-5 萬可入手",
      "客製化彈性高",
    ],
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
    legacy:
      "1919 年由 Mario Buccellati 創立於米蘭。其招牌的米拉諾雕花 (Rigato) 是手工蝕刻金屬的失傳工藝 — 每件作品都需數十小時雕琢。是 D'Annunzio、Pope John XXIII 等義大利文化名人偏好的品牌。",
    whyChoose: [
      "失傳的米拉諾手工雕花工藝",
      "每件作品如文藝復興雕塑",
      "極具收藏價值",
      "復古愛好者的終極選擇",
    ],
    notable:
      "義大利國家寶藏級工藝品牌。Andrea Bocelli 等義大利文化名人長期支持。",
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
    legacy:
      "1780 年由 Marie-Étienne Nitot 創立。1804 年為拿破崙與約瑟芬皇后製作加冕珠寶，從此成為法國皇室與歐洲貴族的御用品牌。1812 年正式更名為 Chaumet。Tiara (王冠) 系列至今仍是品牌符號。",
    whyChoose: [
      "拿破崙加冕的歷史品牌",
      "Tiara 王冠工藝獨步全球",
      "Joséphine 訂婚戒系列以皇后為靈感",
      "LVMH 集團旗下，售後服務完整",
    ],
    notable:
      "拿破崙、約瑟芬皇后、歐洲歷代皇室的御用珠寶商。在巴黎凡登廣場 12 號的本店是法國國家文化遺產。",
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
    legacy:
      "Liens 系列是 Chaumet 2001 年推出的當代訂婚 / 婚戒專線 — 由兩條交叉金線象徵「相繫的兩人」。比 Joséphine 王冠系列更日常，價格也較親民，是 Chaumet 進入訂婚戒市場的代表作。",
    whyChoose: [
      "Chaumet 訂婚線中的入門選擇",
      "「兩線交織」的設計語彙浪漫且日常",
      "比皇冠系列價格友善",
      "LVMH 集團售後服務完整",
    ],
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
    legacy:
      "1858 年由 Frédéric Boucheron 創立。1893 年成為凡登廣場上第一家珠寶店 (26 號)，奠定該廣場成為「全球高級珠寶中心」的地位。Quatre 系列以 4 種不同金屬編織為一環，是當代裝飾藝術的代表作。",
    whyChoose: [
      "凡登廣場首家珠寶老店",
      "Quatre 戒環極富裝飾藝術風格",
      "獨家「金布」(Tissu d'Or) 工藝",
      "Kering 集團旗下，售後服務完整",
    ],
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
    legacy:
      "1953 年 Laurence Graff 在倫敦哈頓花園學徒起家。專注大克拉與稀有彩鑽 — 經手過 Wittelsbach-Graff 鑽石、Graff Pink (24.78 克拉粉鑽) 等史上最著名鑽石。被稱為「現代版 Harry Winston」。",
    whyChoose: [
      "彩鑽（粉、藍、黃）的全球頂級收藏家",
      "5 克拉以上選擇豐富",
      "私人訂製為主，極致客製化",
      "存在感極強，是收藏家標的",
    ],
    notable:
      "經手過全球最頂級的鑽石，包括 24.78 克拉 Graff Pink (2010 年以 4600 萬美元售出)。",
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
    legacy:
      "1906 年由 Alfred Van Cleef 與 Esther Arpels 兩家族聯姻創立。1933 年發明「神祕鑲嵌」(Mystery Setting) — 鑲嵌方式完全隱藏金屬，至今仍是該品牌專利。Alhambra 四葉幸運草系列 1968 年問世，是當代最受歡迎的設計之一。",
    whyChoose: [
      "Mystery Setting 是註冊專利工藝",
      "Alhambra 系列是全球暢銷的「日常奢華」",
      "高珠寶線屬於博物館等級",
      "Richemont 集團旗下",
    ],
    notable:
      "摩納哥王妃 Grace Kelly 婚禮珠寶由 Van Cleef & Arpels 製作。Alhambra 是全球銷量第一的訂製首飾系列之一。",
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
    legacy:
      "1860 年由 Louis-Ulysse Chopard 創立於瑞士。1976 年發明 Happy Diamonds — 鑽石在透明腔室裡自由滑動，是當代珠寶史上的工藝突破。1998 年成為坎城電影節官方珠寶贊助商，金棕櫚獎座由 Chopard 製作。",
    whyChoose: [
      "Happy Diamonds 是品牌獨家工藝",
      "與坎城電影節長期合作",
      "100% 道德黃金 (Fairmined Gold) 認證",
      "瑞士手工製錶傳統",
    ],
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
    legacy:
      "1920 年由 Costantino Repossi 創立於義大利杜林。1957 年遷至巴黎凡登廣場。第四代 Gaia Repossi 接手後，於 2010 年代推出 Berbère 系列 — 一款戴在耳廓上方的耳骨夾，徹底改變了當代耳飾的穿戴方式。2015 年 LVMH 收購多數股權。",
    whyChoose: [
      "耳骨夾的當代時尚標誌",
      "極簡而前衛，適合個性新娘",
      "巴黎當代設計語彙",
      "與時裝週紅毯緊密連結",
    ],
    notable:
      "Berbère 系列受到全球時尚編輯與名人偏好，徹底重新定義「耳環」這個飾品類別。",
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
    legacy:
      "創辦人 Vania Leles 出生於幾內亞比索 (Guinea-Bissau)，前職涯為 De Beers、Sotheby's 高級珠寶部門。2011 年於倫敦創立同名品牌，專注非洲血統彩鑽 (粉鑽、藍鑽、黃鑽) 的溯源訂製。是非洲血統女性主導的少數獨立高珠寶屋。",
    whyChoose: [
      "非洲血統彩鑽溯源專家",
      "每件作品有獨家來源故事",
      "獨立珠寶屋 — 高度客製化",
      "適合想要「有故事」收藏的新人",
    ],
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
    legacy:
      "2013 年由設計師 Hyungseok Lee 創立於首爾。以「unisex 性別中立」為核心 — 設計語彙刻意去除傳統訂婚戒的性別暗示。在韓國年輕世代中極受歡迎，K-pop 偶像與時裝編輯常見配戴。",
    whyChoose: [
      "韓系極簡 unisex 風格",
      "兩人可戴同款不同尺寸",
      "價格友善 (入門 NT$ 1-3 萬)",
      "適合不愛傳統婚戒視覺的新人",
    ],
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
    legacy:
      "2014 年創立的台灣獨立設計師品牌。融合台灣琉璃工藝、古玉文化與現代金工，作品多以單件訂製為主。在台北工作室接待客人，是想要「不撞款」的新人會考慮的選擇。",
    whyChoose: [
      "台灣本土獨立設計師",
      "琉璃 + 古玉 + 現代金工的少見組合",
      "單件訂製，幾乎不撞款",
      "適合東方美學偏好的新人",
    ],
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
    legacy:
      "1954 年由田崎俊作於神戶創立。自有 Akoya 珍珠養殖場，是日本少數能掌握「從珍珠養殖到成品」整條供應鏈的品牌。2009 年起與 Thakoon、Prabal Gurung 等國際設計師合作，推出 Balance、Refined Rebellion 等現代主義系列，重新定位珍珠的時尚語彙。",
    whyChoose: [
      "日本珍珠工藝百年品牌",
      "自有珍珠養殖場，品質可控",
      "Balance 系列重塑珍珠的現代形象",
      "適合喜歡日系極簡的新人",
    ],
    notable:
      "Tasaki 是日本經產省選定的「日本品牌全球化」代表企業之一。Balance 系列被 MoMA 設計商店收錄。",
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
    legacy:
      "1929 年由周至元創立於廣州，後遷至香港。今日是全球華人圈最大的珠寶集團，門市超過 7,000 家，2011 年在港交所上市。產品線從文定龍鳳鐲、傳統金飾到現代鑽石訂婚戒完整覆蓋。",
    whyChoose: [
      "華人圈最大珠寶集團，售後服務廣",
      "傳統三禮金 (龍鳳鐲、囍字金) 一站購足",
      "T-Mark 鑽石可追溯來源",
      "全台多家門市，方便長輩同行",
    ],
    notable:
      "「周大福珠寶集團有限公司」2011 年香港上市時市值超過 200 億美元，是當時史上最大珠寶業 IPO 之一。",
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
    legacy:
      "周生生集團 1934 年創立於廣州，後遷港。點睛品 (Emphasis) 是周生生於 2002 年推出的較年輕子品牌 — 設計語彙比母品牌更現代極簡。Infini Love Diamond 系列每顆鑽石可全球追溯來源。",
    whyChoose: [
      "周生生集團背書，售後完整",
      "比母品牌更年輕的設計語彙",
      "Infini Love 鑽石可全球追溯",
      "百貨設櫃方便試戴",
    ],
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
    legacy:
      "Tasaki 銀座本店 (位於銀座 5 丁目) 是品牌的旗艦店與高訂工作室。Atelier Tasaki 線僅在銀座本店與少數海外旗艦店銷售，每件作品都由日本工藝師手工製作，產量極少。",
    whyChoose: [
      "Tasaki 旗艦店限定線",
      "日本工藝師手工製作",
      "限量設計，幾乎不撞款",
      "適合到日本舉行儀式的新人",
    ],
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
