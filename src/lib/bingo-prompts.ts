/**
 * 賓客 Bingo 提示卡庫
 *
 * 婚禮現場讓賓客互動的 5x5 Bingo 卡 — 卡片中央是 FREE，
 * 其他 24 格從 prompt pool 隨機抽取。
 *
 * 提示池分三類，每張卡保證有平衡的混合（不會全是 IDENTITY 類）。
 */

export type PromptCategory = "identity" | "action" | "relationship";

export interface BingoPrompt {
  category: PromptCategory;
  /** 短句，給 Bingo 格子用 */
  short: string;
  /** 完整說明（hover / tap 看） */
  detail?: string;
}

/** Pool of 50+ prompts — 每張 Bingo 卡會從這裡抽 24 格. */
export const BINGO_POOL: BingoPrompt[] = [
  /* ─── IDENTITY (你「找到」這樣的賓客) ─── */
  { category: "identity", short: "穿粉紅色的賓客", detail: "上衣、洋裝、領帶都算" },
  { category: "identity", short: "戴眼鏡的賓客" },
  { category: "identity", short: "今天是 30 歲以下的賓客" },
  { category: "identity", short: "今天是 50 歲以上的賓客" },
  { category: "identity", short: "從南部 / 高雄上來的賓客", detail: "或從外縣市搭高鐵 / 火車來的" },
  { category: "identity", short: "從國外飛回來的賓客" },
  { category: "identity", short: "帶超過 1 個小孩來的賓客" },
  { category: "identity", short: "和你同桌但你不認識的人", detail: "至少聊上 1 分鐘" },
  { category: "identity", short: "穿西裝外套但領帶解開的男生" },
  { category: "identity", short: "穿同色系（白 / 米 / 杏）的女賓客" },
  { category: "identity", short: "頭髮染過顏色的賓客", detail: "不算白頭髮" },
  { category: "identity", short: "戴婚戒已經結婚的賓客" },
  { category: "identity", short: "戴 Apple Watch 的賓客" },

  /* ─── RELATIONSHIP (找認識新人不同身分的賓客) ─── */
  { category: "relationship", short: "認識新郎超過 10 年的人" },
  { category: "relationship", short: "認識新娘超過 10 年的人" },
  { category: "relationship", short: "和新郎是大學同學的人" },
  { category: "relationship", short: "和新娘是高中同學的人" },
  { category: "relationship", short: "新郎或新娘的同事" },
  { category: "relationship", short: "知道新人是怎麼認識的賓客" },
  { category: "relationship", short: "新人雙方都認識的賓客" },
  { category: "relationship", short: "曾經和新人去過旅行的人" },
  { category: "relationship", short: "知道新人第一次約會地點的賓客" },
  { category: "relationship", short: "看過新人在一起最久的賓客" },
  { category: "relationship", short: "認識新人但今天第一次見面的兩位賓客", detail: "你介紹他們認識" },
  { category: "relationship", short: "見證新人交往過程關鍵時刻的人" },

  /* ─── ACTION (做這件事) ─── */
  { category: "action", short: "和不同桌的賓客碰杯敬酒一次" },
  { category: "action", short: "和新郎或新娘自拍一張", detail: "傳到群組或新人手機都算" },
  { category: "action", short: "跟新人說一句祝福（不是制式的）", detail: "「祝你們白頭偕老」不算 😅" },
  { category: "action", short: "找到 3 位 不同桌賓客 一起拍張合照" },
  { category: "action", short: "嚐到本場婚宴你覺得最好吃的一道菜", detail: "並向同桌人推薦" },
  { category: "action", short: "和身邊賓客互相說「最近最開心的一件事」" },
  { category: "action", short: "幫不認識的賓客拍一張全身照" },
  { category: "action", short: "在喜糖盤拍一張俯拍照" },
  { category: "action", short: "找到一位賓客問：「你怎麼認識新人的？」" },
  { category: "action", short: "從現場找到 5 種不同顏色的花" },
  { category: "action", short: "看到拍立得 / 即時照片牆並參與一次" },
  { category: "action", short: "回想新郎或新娘最讓你印象深刻的一件事" },
  { category: "action", short: "舉手回應主持人一次互動" },
  { category: "action", short: "送上喜帖時把上面的祝福念給新人聽" },
  { category: "action", short: "拍到新人不知道你在拍的「自然反應」一張" },
  { category: "action", short: "在簽到處留下你的祝福或簽名" },
  { category: "action", short: "唱出今天會場放過的任何一首歌的副歌" },
];

/**
 * 用 seed 從 pool 抽 24 個 prompt（避免重複）。
 * 同一個 seed 每次都產生同一張卡 — 可以分享或重看。
 */
export function generateCard(seed: number): BingoPrompt[] {
  const rng = mulberry32(seed);
  const shuffled = [...BINGO_POOL].sort(() => rng() - 0.5);

  const identity = shuffled.filter((p) => p.category === "identity").slice(0, 8);
  const relationship = shuffled.filter((p) => p.category === "relationship").slice(0, 8);
  const action = shuffled.filter((p) => p.category === "action").slice(0, 8);

  // Combine + reshuffle so categories don't cluster in rows
  const combined = [...identity, ...relationship, ...action].sort(
    () => rng() - 0.5,
  );

  return combined.slice(0, 24);
}

/** Deterministic seeded RNG (Mulberry32). */
function mulberry32(a: number): () => number {
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function categoryColor(c: PromptCategory): string {
  switch (c) {
    case "identity":
      return "text-rouge-deep";
    case "relationship":
      return "text-plum-deep";
    case "action":
      return "text-jade";
  }
}

export function categoryLabel(c: PromptCategory): string {
  switch (c) {
    case "identity":
      return "找到這樣的人";
    case "relationship":
      return "和新人的關係";
    case "action":
      return "做這件事";
  }
}

/** Detect Bingo lines for a 5x5 card. cells: index 0-24 (12 is FREE).
 *  marked is a Set of cell indices. Returns lines that are completed. */
export function checkLines(marked: Set<number>): string[] {
  const lines: { name: string; cells: number[] }[] = [
    { name: "row1", cells: [0, 1, 2, 3, 4] },
    { name: "row2", cells: [5, 6, 7, 8, 9] },
    { name: "row3", cells: [10, 11, 12, 13, 14] },
    { name: "row4", cells: [15, 16, 17, 18, 19] },
    { name: "row5", cells: [20, 21, 22, 23, 24] },
    { name: "col1", cells: [0, 5, 10, 15, 20] },
    { name: "col2", cells: [1, 6, 11, 16, 21] },
    { name: "col3", cells: [2, 7, 12, 17, 22] },
    { name: "col4", cells: [3, 8, 13, 18, 23] },
    { name: "col5", cells: [4, 9, 14, 19, 24] },
    { name: "diag1", cells: [0, 6, 12, 18, 24] },
    { name: "diag2", cells: [4, 8, 12, 16, 20] },
  ];
  return lines
    .filter((l) => l.cells.every((c) => c === 12 || marked.has(c)))
    .map((l) => l.name);
}
