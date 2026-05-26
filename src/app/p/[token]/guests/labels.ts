export const SIDE_LABEL: Record<"BRIDE" | "GROOM" | "NEUTRAL", string> = {
  BRIDE: "女方",
  GROOM: "男方",
  NEUTRAL: "共同",
};

export const DIETARY_LABEL = {
  STANDARD: "葷食",
  VEGETARIAN: "全素",
  LACTO_OVO_VEG: "蛋奶素",
  PESCATARIAN: "海鮮素",
  HALAL: "清真",
  KOSHER: "潔食",
  CHILD_MEAL: "兒童餐",
  OTHER: "其他",
} as const;

export const RSVP_LABEL = {
  PENDING: "待回",
  YES: "出席",
  NO: "不克",
  MAYBE: "不確定",
  NOT_INVITED: "不邀",
} as const;

export const RSVP_BADGE = {
  PENDING:     "bg-paper-deep text-ink-soft",
  YES:         "bg-jade/15 text-jade",
  NO:          "bg-rouge/15 text-rouge",
  MAYBE:       "bg-gold/15 text-gold",
  NOT_INVITED: "bg-ink/10 text-ink-soft",
} as const;
