/**
 * 婚禮性格測驗 · Wedding Personality Wizard
 *
 * Self-contained question set + branching rules + personality calculator
 * + project pre-fill plan. The whole thing is pure functions so it can run
 * server-side, client-side, or be unit-tested.
 *
 * Phase A scope:
 *   - 14 questions across 4 categories (basic / structural / style / resources)
 *   - Branching: skip irrelevant questions based on prior answers
 *   - 6 personality archetypes mapped to project templates
 *   - Pre-fill plan: events, budget categories with suggested amounts,
 *     checklist priorities, a kickoff note with the personality card
 */

export type Category = "basic" | "structural" | "style" | "resources";

export type QuestionOption = {
  value: string;
  label: string;
  /** Optional sub-label for clarification. */
  hint?: string;
  /** Emoji icon shown next to label. */
  icon?: string;
};

export type Question = {
  id: string;
  category: Category;
  /** Main prompt shown big. */
  prompt: string;
  /** Sub-prompt shown smaller. */
  sub?: string;
  /** "Why we ask" tooltip text. */
  why: string;
  /** Question type. */
  kind:
    | "single"     // radio (pick one)
    | "multi"      // checkboxes (pick many)
    | "date"       // date picker
    | "city"       // dropdown of Taiwan regions
    | "number";    // integer input
  options?: QuestionOption[];
  /** For 'number' / 'date'. */
  placeholder?: string;
  /** Default value. */
  defaultValue?: string;
  /** "I'm not sure yet" → show this clarifying card. */
  uncertainHelp?: {
    title: string;
    body: string;
  };
  /**
   * Optional skip predicate. Return true to skip this question.
   * Receives the answers collected so far.
   */
  skip?: (answers: WizardAnswers) => boolean;
};

export type WizardAnswers = Record<string, string | string[]>;

const TW_REGIONS = [
  "台北市", "新北市", "桃園市", "新竹縣市", "苗栗縣", "台中市",
  "彰化縣", "南投縣", "雲林縣", "嘉義縣市", "台南市", "高雄市",
  "屏東縣", "宜蘭縣", "花蓮縣", "台東縣", "澎湖縣", "金門縣", "連江縣",
  "海外 / 其他",
];

/* ─────────────────────────────────────────────────────────────
 * Questions (14 total, some optional via branching)
 * ───────────────────────────────────────────────────────────── */

