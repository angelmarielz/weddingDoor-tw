import type { Metadata } from "next";
import Link from "next/link";
import {
  findGoodWeddingDays,
  weddingVerdict,
} from "@/lib/lunar";

export const metadata: Metadata = {
  title: "未來 12 個月的好日子（農民曆 · 宜嫁娶）",
  description:
    "依據傳統農民曆「宜嫁娶」與沖煞篩選出的良辰吉日。系統幫你列出未來 12 個月所有可選的婚期，可依生肖過濾。",
};

// Render at most once a day — calendar data is stable. (24 * 60 * 60)
export const revalidate = 86400;

export default function GoodWeddingDatesPage() {
  const today = new Date();
  const oneYear = new Date(today);
  oneYear.setFullYear(oneYear.getFullYear() + 1);

  const days = findGoodWeddingDays(today, oneYear, [], 200);

  // Group by year-month for the section headers
  const byMonth = new Map<string, typeof days>();
  for (const d of days) {
    const key = d.solarIso.slice(0, 7);
    const arr = byMonth.get(key) ?? [];
    arr.push(d);
    byMonth.set(key, arr);
  }

  return (
    <main className="max-w-3xl mx-auto px-5 py-12">
      <header className="mb-8">
        <p className="text-rouge text-xs uppercase tracking-[0.22em] mb-2">
          ✦ 農民曆參考 · Lunar Calendar
        </p>
        <h1 className="font-serif text-[2rem] sm:text-[2.4rem] leading-tight mb-3">
          未來 12 個月的好日子
        </h1>
        <p className="text-ink-soft text-sm leading-relaxed">
          依據傳統農民曆「宜嫁娶」篩選。每個日子標明農曆日期、干支、沖煞生肖。
          系統不替你做任何「不能選」的判斷 — 真正決定還是你跟雙方家庭。
        </p>
        <p className="text-ink-soft text-xs mt-3">
          資料來源：lunar-typescript 套件，以傳統黃曆規則計算。共找到{" "}
          <strong className="text-rouge">{days.length}</strong> 個建議日。
        </p>
      </header>

      <div className="space-y-8">
        {Array.from(byMonth.entries()).map(([month, list]) => (
          <section key={month}>
            <h2 className="font-serif text-lg text-ink mb-3 flex items-center gap-2">
              <span className="text-rouge">●</span>
              {month.replace("-", " 年 ") + " 月"}
              <span className="text-xs text-ink-soft font-normal">
                ({list.length} 個建議日)
              </span>
            </h2>
            <ul className="grid sm:grid-cols-2 gap-2">
              {list.map((d) => {
                const v = weddingVerdict(d);
                const date = new Date(d.solarIso);
                const weekday = ["日", "一", "二", "三", "四", "五", "六"][
                  date.getDay()
                ];
                return (
                  <li
                    key={d.solarIso}
                    className="card-soft px-3 py-2.5 flex items-start justify-between gap-3"
                  >
                    <div className="flex-1 min-w-0">
                      <div className="flex items-baseline gap-2">
                        <span className="font-serif text-lg tabular-nums">
                          {d.solarIso.slice(8, 10)}
                        </span>
                        <span className="text-[11px] text-ink-soft">
                          週{weekday} · {d.lunarShort}
                        </span>
                      </div>
                      <div className="text-[11px] text-ink-soft mt-0.5">
                        干支 {d.ganZhi}{" "}
                        {d.chong && <span className="text-rouge">沖{d.chongAnimal ?? d.chong}</span>}
                      </div>
                      {d.festivals.length > 0 && (
                        <div className="text-[10.5px] text-gold mt-0.5">
                          {d.festivals.join(" · ")}
                        </div>
                      )}
                    </div>
                    <span
                      className={`text-[10.5px] uppercase tracking-wider px-1.5 py-0.5 rounded-full self-start whitespace-nowrap ${
                        v.tone === "jade"
                          ? "bg-jade-soft text-jade"
                          : v.tone === "rouge"
                            ? "bg-rouge-soft text-rouge-deep"
                            : "bg-paper-deep text-ink-soft"
                      }`}
                    >
                      {v.text}
                    </span>
                  </li>
                );
              })}
            </ul>
          </section>
        ))}
      </div>

      <aside className="mt-10 card-soft p-5">
        <h3 className="font-medium mb-2">怎麼選？</h3>
        <ul className="space-y-1.5 text-sm text-ink-soft">
          <li>• 雙方家庭都不在意 → 挑週末 + 「宜嫁娶」 就好。</li>
          <li>• 雙方家庭很在意 → 挑日子前讓父母看一眼。</li>
          <li>• 沖到生肖 → 通常代表那一年生肖不在現場（可選但要避開親朋好友的生肖）。</li>
          <li>• 節氣節日（如清明、冬至、中元）通常會避開。</li>
        </ul>
        <Link
          href="/project/wizard"
          className="inline-block mt-4 text-[13px] text-rouge hover:underline"
        >
          開始建立你們的婚禮空間 →
        </Link>
      </aside>
    </main>
  );
}
