import type { Gift, PartnerSide } from "@prisma/client";

export type GuestOption = {
  id: string;
  name: string;
  side: PartnerSide;
  giftReceived: number | null;
};

export type GiftWithGuest = Gift & {
  guest: { id: string; name: string; side: PartnerSide } | null;
};

export const ROLE_PRESETS = [
  "媒人",
  "主婚人",
  "介紹人",
  "伴娘",
  "伴郎",
  "新祕",
  "攝影師",
  "錄影師",
  "禮車司機",
  "會館工作人員",
  "拜禮花童",
  "其他",
];

export const EVENT_LABEL = {
  ENGAGEMENT: "訂婚",
  WEDDING: "結婚",
  TEA: "茶會",
  RETURN: "歸寧",
  PROPOSAL: "提親",
  REHEARSAL: "彩排",
  OTHER: "其他",
} as const;