export const QUESTIONS: Question[] = [
  // ─── BASIC ───
  {
    id: "stage",
    category: "basic",
    prompt: "現在進行到哪一步？",
    sub: "幫我們判斷時間軸長度",
    why: "決定要倒推多少時間給你準備（剛求婚 ≠ 已經訂場地）",
    kind: "single",
    options: [
      { value: "exploring",  icon: "💭", label: "還在討論要不要辦",      hint: "雙方家庭剛開始談" },
      { value: "engaged",    icon: "💍", label: "已經求婚 / 訂婚了",     hint: "正準備進入細節" },
      { value: "venue_picked", icon: "🏛", label: "場地已訂",              hint: "進入細節推進" },
      { value: "soon",       icon: "⏰", label: "婚期已經很近",          hint: "<3 個月" },
    ],
  },
  {
    id: "wedding_date",
    category: "basic",
    prompt: "預計什麼時候舉行？",
    sub: "還沒決定也沒關係，可以填預估月份",
    why: "倒推所有準備里程碑（試菜、發喜帖、試紗…）",
    kind: "date",
    placeholder: "yyyy-mm-dd",
    uncertainHelp: {
      title: "怎麼挑日子？",
      body: "農民曆「宜嫁娶」的日子、雙方父母生日避開、避開鬼月（農曆 7 月）。如果還沒擇日，先填一個粗估日期，之後可改。",
    },
  },
  {
    id: "city",
    category: "basic",
    prompt: "主要在哪裡舉辦？",
    sub: "也是廠商推薦的依據",
    why: "推薦離婚禮地點近的廠商、計算長輩接送距離",
    kind: "city",
    options: TW_REGIONS.map((r) => ({ value: r, label: r })),
  },

  // ─── STRUCTURAL ───
  {
    id: "format",
    category: "structural",
    prompt: "訂婚和結婚怎麼安排？",
    sub: "這會影響整套流程模板",
    why: "決定要建立 1 還是 2 個事件、流程的差異",
    kind: "single",
    options: [
      { value: "separated", icon: "🪷", label: "訂結分開", hint: "分兩天，較完整的禮俗" },
      { value: "combined",  icon: "💐", label: "訂結合一", hint: "同一天兩個儀式" },
      { value: "wedding_only", icon: "💒", label: "只辦結婚", hint: "省略訂婚儀式" },
      { value: "civil_only", icon: "📄", label: "只去公證", hint: "之後再補請" },
      { value: "destination", icon: "✈️", label: "海外 / 目的地婚禮", hint: "回國再補請" },
      { value: "tiny_ceremony", icon: "🤍", label: "純小型儀式", hint: "<30 人，不請客" },
    ],
  },
  {
    id: "guest_count",
    category: "structural",
    prompt: "宴客大概多少人？",
    sub: "估個範圍就好",
    why: "決定預算規模、桌數、場地大小",
    kind: "single",
    skip: (a) => a.format === "civil_only" || a.format === "tiny_ceremony",
    options: [
      { value: "30",  label: "30 人以下",   hint: "私密小聚會" },
      { value: "80",  label: "30 - 80 人",  hint: "親友範圍" },
      { value: "150", label: "80 - 150 人", hint: "標準中型" },
      { value: "250", label: "150 - 250 人", hint: "中大型，常見規模" },
      { value: "400", label: "250 人以上",  hint: "大型，多輩朋友" },
    ],
  },
  {
    id: "venue_type",
    category: "structural",
    prompt: "想在什麼樣的場地辦？",
    sub: "可以複選",
    why: "影響預算、佈置成本、是否需要雨備",
    kind: "multi",
    skip: (a) => a.format === "civil_only",
    options: [
      { value: "hotel",    icon: "🏨", label: "五星級飯店" },
      { value: "banquet",  icon: "🏛", label: "婚宴會館" },
      { value: "restaurant", icon: "🍽", label: "餐廳包場" },
      { value: "outdoor",  icon: "🌿", label: "戶外 / 草坪" },
      { value: "beach",    icon: "🌊", label: "海邊" },
      { value: "manor",    icon: "🏡", label: "莊園 / villa" },
      { value: "religious", icon: "⛪", label: "教堂 / 寺廟" },
      { value: "not_sure", label: "還沒想好" },
    ],
  },

  // ─── STYLE ───
  {
    id: "tradition_level",
    category: "style",
    prompt: "禮俗的「傳統濃度」？",
    sub: "比較喜歡哪一邊？",
    why: "影響流程模板（六禮十二禮 vs 簡化）、提醒清單",
    kind: "single",
    options: [
      { value: "full",    icon: "🏮", label: "完整傳統", hint: "六禮、迎娶、拜別、過火盆…樣樣來" },
      { value: "balanced", icon: "🍵", label: "重點都有", hint: "核心儀式做，繁瑣的折現" },
      { value: "modern",  icon: "💎", label: "極簡現代", hint: "西式為主、儀式簡短" },
      { value: "not_sure", label: "還沒共識" },
    ],
    uncertainHelp: {
      title: "雙方家庭意見不合？",
      body: "建議先選「重點都有」，這條路最不容易引爆衝突。後續可以針對單一儀式個別討論。",
    },
  },
  {
    id: "vibe",
    category: "style",
    prompt: "想要的當天氛圍？",
    sub: "可以複選 2-3 個",
    why: "影響推薦的視覺、音樂、佈置風格",
    kind: "multi",
    options: [
      { value: "warm",      icon: "🕯", label: "溫馨感人", hint: "賓客哭得稀里嘩啦" },
      { value: "festive",   icon: "🎉", label: "熱鬧歡樂", hint: "敬酒、互動、Party" },
      { value: "elegant",   icon: "🥂", label: "高雅輕奢", hint: "氛圍感、儀式感" },
      { value: "casual",    icon: "🌻", label: "輕鬆隨性", hint: "像家庭聚會" },
      { value: "religious", icon: "🕊", label: "莊嚴神聖", hint: "宗教儀式重點" },
      { value: "themed",    icon: "🎭", label: "客製主題", hint: "電影、動漫、復古…" },
    ],
  },
  {
    id: "priority",
    category: "style",
    prompt: "如果只能挑一個，最在意什麼？",
    sub: "一個就好",
    why: "幫你排花預算的順序",
    kind: "single",
    options: [
      { value: "photos",    icon: "📷", label: "照片 / 錄影留念" },
      { value: "guest_exp", icon: "🥰", label: "賓客玩得開心" },
      { value: "food",      icon: "🍽", label: "菜色美味" },
      { value: "venue",     icon: "🏛", label: "場地體面" },
      { value: "dress",     icon: "👗", label: "新娘禮服好看" },
      { value: "ritual",    icon: "🪷", label: "儀式有意義" },
    ],
  },

  // ─── RESOURCES ───
  {
    id: "budget_band",
    category: "resources",
    prompt: "預算範圍大概多少？",
    sub: "含所有花費（場地、攝影、禮服…），不含蜜月",
    why: "幫你拆分到各個項目、給合理的建議金額",
    kind: "single",
    options: [
      { value: "u40",  label: "40 萬以下",        hint: "精緻小型" },
      { value: "60",   label: "40 - 70 萬",       hint: "標準小型" },
      { value: "100",  label: "70 - 130 萬",      hint: "中型主流" },
      { value: "180",  label: "130 - 220 萬",     hint: "大型 / 進階" },
      { value: "300",  label: "220 萬以上",       hint: "高端規格" },
      { value: "not_sure", label: "完全還沒概念" },
    ],
    uncertainHelp: {
      title: "預算怎麼抓？",
      body: "台灣中型婚禮（150 人）平均 100 - 130 萬。先填一個粗估，下一頁會給你建議分配。",
    },
  },
  {
    id: "fund_source",
    category: "resources",
    prompt: "預算來源比例？",
    sub: "影響決策權重",
    why: "誰出錢誰最大聲。實際上預填不會強迫，但會提醒你誰可能想干涉哪些決策",
    kind: "single",
    options: [
      { value: "self",        label: "自己 100%" },
      { value: "self_heavy",  label: "自己 > 父母" },
      { value: "split",       label: "對半分擔" },
      { value: "parents_heavy", label: "父母 > 自己" },
      { value: "parents",     label: "父母全包" },
      { value: "not_sure",    label: "還在討論" },
    ],
  },
  {
    id: "time_capacity",
    category: "resources",
    prompt: "你和另一半，每週能花多少時間籌備？",
    sub: "看是要找婚禮顧問還是自己來",
    why: "時間不夠 → 推薦 wedding planner；時間充裕 → DIY 模板",
    kind: "single",
    options: [
      { value: "low",      label: "< 5 小時",  hint: "工作很忙" },
      { value: "medium",   label: "5 - 15 小時", hint: "週末有空" },
      { value: "high",     label: "> 15 小時", hint: "全力投入" },
      { value: "not_sure", label: "看週" },
    ],
  },
  {
    id: "concerns",
    category: "resources",
    prompt: "最擔心的是什麼？",
    sub: "可以複選",
    why: "在流程裡置入針對性提醒（例如選了「家庭意見不合」會多出協調家長的提醒）",
    kind: "multi",
    options: [
      { value: "family_conflict", icon: "🪶", label: "雙方家庭意見不合" },
      { value: "budget_overrun",  icon: "💰", label: "預算超支" },
      { value: "weather",         icon: "🌧",  label: "天氣（戶外或雨季）" },
      { value: "time_pressure",   icon: "⏳", label: "時間不夠" },
      { value: "guest_logistics", icon: "🚌", label: "賓客接送 / 住宿" },
      { value: "elderly_care",    icon: "👴", label: "長輩體力 / 動線" },
      { value: "covid",           icon: "😷", label: "疫情 / 健康變數" },
      { value: "none_special",    label: "沒有特別擔心的" },
    ],
  },
  {
    id: "want_planner",
    category: "resources",
    prompt: "想找婚禮顧問嗎？",
    sub: "就是幫你統籌的人",
    why: "影響預算分配與時程",
    kind: "single",
    options: [
      { value: "full",      label: "全包式（從頭管到尾）" },
      { value: "day_of",    label: "只當天統籌" },
      { value: "none",      label: "不想花這個錢" },
      { value: "not_sure",  label: "還在比較" },
    ],
  },
];

