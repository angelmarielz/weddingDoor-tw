/**
 * Wedding / jewelry glossary — 70+ terms.
 * Pure data, no runtime cost. Used by /learn/glossary (static SSR).
 */

export type GlossaryCategory =
  | "diamond"   // 💎 鑽石
  | "ring"      // 💍 婚戒
  | "dress"     // 👗 婚紗
  | "banquet"   // 🍽 婚宴
  | "customs"   // 🏮 禮俗
  | "flowers";  // 🌺 花藝

export interface GlossaryEntry {
  /** URL-safe slug for the term (used as anchor) */
  slug: string;
  /** Display name */
  term: string;
  /** Optional English / Romaji */
  en?: string;
  category: GlossaryCategory;
  /** One-line definition shown on the front of the card */
  short: string;
  /** Longer explanation shown on the back */
  long: string;
  /** Practical advice / what to watch out for */
  tip?: string;
  /** Other terms a curious reader would jump to next */
  related?: string[];
  /** 1-5 stars: how essential for a Taiwanese couple to know */
  essential: 1 | 2 | 3 | 4 | 5;
}

export const GLOSSARY_CATEGORIES: { key: GlossaryCategory; label: string; emoji: string }[] = [
  { key: "diamond", label: "鑽石", emoji: "💎" },
  { key: "ring",    label: "婚戒", emoji: "💍" },
  { key: "dress",   label: "婚紗", emoji: "👗" },
  { key: "banquet", label: "婚宴", emoji: "🍽" },
  { key: "customs", label: "禮俗", emoji: "🏮" },
  { key: "flowers", label: "花藝", emoji: "🌺" },
];

