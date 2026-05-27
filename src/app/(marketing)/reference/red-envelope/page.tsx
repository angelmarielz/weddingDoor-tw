"use client";

import { useState } from "react";
import Link from "next/link";
import {
  REGIONS,
  RED_ENVELOPE_TABLE,
  CUSTOMS_TABLE,
  BUDGET_SPLIT_TABLE,
  formatBand,
  type Region,
} from "@/lib/money-reference";

export default function RedEnvelopePage() {
  const [region, setRegion] = useState<Region>("TW");

  return (
    <main className="max-w-3xl mx-auto px-5 py-12">
      <header className="mb-8">
        <p className="text-rouge text-xs uppercase tracking-[0.22em] mb-2">
          ✦ 婚禮行情 · Reference
        </p>
        <h1 className="font-serif text-[2rem] sm:text-[2.4rem] leading-tight mb-3">
          紅包 / 聘金 / 嫁妝 行情表
        </h1>
        <p className="text-ink-soft text-sm leading-relaxed">
          各地區華人婚禮的常見金額參考。所有區間皆為「常見落點」，**不是「應該包多少」**。
          視交情、場地、家庭傳統而定。
        </p>
      </header>

      {/* Region tabs */}
      <div className="flex flex-wrap gap-1.5 mb-6 pb-2 border-b border-line-soft">
        {REGIONS.map((r) => (
          <button
            key={r.key}
            type="button"
            onClick={() => setRegion(r.key)}
            className={`text-[13px] px-3 py-1.5 rounded-full border transition-colors ${
              region === r.key
                ? "bg-rouge text-white border-rouge"
                : "bg-white border-line-soft text-ink-soft hover:border-rouge/30"
            }`}
          >
            <span className="mr-1">{r.flag}</span>
            {r.label}
            <span className="ml-1.5 text-[10.5px] opacity-70">{r.currency}</span>
          </button>
        ))}
      </div>

      {/* Red envelope table */}
      <Section title="🧧 賓客紅包行情" sub="出席者包給新人，以人為單位">
        <ul className="space-y-2">
          {RED_ENVELOPE_TABLE.map((row, i) => {
            const band = row.bandsByRegion[region];
            return (
              <li
                key={i}
                className="flex items-start justify-between gap-3 card-soft p-3"
              >
                <div className="flex items-start gap-2.5 flex-1 min-w-0">
                  <span className="text-xl flex-shrink-0" aria-hidden>{row.emoji}</span>
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-medium">{row.relation}</div>
                    {row.context && (
                      <div className="text-[11px] text-ink-soft mt-0.5">{row.context}</div>
                    )}
                  </div>
                </div>
                <div className="text-right flex-shrink-0">
                  <div className="font-serif text-[14.5px] tabular-nums text-rouge-deep">
                    {formatBand(band, region)}
                  </div>
                  {band.note && (
                    <div className="text-[10.5px] text-ink-soft mt-0.5">{band.note}</div>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      </Section>

      <Section title="💍 聘金 / 嫁妝 / 禮俗紅包" sub="雙方家庭間的禮金往來">
        <ul className="space-y-2">
          {CUSTOMS_TABLE.map((row, i) => {
            const band = row.bandsByRegion[region];
            return (
              <li key={i} className="card-soft p-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-2.5 flex-1 min-w-0">
                    <span className="text-xl flex-shrink-0" aria-hidden>{row.emoji}</span>
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-medium">{row.item}</div>
                      <div className="text-[11.5px] text-ink-soft mt-0.5 leading-snug">
                        {row.desc}
                      </div>
                    </div>
                  </div>
                  <div className="text-right flex-shrink-0">
                    <div className="font-serif text-[14.5px] tabular-nums text-rouge-deep">
                      {formatBand(band, region)}
                    </div>
                    {band.note && (
                      <div className="text-[10.5px] text-ink-soft mt-0.5">{band.note}</div>
                    )}
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      </Section>

      <Section title="💰 總預算分配參考" sub="各分類佔總預算比例的常見範圍">
        <div className="card-soft p-4">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-[11px] uppercase tracking-wider text-ink-mute border-b border-line-soft">
                <th className="pb-2 pr-2">分類</th>
                <th className="pb-2 text-right tabular-nums">建議占比</th>
              </tr>
            </thead>
            <tbody>
              {BUDGET_SPLIT_TABLE.map((row, i) => {
                const [pmin, pmax] = row.percentByRegion[region];
                return (
                  <tr key={i} className="border-b border-line-soft/60 last:border-0">
                    <td className="py-2.5 pr-2">
                      <span className="mr-1.5" aria-hidden>{row.emoji}</span>
                      {row.category}
                    </td>
                    <td className="py-2.5 text-right tabular-nums">
                      <span className="font-serif text-rouge-deep">
                        {pmin}–{pmax}
                      </span>
                      <span className="text-ink-soft text-xs ml-0.5">%</span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Section>

      <aside className="mt-10 p-5 rounded-xl border border-rouge/20 bg-rouge-tint/30">
        <h3 className="font-medium mb-2 text-rouge-deep">怎麼用這份行情表？</h3>
        <ul className="space-y-1.5 text-sm text-ink leading-relaxed">
          <li>• <strong>賓客紅包</strong>：來賓參考的金額（會影響你們收到的禮金總額）。</li>
          <li>• <strong>聘金 / 嫁妝</strong>：在雙方家庭協商時當參考起點。實際金額是禮俗 + 心意 + 家庭風格的綜合決定。</li>
          <li>• <strong>預算分配</strong>：拿總預算去乘上百分比，看看跟你目前的分配差多少。</li>
          <li>• 不要拿這份表去逼長輩 — 區間是「常見落點」，不是規矩。</li>
        </ul>
        <Link
          href="/project/wizard"
          className="inline-block mt-4 text-[13px] text-rouge hover:underline font-medium"
        >
          開始建立你們的婚禮空間 →
        </Link>
      </aside>
    </main>
  );
}

function Section({
  title,
  sub,
  children,
}: {
  title: string;
  sub: string;
  children: React.ReactNode;
}) {
  return (
    <section className="mb-8">
      <h2 className="font-serif text-xl mb-1">{title}</h2>
      <p className="text-xs text-ink-soft mb-3">{sub}</p>
      {children}
    </section>
  );
}
