/**
 * Wedding-day countdown helpers — pure functions used by Countdown component
 * and dashboard banner. Separating the math here so unit tests + SSR are
 * straightforward without `new Date()` side effects sprinkled in components.
 */

export type WeddingDayPhase =
  | "future"         // weddingDate is in the future
  | "today"          // weddingDate is today (same calendar day)
  | "past";          // weddingDate has passed

export type MilestoneTier =
  | "wedding_day"    // T - 0 — full screen overlay
  | "one_day"        // T - 1
  | "three_days"     // T - 3 (this week)
  | "one_week"       // T - 7
  | "ten_days"       // T - 10
  | "one_month"      // T - 30
  | "fifty_days"     // T - 50
  | "hundred_days"   // T - 100
  | "two_hundred"    // T - 200
  | "year_out"       // T - 365+
  | "post_one_week"  // newlywed first week
  | "post_one_month"
  | "post_anniversary" // 365 days after wedding
  | null;

const DAY_MS = 24 * 60 * 60 * 1000;

/** Whole-day delta. Positive = future, 0 = today, negative = past. */
export function daysUntil(target: Date, now: Date = new Date()): number {
  const tStart = new Date(target).setHours(0, 0, 0, 0);
  const nStart = new Date(now).setHours(0, 0, 0, 0);
  return Math.round((tStart - nStart) / DAY_MS);
}

export function weddingPhase(
  target: Date,
  now: Date = new Date(),
): WeddingDayPhase {
  const d = daysUntil(target, now);
  if (d === 0) return "today";
  if (d > 0) return "future";
  return "past";
}

/** Detect which milestone tier the current countdown falls into.
 *
 * Returns `null` when no special-case applies (regular day in between).
 * UI uses this to decide whether to display the milestone banner / overlay.
 */
export function milestoneTier(
  target: Date,
  now: Date = new Date(),
): MilestoneTier {
  const d = daysUntil(target, now);
  // Wedding-day overlay
  if (d === 0) return "wedding_day";
  // Imminent countdown — banner the user really needs to see
  if (d === 1) return "one_day";
  if (d > 0 && d <= 3) return "three_days";
  if (d > 0 && d <= 7) return "one_week";
  // Exact milestone hits — extra-celebratory
  if (d === 10) return "ten_days";
  if (d === 30) return "one_month";
  if (d === 50) return "fifty_days";
  if (d === 100) return "hundred_days";
  if (d === 200) return "two_hundred";
  if (d === 365) return "year_out";
  // Post-wedding
  if (d === -7) return "post_one_week";
  if (d === -30) return "post_one_month";
  if (d === -365) return "post_anniversary";
  return null;
}

/** Human-friendly Chinese label for the milestone tier. */
export function milestoneLabel(t: MilestoneTier): {
  title: string;
  sub: string;
  emoji: string;
  tone: "rouge" | "plum" | "gold" | "jade";
} | null {
  switch (t) {
    case "wedding_day":
      return { title: "今天是大日子", sub: "深呼吸，慢慢享受", emoji: "💗", tone: "rouge" };
    case "one_day":
      return { title: "明天就是大日子", sub: "今晚早點睡 ❤", emoji: "🌙", tone: "rouge" };
    case "three_days":
      return { title: "進入最後三天倒數", sub: "深呼吸，東西都備好了", emoji: "🔥", tone: "rouge" };
    case "one_week":
      return { title: "這週就是大日子！", sub: "確認所有細節，剩下就放鬆", emoji: "✨", tone: "rouge" };
    case "ten_days":
      return { title: "倒數 10 天", sub: "最後衝刺，照顧好自己", emoji: "🎯", tone: "rouge" };
    case "one_month":
      return { title: "倒數 1 個月", sub: "進入最後一哩路", emoji: "🗓️", tone: "gold" };
    case "fifty_days":
      return { title: "倒數 50 天", sub: "差不多要進細節調整期了", emoji: "📍", tone: "gold" };
    case "hundred_days":
      return { title: "倒數 100 天", sub: "重要里程碑！記得做小慶祝", emoji: "💯", tone: "plum" };
    case "two_hundred":
      return { title: "倒數 200 天", sub: "中段檢核點，可以排試菜了", emoji: "📅", tone: "plum" };
    case "year_out":
      return { title: "整整一年後就是了", sub: "時間還很多，慢慢規劃", emoji: "🌱", tone: "jade" };
    case "post_one_week":
      return { title: "新婚一週紀念", sub: "辛苦了，給自己一個獎勵", emoji: "🥂", tone: "rouge" };
    case "post_one_month":
      return { title: "新婚滿月", sub: "把這個月最棒的瞬間寫下來", emoji: "🌸", tone: "gold" };
    case "post_anniversary":
      return { title: "結婚週年快樂", sub: "回顧當年的籌備，要不要打開一年前寫的信？", emoji: "💍", tone: "rouge" };
    default:
      return null;
  }
}

/** Days since wedding (positive integer) — for 新婚 X 天 display. */
export function daysSinceWedding(target: Date, now: Date = new Date()): number {
  const d = daysUntil(target, now);
  return d < 0 ? -d : 0;
}