export const GLOSSARY: GlossaryEntry[] = [
  /* ──── 💎 鑽石 ──── */
  {
    slug: "4c", term: "4C", en: "Four Cs",
    category: "diamond", essential: 5,
    short: "鑽石分級的四個指標：克拉、淨度、顏色、車工。",
    long: "1939 年 GIA 提出的標準，全世界通用。任何鑽石證書上都會列這四項。Cut（車工）是其中唯一可以人為控制的，是最重要的一個。",
    related: ["gia", "carat", "clarity", "color", "cut"],
  },
  {
    slug: "gia", term: "GIA",
    category: "diamond", essential: 5,
    short: "美國寶石學院。世界最權威的鑽石鑑定機構。",
    long: "Gemological Institute of America。鑽石證書上 GIA 標誌 = 安心。其他證書（IGI、HRD、AGS）次之，台灣本地證書要當心。",
    tip: "0.5 克拉以上一定要 GIA 證書，沒有的不要買。",
    related: ["igi", "4c"],
  },
  {
    slug: "igi", term: "IGI",
    category: "diamond", essential: 3,
    short: "國際寶石學院。亞洲常見的證書品牌。",
    long: "International Gemological Institute。比 GIA 寬鬆 0.5-1 個等級，亞洲商用為主。同樣鑽石 IGI 給 G/VS1，GIA 可能給 H/VS2。",
    related: ["gia"],
  },
  {
    slug: "fluorescence", term: "螢光反應", en: "Fluorescence",
    category: "diamond", essential: 4,
    short: "鑽石在紫外光下的反應。可能讓鑽石看起來「霧」。",
    long: "證書上的 Fluorescence 欄位：None / Faint / Medium / Strong / Very Strong。Strong 以上會讓鑽石在日光下顯霧。建議買 Faint 以下。",
    tip: "螢光反應強的鑽石價格便宜 10-15%，但日光下看起來不漂亮。",
    related: ["4c"],
  },
  {
    slug: "8h8a", term: "八心八箭", en: "Hearts & Arrows",
    category: "diamond", essential: 3,
    short: "從顯微鏡下看，鑽石的桌面切割完美呈現 8 顆心、底面 8 支箭。",
    long: "代表車工極致對稱。台灣業者愛強調的賣點，實際上 Triple Excellent 多半都有八心八箭。",
    related: ["cut", "4c"],
  },
  {
    slug: "fancy-color", term: "彩鑽", en: "Fancy Color Diamond",
    category: "diamond", essential: 2,
    short: "天然帶顏色的鑽石。粉紅、藍、黃、綠等。",
    long: "比白鑽稀有 10-100 倍。粉鑽近年漲價最兇。預算外的選擇，但極具收藏價值。",
  },
  {
    slug: "lab-grown", term: "培育鑽石", en: "Lab-Grown / CVD",
    category: "diamond", essential: 4,
    short: "實驗室製造的真鑽石，化學成分跟天然鑽石一樣。",
    long: "近年市場主力之一。成本是天然的 1/3，外觀無法肉眼分辨。爭議：保值性差。",
    tip: "如果你不在意保值、只在意美感跟克拉感，培育鑽石是極好的選擇。",
  },
  {
    slug: "carat", term: "克拉", en: "Carat (ct)",
    category: "diamond", essential: 5,
    short: "鑽石重量單位。1 克拉 = 0.2 公克 = 100 分。",
    long: "「30 分鑽」= 0.30 克拉。價格隨克拉指數級上升 — 1 克拉鑽石不是 0.5 克拉的兩倍價，是 4-5 倍。",
    tip: "整數點（1.0 / 2.0 ct）有溢價，0.9 或 1.9 性價比最高。",
    related: ["4c"],
  },

  /* ──── 💍 婚戒 ──── */
  {
    slug: "18k", term: "18K 金",
    category: "ring", essential: 5,
    short: "75% 純金 + 25% 其他金屬。婚戒最常見的材質。",
    long: "純金太軟，需要加銅、銀、鈀等才能做成首飾。18K 是「夠純又夠堅固」的甜蜜點。24K 太軟不適合鑲鑽。",
    related: ["pt950", "rose-gold"],
  },
  {
    slug: "pt950", term: "鉑金 Pt950",
    category: "ring", essential: 5,
    short: "95% 純鉑金。最高級的婚戒材質，自帶白色。",
    long: "「鉑金」≠「白 K 金」。鉑金更稀有、密度更高、不會變色。價格約是 18K 白金的 1.5-2 倍。",
    tip: "鉑金不會像白 K 金那樣需要每幾年重新電鍍。",
    related: ["18k"],
  },
  {
    slug: "rose-gold", term: "玫瑰金",
    category: "ring", essential: 4,
    short: "加入較多銅的 K 金，呈現粉紅色調。",
    long: "比例不同，色調從淺粉到深紅。襯亞洲人膚色非常好。可能對銅過敏者要注意。",
    related: ["18k"],
  },
  {
    slug: "pd950", term: "鈀金 Pd950",
    category: "ring", essential: 3,
    short: "鉑系金屬，比鉑金便宜 30-50% 的白色選擇。",
    long: "外觀和鉑金幾乎一樣，但密度較輕、價格較便宜。近年漲價快速。",
    related: ["pt950"],
  },
  {
    slug: "ring-size", term: "戒指圍", en: "Ring Size",
    category: "ring", essential: 5,
    short: "戒指內徑。台灣用「圍」單位，國際用 mm。",
    long: "亞洲女性多在 9-13 圍（內徑 15.7-17.3mm）。早晚會差 0.5-1 圍，建議下午量。冬天偏小、夏天偏大。",
    tip: "婚戒會戴一輩子，建議量「中等溫度」尺寸，避免手指變胖戴不下。",
  },
  {
    slug: "couple-ring", term: "子母戒 / 對戒",
    category: "ring", essential: 4,
    short: "可以拆解的設計戒指，平常戴單環，重要場合戴主鑽。",
    long: "母戒（含主鑽）平常收起，子戒（線條設計）作為日常配戴。婚禮和重要場合再扣起來。實用主義新人首選。",
  },
  {
    slug: "eternity-ring", term: "永恆戒 Eternity",
    category: "ring", essential: 3,
    short: "戒環一整圈都鑲鑽石的戒指。",
    long: "結婚 5 / 10 週年常送的禮物。Full eternity（整圈）和 Half eternity（半圈，只前面有鑽）。半圈比較實用，因為手心側不會卡。",
  },
  {
    slug: "engraving", term: "戒指刻字",
    category: "ring", essential: 4,
    short: "戒指內側刻文字。多數品牌免費。",
    long: "常見：名字縮寫 + 日期。也可以是兩人才懂的暗號。內側雷射刻字不傷戒指、字會比手寫整齊。",
    tip: "字數越多每個字越小。建議 15 字以內。",
  },

  /* ──── 👗 婚紗 ──── */
  {
    slug: "a-line", term: "A-Line 公主裙",
    category: "dress", essential: 5,
    short: "上身合身、裙身像 A 字往外展。最不挑身材的版型。",
    long: "幾乎適合所有身材，特別藏腿型不完美。是婚紗試穿的「保底選擇」。",
  },
  {
    slug: "mermaid", term: "魚尾裙 Mermaid",
    category: "dress", essential: 4,
    short: "貼身到大腿、膝蓋以下展開。展現曲線。",
    long: "需要身材線條好。坐下不易、走路要小步。多用於婚宴、進場後不再大幅移動。",
  },
  {
    slug: "ball-gown", term: "蓬蓬裙 Ball Gown",
    category: "dress", essential: 4,
    short: "腰部以下大幅蓬起的童話風裙型。",
    long: "戲劇效果最強。Disney 公主感。重量重、上廁所困難。會非常顯眼。",
  },
  {
    slug: "off-shoulder", term: "一字領",
    category: "dress", essential: 4,
    short: "領口呈一字橫線，露肩。最經典的婚紗領型。",
    long: "適合肩線漂亮、鎖骨明顯的人。圓肩或溜肩要慎選。",
  },
  {
    slug: "trumpet", term: "喇叭裙 Trumpet",
    category: "dress", essential: 3,
    short: "介於魚尾和 A-Line 之間。膝蓋處才展開。",
    long: "魚尾的曲線感 + A-Line 的舒適度。中間路線。",
  },
  {
    slug: "train", term: "拖尾",
    category: "dress", essential: 4,
    short: "婚紗後方延伸的布料長度。",
    long: "Sweep train（30cm）/ Chapel train（1m）/ Cathedral train（3m+）。教堂越長越戲劇。台灣婚宴選 Sweep 或 Chapel 就夠。",
    tip: "拖尾要付額外清潔費，婚宴後地板灰塵會把拖尾弄得很慘。",
  },
  {
    slug: "veil", term: "頭紗",
    category: "dress", essential: 4,
    short: "新娘頭飾用的薄紗。長度從肘部到地面不等。",
    long: "Cathedral veil（3m+）戲劇感最強。Fingertip veil（指尖長）日常實用。要根據場地和服款搭配。",
  },
  {
    slug: "lace", term: "蕾絲",
    category: "dress", essential: 3,
    short: "婚紗常見的鏤空紋飾。產地和工藝決定價格。",
    long: "Chantilly（法式）/ Alencon（厚實）/ Brussels（細緻）。手工蕾絲 vs 機械蕾絲，價差可以到 10 倍。",
  },

  /* ──── 🍽 婚宴 ──── */
  {
    slug: "round-table", term: "圓桌十人",
    category: "banquet", essential: 5,
    short: "台灣婚宴標配桌型，每桌坐 10 位賓客。",
    long: "12 人桌會擠、8 人桌排場不夠。10 是最舒適。預訂時要記得「保證最低桌數」條款。",
  },
  {
    slug: "main-table", term: "主桌",
    category: "banquet", essential: 5,
    short: "新人雙方家長、最親近長輩坐的那一桌。",
    long: "通常 12 人桌或加大圓桌。位置在會場視覺正中。新人不一定要坐主桌（很多新人有自己的「新人桌」）。",
  },
  {
    slug: "guest-table", term: "親家桌",
    category: "banquet", essential: 4,
    short: "雙方親家公親家母坐的桌位。",
    long: "如果不安排在主桌，會設一桌讓兩家親戚一起坐。需要事先溝通桌位優先順序，避免長輩計較。",
  },
  {
    slug: "tasting", term: "試菜",
    category: "banquet", essential: 5,
    short: "婚宴 1-2 個月前去飯店試吃菜單。",
    long: "通常含 6-10 道菜的縮小版。要帶長輩去 — 他們的意見決定菜單。試菜時記得拍照、做筆記。",
    tip: "試菜當天就可以加價升級龍蝦、鮑魚等加菜選項。",
  },
  {
    slug: "service-charge", term: "服務費",
    category: "banquet", essential: 5,
    short: "婚宴費用之外的 10% 服務費。要提前算進預算。",
    long: "一桌 30,000 × 10 桌 = 30 萬 + 服務費 3 萬。新人最常忘記這筆。場地租金、調酒、捧花等也可能要加服務費。",
  },
  {
    slug: "open-bar", term: "Open Bar 無限暢飲",
    category: "banquet", essential: 3,
    short: "餐廳調酒/啤酒/紅酒無限供應的方案。",
    long: "通常加價 NT$ 5,000-10,000 / 桌。台灣婚宴賓客多在意吃，不太喝酒，不一定值得。",
  },

  /* ──── 🏮 禮俗 ──── */
  {
    slug: "engagement-ceremony", term: "文定 / 訂婚",
    category: "customs", essential: 5,
    short: "正式宣布兩人結婚的傳統儀式。男方到女方家。",
    long: "六禮 / 十二禮 + 聘金 + 戴戒指 + 改口 + 訂婚宴。可以跟結婚分開辦（傳統）或一起辦（精簡）。",
  },
  {
    slug: "six-rites", term: "六禮 / 十二禮",
    category: "customs", essential: 4,
    short: "訂婚時男方準備的禮品數量。從六禮（精簡）到十二禮（完整）。",
    long: "六禮：盒餅、米香、福圓、酒、阿膠、罐頭。十二禮再加：禮香、禮燭、禮砲、生雞、母鴨、麵線。實際內容可以跟長輩商量、地區有差異。",
  },
  {
    slug: "betrothal-money", term: "聘金",
    category: "customs", essential: 5,
    short: "訂婚時男方給女方家的禮金。",
    long: "分「大聘」和「小聘」。大聘象徵性、常常退回（「禮到聘退」）。小聘是新娘私房錢。金額看雙方家庭文化，從 6 萬到 50 萬都常見。",
  },
  {
    slug: "tea-ceremony", term: "奉茶",
    category: "customs", essential: 5,
    short: "新人向長輩奉茶、長輩給紅包的儀式。",
    long: "訂婚時新娘奉茶給男方長輩，結婚時兩人一起奉茶給雙方長輩。長輩會回禮（紅包 / 戒指 / 項鍊）。順序很重要：先父母 → 祖父母 → 伯叔 → ...",
    tip: "茶要雙手奉、長輩座位的高低代表親疏，事先排好。",
  },
  {
    slug: "ying-chu", term: "迎娶",
    category: "customs", essential: 5,
    short: "結婚當天，新郎到新娘家接新娘的過程。",
    long: "包含敲門禮、闖關遊戲、找新娘鞋、過火盆、拜別父母、上禮車、潑水（願嫁出去的女兒不再回頭）。",
  },
  {
    slug: "challenge-game", term: "闖關 / 把關",
    category: "customs", essential: 4,
    short: "迎娶時新郎和伴郎被伴娘攔在門外，要過關卡才能見到新娘。",
    long: "經典關卡：吃酸甜苦辣食物、答情史題、表演求婚、跳指定舞。要事先設計、別讓伴郎太尷尬。整套一般 20-40 分鐘。",
  },
  {
    slug: "homecoming", term: "歸寧",
    category: "customs", essential: 5,
    short: "結婚後新娘第一次回娘家的儀式。",
    long: "傳統是婚後第 3 天，現代多半婚後 1-2 週。新郎陪同回門，岳家設宴款待。可以辦成小型歸寧宴，宴請新娘的同事朋友。",
  },
  {
    slug: "lucky-day", term: "擇日 / 看日子",
    category: "customs", essential: 4,
    short: "依農民曆挑「宜嫁娶」的日子。",
    long: "傳統由命理老師看雙方生辰八字配合農民曆。現代新人多半挑週六 + 宜嫁娶 + 避開家人生肖沖。",
    related: ["fluorescence"],
  },
  {
    slug: "wedding-money", term: "改口紅包 / 改口錢",
    category: "customs", essential: 4,
    short: "新人改口稱呼對方父母時，對方父母給的紅包。",
    long: "新娘第一次叫「爸爸媽媽」時公婆給的紅包；新郎反之。金額看家境，通常 6,600 / 16,800 / 36,000 等吉祥數字。",
  },

  /* ──── 🌺 花藝 ──── */
  {
    slug: "bridal-bouquet", term: "新娘捧花",
    category: "flowers", essential: 5,
    short: "新娘進場時手持的花束。",
    long: "風格分圓形 / 長型瀑布形 / 不對稱手綁。預算從 NT$ 3,000 到 NT$ 20,000+。要跟婚紗風格、會場顏色搭配。",
  },
  {
    slug: "boutonniere", term: "胸花",
    category: "flowers", essential: 4,
    short: "新郎、伴郎、雙方父親別在西裝上的小花。",
    long: "通常用捧花的同色系小花。每朵 NT$ 200-500，要算進預算。",
  },
  {
    slug: "ceremony-arch", term: "結婚拱門",
    category: "flowers", essential: 3,
    short: "證婚或進場時的花藝拱門。",
    long: "戶外婚禮必備。NT$ 30,000-100,000+。可以做成花瀑布、花環、半圓型。",
  },
  {
    slug: "tossing-bouquet", term: "拋捧花",
    category: "flowers", essential: 3,
    short: "婚宴後新娘把捧花往後拋給未婚女性的傳統。",
    long: "捧花會拆解或另準備一支「副捧花」。接到的人「下一個就是你」。",
  },
];

