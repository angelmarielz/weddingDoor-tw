/**
 * 農民曆 / 黃曆 helpers — wraps lunar-typescript.
 *
 * Used by:
 *  - Dashboard hero: 「農曆八月初五 · 宜嫁娶 · 沖狗」
 *  - Wizard date question: 「✦ 宜嫁娶」 hint
 *  - /reference/wedding-dates : public 「未來 12 個月好日子」 list
 */

import { Solar, type Lunar } from "lunar-typescript";

export interface LunarInfo {
  /** 國曆 ISO YYYY-MM-DD */
  solarIso: string;
  /** 農曆完整描述 e.g. "二〇二六年八月初五" */
  lunarText: string;
  /** 月份簡寫 e.g. "八月初五" */
  lunarShort: string;
  /** 干支 e.g. "壬辰" */
  ganZhi: string;
  /** 沖 e.g. "(丙戌)狗" */
  chong: string;
  /** 沖煞動物 e.g. "狗" — derived from chong, for filtering. */
  chongAnimal: string | null;
  /** 宜 — 適合做的事，up to ~10 items */
  yi: string[];
  /** 忌 — 不適合做的事 */
  ji: string[];
  /** 嫁娶 在「宜」中 */
  isGoodForWedding: boolean;
  /** 嫁娶 在「忌」中 */
  isBadForWedding: boolean;
  /** 是否是節氣 / 節日 (e.g., 中元節 / 立秋 / 春節 etc.) */
  festivals: string[];
}

const CHONG_ANIMAL_RX = /\)([^\s]+)$/;

export function getLunarInfo(date: Date): LunarInfo {
  const d = new Date(date);
  const solar = Solar.fromYmd(d.getFullYear(), d.getMonth() + 1, d.getDate());
  const lunar = solar.getLunar();
  const chong = lunar.getDayChongDesc() ?? "";
  const animalMatch = chong.match(CHONG_ANIMAL_RX);
  const yi = lunar.getDayYi() ?? [];
  const ji = lunar.getDayJi() ?? [];
  return {
    solarIso: `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`,
    lunarText: lunar.toString(),
    lunarShort: shortLunar(lunar),
    ganZhi: lunar.getDayInGanZhi(),
    chong,
    chongAnimal: animalMatch ? animalMatch[1] : null,
    yi,
    ji,
    isGoodForWedding: yi.includes("嫁娶"),
    isBadForWedding: ji.includes("嫁娶"),
    festivals: collectFestivals(lunar),
  };
}

function shortLunar(lunar: Lunar): string {
  // e.g. "二〇二六年八月初五" → "八月初五"
  const s = lunar.toString();
  const m = s.match(/(.+?年)(.+)$/);
  return m ? m[2] : s;
}

function collectFestivals(lunar: Lunar): string[] {
  const out: string[] = [];
  const solarFest = lunar.getSolar().getFestivals?.() ?? [];
  const lunarFest = lunar.getFestivals?.() ?? [];
  const jq = lunar.getJieQi?.();
  for (const f of [...solarFest, ...lunarFest]) if (f) out.push(f);
  if (jq) out.push(jq);
  return out;
}

/** Verdict string for UI badges. */
export function weddingVerdict(info: LunarInfo): {
  text: string;
  tone: "jade" | "rouge" | "gold" | "ink";
} {
  if (info.isGoodForWedding) return { text: "✦ 宜嫁娶", tone: "jade" };
  if (info.isBadForWedding) return { text: "✗ 忌嫁娶", tone: "rouge" };
  return { text: "○ 平日", tone: "ink" };
}

/**
 * Scan a date range and return the days marked 宜嫁娶, optionally filtering
 * out days whose chongAnimal is in `avoidAnimals` (e.g. couple's 生肖).
 *
 * Capped at 200 results to avoid runaway loops.
 */
export function findGoodWeddingDays(
  start: Date,
  end: Date,
  avoidAnimals: string[] = [],
  limit = 200,
): LunarInfo[] {
  const out: LunarInfo[] = [];
  const cursor = new Date(start);
  cursor.setHours(0, 0, 0, 0);
  const stop = new Date(end);
  stop.setHours(23, 59, 59, 999);
  let i = 0;
  while (cursor <= stop && out.length < limit && i < 5000) {
    const info = getLunarInfo(cursor);
    if (
      info.isGoodForWedding &&
      (info.chongAnimal === null ||
        !avoidAnimals.includes(info.chongAnimal))
    ) {
      out.push(info);
    }
    cursor.setDate(cursor.getDate() + 1);
    i++;
  }
  return out;
}

/** Solar → 生肖 (animal) for the YEAR. Useful to derive couple's 生肖 from birth year. */
export function animalOfYear(year: number): string {
  return Solar.fromYmd(year, 6, 15).getLunar().getYearShengXiao();
}