/* ─────────────────────────────────────────────────────────────
 * Branching helpers
 * ───────────────────────────────────────────────────────────── */

export function visibleQuestions(answers: WizardAnswers): Question[] {
  return QUESTIONS.filter((q) => !q.skip || !q.skip(answers));
}

export function questionIndex(
  questionId: string,
  answers: WizardAnswers,
): { index: number; total: number } {
  const visible = visibleQuestions(answers);
  const i = visible.findIndex((q) => q.id === questionId);
  return { index: i, total: visible.length };
}

export function nextQuestionId(
  currentId: string,
  answers: WizardAnswers,
): string | null {
  const visible = visibleQuestions(answers);
  const i = visible.findIndex((q) => q.id === currentId);
  if (i < 0 || i + 1 >= visible.length) return null;
  return visible[i + 1].id;
}

export function prevQuestionId(
  currentId: string,
  answers: WizardAnswers,
): string | null {
  const visible = visibleQuestions(answers);
  const i = visible.findIndex((q) => q.id === currentId);
  if (i <= 0) return null;
  return visible[i - 1].id;
}

/* ─────────────────────────────────────────────────────────────
 * Personality calculation — maps answers to one of 6 templates
 * ───────────────────────────────────────────────────────────── */

export type PersonalityKey =
  | "classic_traditional"
  | "minimal_modern"
  | "outdoor_party"
  | "destination"
  | "civil_intimate"
  | "small_ceremony";