/* ─── Helpers ─── */

export function searchGlossary(query: string, category?: GlossaryCategory): GlossaryEntry[] {
  const q = query.trim().toLowerCase();
  let results = GLOSSARY;
  if (category) results = results.filter((e) => e.category === category);
  if (!q) return results;
  return results.filter(
    (e) =>
      e.term.toLowerCase().includes(q) ||
      e.en?.toLowerCase().includes(q) ||
      e.short.toLowerCase().includes(q) ||
      e.long.toLowerCase().includes(q),
  );
}

export function getRandomTerms(n: number, seed?: number): GlossaryEntry[] {
  // Use a deterministic shuffle when a seed is provided (e.g. SSR-stable
  // "today's pick" three random terms). Without seed → real Math.random.
  const arr = [...GLOSSARY];
  if (seed === undefined) {
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
  } else {
    let s = seed;
    for (let i = arr.length - 1; i > 0; i--) {
      s = (s * 9301 + 49297) % 233280;
      const j = Math.floor((s / 233280) * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
  }
  return arr.slice(0, n);
}

export function categoryLabel(c: GlossaryCategory): string {
  return GLOSSARY_CATEGORIES.find((g) => g.key === c)?.label ?? c;
}

export function categoryEmoji(c: GlossaryCategory): string {
  return GLOSSARY_CATEGORIES.find((g) => g.key === c)?.emoji ?? "💎";
}
