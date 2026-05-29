import { DRESS_ARCHETYPES, type DressStyleKey } from "@/lib/dress-styles";
import type { DressOccasion, DressStatus } from "@prisma/client";

export const OCCASION_META: Record<
  DressOccasion,
  { label: string; icon: string; sortOrder: number; sub: string }
> = {
  ENGAGEMENT: {
    label: "文定 / 訂婚",
    icon: "🪷",
    sortOrder: 1,
    sub: "奉茶、過大禮、長輩餐桌",
  },
  TEA_CEREMONY: {
    label: "茶會 / 敬茶",
    icon: "🫖",
    sortOrder: 2,
    sub: "婚宴前的長輩敬茶",
  },
  CEREMONY_MAIN: {
    label: "主婚紗",
    icon: "👰",
    sortOrder: 3,
    sub: "證婚、進場、儀式",
  },
  RECEPTION_SECOND: {
    label: "二進 (敬酒)",
    icon: "🥂",
    sortOrder: 4,
    sub: "婚宴中換裝出來敬酒",
  },
  RECEPTION_THIRD: {
    label: "三進 (送客)",
    icon: "🎀",
    sortOrder: 5,
    sub: "若有第三套換裝",
  },
  SEND_OFF: {
    label: "送客 / 收禮",
    icon: "💐",
    sortOrder: 6,
    sub: "輕便服送賓客離場",
  },
  RETURN_VISIT: {
    label: "歸寧",
    icon: "🏠",
    sortOrder: 7,
    sub: "婚後回娘家的旗袍 / 禮服",
  },
  OTHER: {
    label: "其他",
    icon: "✦",
    sortOrder: 99,
    sub: "彩排、拍婚紗照、其他場合",
  },
};

export const STATUS_META: Record<
  DressStatus,
  { label: string; emoji: string; chip: string }
> = {
  WISHLIST: {
    label: "還在挑",
    emoji: "💭",
    chip: "bg-paper-deep/40 text-ink-soft border-line",
  },
  TRIED_ON: {
    label: "試穿過",
    emoji: "👗",
    chip: "bg-plum-soft/70 text-plum-deep border-plum/30",
  },
  BOOKED: {
    label: "已訂",
    emoji: "📝",
    chip: "bg-gold-soft text-gold border-gold/40",
  },
  PAID: {
    label: "已付款",
    emoji: "💰",
    chip: "bg-rouge-tint text-rouge-deep border-rouge/40",
  },
  PICKED_UP: {
    label: "已取件",
    emoji: "✨",
    chip: "bg-jade-soft text-jade border-jade/40",
  },
  RETURNED: {
    label: "已歸還",
    emoji: "✓",
    chip: "bg-paper-deep text-ink-mute border-line line-through",
  },
};

/** Used in select dropdowns + display labels */
export function styleKeyLabel(key: string | null | undefined): string | null {
  if (!key) return null;
  const arch = DRESS_ARCHETYPES[key as DressStyleKey];
  return arch ? `${arch.emoji} ${arch.title}` : key;
}