export type Personality = {
  key: PersonalityKey;
  emoji: string;
  title: string;
  blurb: string;
  /** Suggested preparation time in months. */
  prepMonths: { min: number; max: number };
  /** Suggested budget range in TWD (raw numbers, formatted later). */
  budgetTwd: { min: number; max: number };
  /** Top 3 things to watch out for. */
  watchouts: string[];
  /** Accent colour for the personality card. */
  accent: "rouge" | "plum" | "gold" | "jade";
};

const PERSONALITIES: Record<PersonalityKey, Personality> = {
  classic_traditional: {
    key: "classic_traditional",
    emoji: "🏮",
    title: "經典傳統派",
    blurb:
      "重視禮俗、雙方家庭參與感，從六禮十二禮到敬茶儀式都會做完整。整套流程偏長，但長輩會非常開心。",
    prepMonths: { min: 9, max: 12 },
    budgetTwd: { min: 800_000, max: 1_500_000 },
    watchouts: ["禮俗細節溝通", "雙方長輩共識", "聘金 / 嫁妝協商"],
    accent: "rouge",
  },
  minimal_modern: {
    key: "minimal_modern",
    emoji: "💎",
    title: "極簡現代派",
    blurb:
      "重視效率與美學，儀式精簡、視覺講究。訂結合一場、流程緊湊，比起繁瑣禮俗，更在意賓客體驗。",
    prepMonths: { min: 6, max: 9 },
    budgetTwd: { min: 700_000, max: 1_300_000 },
    watchouts: ["長輩接受度", "簡化禮俗的取捨", "賓客動線設計"],
    accent: "plum",
  },
  outdoor_party: {
    key: "outdoor_party",
    emoji: "🌿",
    title: "戶外輕奢派",
    blurb:
      "嚮往草坪、莊園、海邊的氛圍婚禮，喜歡 Party 感勝過儀式繁複度。在意拍照美感與賓客互動體驗。",
    prepMonths: { min: 8, max: 12 },
    budgetTwd: { min: 800_000, max: 1_800_000 },
    watchouts: ["天氣雨備", "長輩接送與洗手間", "音響電源規劃"],
    accent: "gold",
  },
  destination: {
    key: "destination",
    emoji: "✈️",
    title: "海外目的地派",
    blurb:
      "想在沖繩、峇里島、京都辦小型婚禮，回國再補請朋友。需要跨國協調，但體驗獨特、賓客不容易忘。",
    prepMonths: { min: 8, max: 14 },
    budgetTwd: { min: 600_000, max: 2_000_000 },
    watchouts: ["跨國法規 / 公證", "賓客費用負擔", "回國補請設計"],
    accent: "jade",
  },
  civil_intimate: {
    key: "civil_intimate",
    emoji: "📄",
    title: "公證 + 補請派",
    blurb:
      "先去戶政事務所完成法律手續，之後再用最輕鬆的方式跟家人朋友吃一頓。低壓力、高自由度。",
    prepMonths: { min: 2, max: 6 },
    budgetTwd: { min: 100_000, max: 500_000 },
    watchouts: ["長輩心理建設", "之後補請的時機", "戶政手續準備"],
    accent: "plum",
  },
  small_ceremony: {
    key: "small_ceremony",
    emoji: "🤍",
    title: "私密小儀式派",
    blurb:
      "只想跟最親近的 20-30 人完成這件事，沒有大宴客的壓力。低成本、高質感、避開繁瑣社交。",
    prepMonths: { min: 3, max: 6 },
    budgetTwd: { min: 150_000, max: 600_000 },
    watchouts: ["親友取捨難題", "場地最小規模選擇", "簡化但保留儀式感"],
    accent: "rouge",
  },
};

