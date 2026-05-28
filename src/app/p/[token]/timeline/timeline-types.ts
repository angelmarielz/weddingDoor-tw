// No "use client" — pure types and constants

/* ── 階段分組（依時間自動歸類） ─────────────────────────────────── */
export type Phase = {
  key: string;
  label: string;
  hint: string;
  tone: "rouge" | "plum" | "gold" | "jade";
};

export const PHASES: Phase[] = [
  { key: "prep",  label: "新人準備",     hint: "梳化、進場前準備", tone: "rouge" },
  { key: "fetch", label: "迎娶 / 文定", hint: "車隊出發 ~ 入男方家", tone: "plum"  },
  { key: "rite",  label: "儀式 / 拜別", hint: "拜祖先、敬茶、儀式",  tone: "gold"  },
  { key: "feast", label: "喜宴 / 入席", hint: "迎賓、進場、敬酒、送客", tone: "jade" },
  { key: "after", label: "其他 / 隔日", hint: "回門、Day-after",  tone: "plum"  },
];

/** 時間 → 階段。沒填時間的歸到「待安排」。 */
export function bucketOf(time: string | null): string {
  if (!time) return "unset";
  const m = time.match(/(\d{1,2}):(\d{2})/);
  if (!m) return "unset";
  const h = Number(m[1]);
  if (h < 9) return "prep";
  if (h < 11) return "fetch";
  if (h < 14) return "rite";
  if (h < 22) return "feast";
  return "after";
}

export const TONE_CLS: Record<Phase["tone"], { bar: string; chip: string; dot: string; ring: string }> = {
  rouge: { bar: "bg-rouge",  chip: "bg-rouge-soft text-rouge-deep",  dot: "bg-rouge",  ring: "ring-rouge/30"  },
  plum:  { bar: "bg-plum",   chip: "bg-plum-soft text-plum-deep",    dot: "bg-plum",   ring: "ring-plum/30"   },
  gold:  { bar: "bg-gold",   chip: "bg-gold-soft text-gold",         dot: "bg-gold",   ring: "ring-gold/30"   },
  jade:  { bar: "bg-jade",   chip: "bg-jade-soft text-jade",         dot: "bg-jade",   ring: "ring-jade/30"   },
};
