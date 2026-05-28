export type Kind = "memo" | "letter" | "milestone";

export const KIND_META: Record<Kind, { icon: string; label: string; tone: string; sub: string }> = {
  memo: {
    icon: "💗",
    label: "一句話 / 照片",
    tone: "rouge",
    sub: "記一個瞬間、感受、或對方剛剛說的話",
  },
  letter: {
    icon: "💌",
    label: "給未來的信",
    tone: "plum",
    sub: "寫信給一年後、五年後、結婚當天的自己 — 系統會鎖到那天",
  },
  milestone: {
    icon: "📍",
    label: "里程碑紀錄",
    tone: "gold",
    sub: "完成一個重要任務後寫下感想",
  },
};

export const SUGGESTED_LETTER_PROMPTS = [
  "我希望一年後的我們，仍然會記得這段準備過程的開心。",
  "如果有一天忘記為什麼選擇對方，請打開這封信。",
  "今天的我覺得最重要的事情是…",
  "未來如果吵架了，請記得我們約定…",
];