/** Decide which personality archetype the couple fits into. */
export function calculatePersonality(answers: WizardAnswers): Personality {
  const f = answers.format as string | undefined;
  const trad = answers.tradition_level as string | undefined;
  const venues = (answers.venue_type as string[] | undefined) ?? [];

  // Direct mappings from structural decisions
  if (f === "civil_only") return PERSONALITIES.civil_intimate;
  if (f === "destination") return PERSONALITIES.destination;
  if (f === "tiny_ceremony") return PERSONALITIES.small_ceremony;

  // Outdoor signal
  const outdoor =
    venues.includes("outdoor") ||
    venues.includes("beach") ||
    venues.includes("manor");
  if (outdoor) return PERSONALITIES.outdoor_party;

  // Tradition level wins
  if (trad === "full") return PERSONALITIES.classic_traditional;
  if (trad === "modern") return PERSONALITIES.minimal_modern;

  // Default to balanced
  return PERSONALITIES.minimal_modern;
}

export function getPersonality(key: PersonalityKey): Personality {
  return PERSONALITIES[key];
}

/* ─────────────────────────────────────────────────────────────
 * Budget band → numeric estimate
 * ───────────────────────────────────────────────────────────── */

export function budgetEstimate(answers: WizardAnswers): number {
  const band = answers.budget_band as string | undefined;
  switch (band) {
    case "u40":  return 350_000;
    case "60":   return 550_000;
    case "100":  return 1_000_000;
    case "180":  return 1_700_000;
    case "300":  return 3_000_000;
    default:     return 1_000_000;
  }
}

export function guestEstimate(answers: WizardAnswers): number {
  const g = answers.guest_count as string | undefined;
  if (g) {
    const n = Number(g);
    if (Number.isFinite(n)) return n;
  }
  // Fallback by format
  const f = answers.format as string | undefined;
  if (f === "civil_only") return 0;
  if (f === "tiny_ceremony") return 20;
  if (f === "destination") return 30;
  return 150;
}

/* ─────────────────────────────────────────────────────────────
 * Pre-fill plan — what to create after the user finishes the wizard
 * ───────────────────────────────────────────────────────────── */

export type PrefillBudgetItem = {
  categoryName: string;
  sortOrder: number;
  /** Suggested amount based on personality + total budget. */
  suggestedTwd: number;
  /** Percentage of total. */
  percent: number;
};

