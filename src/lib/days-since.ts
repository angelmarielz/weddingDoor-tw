/**
 * Days-since helpers — used by the「認識第 X 天」badge on dashboard.
 * Tiny pure functions, no React.
 */

const DAY_MS = 24 * 60 * 60 * 1000;

export function daysSince(target: Date, now: Date = new Date()): number {
  const t = new Date(target).setHours(0, 0, 0, 0);
  const n = new Date(now).setHours(0, 0, 0, 0);
  return Math.max(0, Math.floor((n - t) / DAY_MS));
}

/** Pretty Chinese label, with ✦ flair for round numbers (100/500/1000…). */
export function daysSinceLabel(days: number): { text: string; emphasised: boolean } {
  const emphasised = days === 100 || days === 365 || days === 500 || days === 1000 || days % 1000 === 0;
  if (days === 0) return { text: "今天認識", emphasised: true };
  if (days === 1) return { text: "認識 1 天", emphasised: false };
  if (days === 100) return { text: "✨ 認識第 100 天", emphasised: true };
  if (days === 365) return { text: "✨ 認識滿一年", emphasised: true };
  if (days < 365) return { text: `認識第 ${days} 天`, emphasised };
  const years = Math.floor(days / 365);
  const rem = days - years * 365;
  if (rem === 0) return { text: `✨ 認識滿 ${years} 年`, emphasised: true };
  return { text: `認識第 ${days} 天 · ${years} 年又 ${rem} 天`, emphasised };
}