export type PrefillChecklistItem = {
  title: string;
  category: string;
  description?: string;
  sortOrder: number;
  /** Days before wedding to remind. */
  daysBefore?: number;
};

export type PrefillEvent = {
  type: "ENGAGEMENT" | "WEDDING" | "TEA" | "RETURN" | "REHEARSAL" | "OTHER";
  title: string;
  daysOffset?: number; // offset from wedding date (negative = before)
};

export type PrefillPlan = {
  personality: Personality;
  events: PrefillEvent[];
  budget: PrefillBudgetItem[];
  budgetTotalTwd: number;
  checklist: PrefillChecklistItem[];
  notes: { title: string; body: string }[];
  /** Suggested guest count. */
  estimatedGuests: number;
  /** Suggested wedding date if user picked one. */
  weddingDate: Date | null;
};

/**
 * Budget split percentages by personality archetype.
 * Sums to 100 (or close to it — last "預備金" catches the rest).
 */
const BUDGET_SPLIT: Record<PersonalityKey, Record<string, number>> = {
  classic_traditional: {
    "婚宴會館 / 餐廳": 38,
    "婚紗攝影": 9,
    "婚禮錄影": 5,
    "新祕 / 造型": 5,
    "禮服 / 西服": 6,
    "婚戒 / 對戒": 5,
    "喜餅": 8,
    "聘金 / 六禮十二禮": 8,
    "鮮花 / 佈置": 4,
    "主持人 / 樂團": 3,
    "禮車": 2,
    "喜帖 / 印刷": 1,
    "雜支 / 預備金": 6,
  },
  minimal_modern: {
    "婚宴會館 / 餐廳": 42,
    "婚紗攝影": 11,
    "婚禮錄影": 7,
    "新祕 / 造型": 6,
    "禮服 / 西服": 6,
    "婚戒 / 對戒": 5,
    "喜餅": 5,
    "鮮花 / 佈置": 5,
    "主持人 / 樂團": 3,
    "禮車": 2,
    "喜帖 / 印刷": 1,
    "婚禮顧問": 3,
    "雜支 / 預備金": 4,
  },
  outdoor_party: {
    "婚宴會館 / 餐廳": 32,
    "婚紗攝影": 12,
    "婚禮錄影": 8,
    "新祕 / 造型": 6,
    "禮服 / 西服": 6,
    "婚戒 / 對戒": 5,
    "鮮花 / 佈置": 12,
    "主持人 / 樂團": 5,
    "禮車": 2,
    "喜帖 / 印刷": 1,
    "婚禮顧問": 5,
    "雜支 / 預備金": 6,
  },
  destination: {
    "婚宴會館 / 餐廳": 25,
    "婚紗攝影": 14,
    "婚禮錄影": 8,
    "新祕 / 造型": 7,
    "禮服 / 西服": 7,
    "婚戒 / 對戒": 5,
    "鮮花 / 佈置": 8,
    "蜜月旅行": 18,
    "婚禮顧問": 4,
    "雜支 / 預備金": 4,
  },
  civil_intimate: {
    "婚宴會館 / 餐廳": 30,
    "婚紗攝影": 18,
    "新祕 / 造型": 8,
    "禮服 / 西服": 10,
    "婚戒 / 對戒": 12,
    "鮮花 / 佈置": 6,
    "喜帖 / 印刷": 2,
    "蜜月旅行": 8,
    "雜支 / 預備金": 6,
  },
  small_ceremony: {
    "婚宴會館 / 餐廳": 35,
    "婚紗攝影": 18,
    "新祕 / 造型": 8,
    "禮服 / 西服": 10,
    "婚戒 / 對戒": 10,
    "鮮花 / 佈置": 10,
    "喜帖 / 印刷": 2,
    "雜支 / 預備金": 7,
  },
};

const BUDGET_ORDER: Record<string, number> = {
  "婚宴會館 / 餐廳": 10,
  "婚紗攝影": 20,
  "婚禮錄影": 30,
  "新祕 / 造型": 40,
  "禮服 / 西服": 50,
  "婚戒 / 對戒": 60,
  "喜餅": 70,
  "伴手禮": 80,
  "聘金 / 六禮十二禮": 90,
  "鮮花 / 佈置": 100,
  "主持人 / 樂團": 110,
  "禮車": 120,
  "喜帖 / 印刷": 130,
  "婚禮顧問": 140,
  "蜜月旅行": 150,
  "雜支 / 預備金": 999,
};

function buildBudget(p: Personality, total: number): PrefillBudgetItem[] {
  const split = BUDGET_SPLIT[p.key];
  return Object.entries(split).map(([name, percent]) => ({
    categoryName: name,
    sortOrder: BUDGET_ORDER[name] ?? 500,
    percent,
    suggestedTwd: Math.round((total * percent) / 100 / 1000) * 1000,
  })).sort((a, b) => a.sortOrder - b.sortOrder);
}

function buildEvents(answers: WizardAnswers): PrefillEvent[] {
  const f = answers.format as string | undefined;
  switch (f) {
    case "separated":
      return [
        { type: "ENGAGEMENT", title: "訂婚 / 文定", daysOffset: -28 },
        { type: "WEDDING",    title: "結婚 / 喜宴", daysOffset: 0 },
        { type: "RETURN",     title: "歸寧", daysOffset: 7 },
      ];
    case "combined":
      return [
        { type: "ENGAGEMENT", title: "訂婚（早上）", daysOffset: 0 },
        { type: "WEDDING",    title: "結婚 / 喜宴", daysOffset: 0 },
      ];
    case "wedding_only":
      return [
        { type: "WEDDING", title: "結婚 / 喜宴", daysOffset: 0 },
      ];
    case "civil_only":
      return [
        { type: "OTHER", title: "公證 / 戶政登記", daysOffset: 0 },
      ];
    case "destination":
      return [
        { type: "WEDDING", title: "海外婚禮", daysOffset: 0 },
        { type: "OTHER",   title: "回國補請", daysOffset: 30 },
      ];
    case "tiny_ceremony":
      return [
        { type: "WEDDING", title: "私密儀式", daysOffset: 0 },
      ];
    default:
      return [
        { type: "ENGAGEMENT", title: "訂婚", daysOffset: -28 },
        { type: "WEDDING",    title: "結婚 / 喜宴", daysOffset: 0 },
      ];
  }
}

/** Personality-aware checklist seeds — appended to the base checklist. */
function personalityChecklistAddons(
  p: Personality,
  answers: WizardAnswers,
): PrefillChecklistItem[] {
  const items: PrefillChecklistItem[] = [];
  const concerns = (answers.concerns as string[] | undefined) ?? [];
  const wantPlanner = answers.want_planner as string | undefined;
  const venues = (answers.venue_type as string[] | undefined) ?? [];

  // Outdoor → weather backup
  if (
    venues.includes("outdoor") ||
    venues.includes("beach") ||
    concerns.includes("weather")
  ) {
    items.push({
      sortOrder: 215,
      category: "場地",
      title: "和場地確認雨備方案 + 帳棚租借",
      description: "戶外婚禮 7 天前再次確認天氣預報",
      daysBefore: 60,
    });
    items.push({
      sortOrder: 216,
      category: "場地",
      title: "戶外電源 / 音響 / 燈光規劃",
      description: "戶外場地電量常常不夠，提前確認可用電量",
      daysBefore: 45,
    });
  }

  // Planner
  if (wantPlanner === "full") {
    items.push({
      sortOrder: 5,
      category: "前置",
      title: "找婚禮顧問（全包式）",
      description: "找 2-3 家比較服務內容與報價",
      daysBefore: 240,
    });
  } else if (wantPlanner === "day_of") {
    items.push({
      sortOrder: 145,
      category: "流程",
      title: "找當日統籌（Day-of Coordinator）",
      daysBefore: 90,
    });
  }

  // Destination
  if (p.key === "destination") {
    items.push({
      sortOrder: 25,
      category: "前置",
      title: "確認目的地的結婚法律手續",
      description: "部分國家需要在地居留期、文件公證",
      daysBefore: 270,
    });
    items.push({
      sortOrder: 35,
      category: "前置",
      title: "安排賓客機票 / 住宿團體預訂",
      daysBefore: 180,
    });
  }

  // Civil
  if (p.key === "civil_intimate") {
    items.push({
      sortOrder: 5,
      category: "前置",
      title: "預約戶政事務所辦理結婚登記",
      description: "需要 2 名成年證人到場",
      daysBefore: 30,
    });
  }

  // Family conflict
  if (concerns.includes("family_conflict")) {
    items.push({
      sortOrder: 8,
      category: "前置",
      title: "和雙方家長正式吃飯討論大方向",
      description: "建議在訂場地之前先談妥規模、預算分擔、禮俗程度",
      daysBefore: 240,
    });
  }

  // Elderly care
  if (concerns.includes("elderly_care") || concerns.includes("guest_logistics")) {
    items.push({
      sortOrder: 175,
      category: "賓客",
      title: "安排長輩接送 / 接駁車",
      description: "若場地離市區遠，建議至少安排 1 台接駁車",
      daysBefore: 30,
    });
  }

  return items;
}

/** Build a personality-flavoured note describing the wizard result.
 *
 * Body is plain text (no markdown ** literals). The 筆記 page detects this
 * note by title and renders a polished card view using project fields +
 * the personality archetype — the body itself is just a human-readable
 * fallback for users who export / share / view it elsewhere.
 */
function buildPersonalityNote(p: Personality, answers: WizardAnswers): {
  title: string;
  body: string;
} {
  const guestN = guestEstimate(answers);
  const budgetN = budgetEstimate(answers);
  const budgetMan = Math.round(budgetN / 10000);
  return {
    title: `${p.emoji} ${p.title} · 婚禮性格卡`,
    body: [
      `${p.emoji}  ${p.title}`,
      "",
      p.blurb,
      "",
      `建議籌備期　${p.prepMonths.min}–${p.prepMonths.max} 個月`,
      `預算範圍　　NT$ ${Math.round(p.budgetTwd.min / 10000)}–${Math.round(p.budgetTwd.max / 10000)} 萬`,
      `你填的預算　約 NT$ ${budgetMan} 萬`,
      `預估賓客　　${guestN} 人`,
      "",
      "Top 3 容易踩雷的事",
      ...p.watchouts.map((w, i) => `${i + 1}. ${w}`),
      "",
      "這張性格卡只是起點，你可以隨時刪除或調整下面預填的所有內容。",
    ].join("\n"),
  };
}

/** Compute the suggested wedding date from the wizard answer. */
function parseWeddingDate(answers: WizardAnswers): Date | null {
  const raw = answers.wedding_date as string | undefined;
  if (!raw) return null;
  const d = new Date(raw);
  if (Number.isNaN(d.getTime())) return null;
  return d;
}

/**
 * Build the entire pre-fill plan. Pure function — does NOT touch the DB.
 * Caller wraps the result in a transaction inside createProject.
 */
export function buildPrefillPlan(answers: WizardAnswers): PrefillPlan {
  const personality = calculatePersonality(answers);
  const totalBudget = budgetEstimate(answers);
  const guests = guestEstimate(answers);
  const weddingDate = parseWeddingDate(answers);

  const events = buildEvents(answers);
  const budget = buildBudget(personality, totalBudget);
  const personalityNote = buildPersonalityNote(personality, answers);

  return {
    personality,
    events,
    budget,
    budgetTotalTwd: totalBudget,
    checklist: personalityChecklistAddons(personality, answers),
    notes: [personalityNote],
    estimatedGuests: guests,
    weddingDate,
  };
}

/* ─────────────────────────────────────────────────────────────
 * Reverse lookup: question id → category label
 * ───────────────────────────────────────────────────────────── */

export function getQuestion(id: string): Question | undefined {
  return QUESTIONS.find((q) => q.id === id);
}

export function categoryLabel(c: Category): string {
  return {
    basic: "基本資訊",
    structural: "結構性決策",
    style: "風格偏好",
    resources: "資源條件",
  }[c];
}
