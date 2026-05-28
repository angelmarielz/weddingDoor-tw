import type { Metadata } from "next";
import Link from "next/link";
import {
  CARAT_VISUAL,
  DIAMOND_BUDGET_TABLE,
  DIAMOND_SHAPES,
  DIAMOND_TRIVIA,
  FOUR_C,
  SETTING_TYPES,
  priceFor,
} from "@/lib/diamond";
import { cn } from "@/lib/utils";
import { BudgetCalculator } from "./budget-calculator";

export const metadata: Metadata = {
  title: "💎 鑽石入門 — 走進珠寶店前的三分鐘",
  description:
    "4C、形狀、鑲嵌方式、預算行情 — 用親切易懂的方式介紹鑽石知識，讓你看完後再走進珠寶店。",
  openGraph: {
    title: "鑽石入門 — 走進珠寶店前的三分鐘",
    description: "4C、形狀、鑲嵌、預算 — 新手也看得懂的鑽石知識指南。",
  },
};

// Re-render daily so the trivia / today's term rotation stays fresh on the CDN.
export const revalidate = 86400;

const TONE_BG = {
  rouge: "from-rouge-tint/70 to-plum-soft/30",
  plum: "from-plum-soft/60 to-rouge-tint/30",
  gold: "from-gold-soft/60 to-rouge-tint/30",
  jade: "from-jade-soft/60 to-plum-soft/30",
};
const TONE_TEXT = {
  rouge: "text-rouge-deep",
  plum: "text-plum-deep",
  gold: "text-gold",
  jade: "text-jade",
};
const TONE_RING = {
  rouge: "ring-rouge-soft/60",
  plum: "ring-plum-soft/60",
  gold: "ring-gold/30",
  jade: "ring-jade/30",
};

export default function DiamondLearnPage() {
  // SSR-stable trivia pick (rotates daily based on day-of-year)
  const dayOfYear = Math.floor(
    (Date.now() - new Date(new Date().getFullYear(), 0, 0).getTime()) /
      86_400_000,
  );
  const trivia = DIAMOND_TRIVIA[dayOfYear % DIAMOND_TRIVIA.length];

  return (
    <main className="max-w-5xl mx-auto px-5 py-12 sm:py-16">
      {/* ─── Hero ─── */}
      <header className="text-center mb-14">
        <p className="text-rouge text-[10.5px] uppercase tracking-[0.22em] mb-3">
          ✦ Diamond Primer
        </p>
        <h1 className="font-serif text-[2.4rem] sm:text-[3rem] leading-[1.1] tracking-tight text-ink mb-4">
          走進珠寶店前的
          <br />
          三分鐘
        </h1>
        <p className="text-ink-soft text-[14.5px] leading-[1.85] max-w-xl mx-auto">
          4C、形狀、鑲嵌、預算 — 鑽石的知識其實很有限，看完這頁，店員就騙不到你。
        </p>
      </header>

      {/* ─── 4C 翻牌卡 ─── */}
      <section className="mb-16">
        <div className="flex items-baseline justify-between flex-wrap mb-5 gap-2">
          <h2 className="font-serif text-2xl text-ink">
            4C — 鑽石的四個指標
          </h2>
          <p className="text-[12px] text-ink-soft">
            點卡片翻到背面 · Cut 是其中最重要的
          </p>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {FOUR_C.map((c) => (
            <CCardComponent key={c.key} c={c} />
          ))}
        </div>
      </section>

      {/* ─── Carat 視覺對照 ─── */}
      <section className="mb-16">
        <h2 className="font-serif text-2xl text-ink mb-2">克拉視覺對照</h2>
        <p className="text-[13px] text-ink-soft mb-5">
          同樣的圓鑽，從 0.25 到 3.0 克拉的實際直徑大小。
        </p>
        <div className="card-soft p-6 sm:p-8">
          <div className="flex items-end justify-between gap-2 overflow-x-auto pb-2">
            {CARAT_VISUAL.map((v) => (
              <div
                key={v.carat}
                className="flex flex-col items-center gap-2 flex-shrink-0 min-w-[3rem]"
              >
                <div
                  className="rounded-full bg-gradient-to-br from-white via-rouge-tint to-plum-soft/40 ring-2 ring-rouge-soft/50 shadow-[var(--shadow-soft)]"
                  style={{
                    width: `${v.diameterMm * 4}px`,
                    height: `${v.diameterMm * 4}px`,
                  }}
                  aria-hidden
                />
                <div className="text-[11px] font-medium tabular-nums">
                  {v.label}
                </div>
                <div className="text-[10px] text-ink-soft tabular-nums">
                  ⌀ {v.diameterMm}mm
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── 形狀地圖 ─── */}
      <section className="mb-16">
        <h2 className="font-serif text-2xl text-ink mb-2">8 種主要形狀</h2>
        <p className="text-[13px] text-ink-soft mb-5">
          形狀決定個性。閃度等級 1-5 ★，圓形是最閃也最保值。
        </p>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {DIAMOND_SHAPES.map((s) => (
            <article
              key={s.key}
              className="card-soft p-4 hover:border-rouge/40 transition-colors group"
            >
              <div className="flex items-start gap-3 mb-2">
                <svg
                  viewBox="0 0 100 100"
                  width="48"
                  height="48"
                  className="flex-shrink-0"
                  aria-hidden
                >
                  <path
                    d={s.svgPath}
                    fill="url(#diamond-fill)"
                    stroke="#c44569"
                    strokeWidth="1.2"
                    strokeLinejoin="round"
                  />
                  <defs>
                    <linearGradient
                      id="diamond-fill"
                      x1="0"
                      y1="0"
                      x2="1"
                      y2="1"
                    >
                      <stop offset="0%" stopColor="#fbeef3" />
                      <stop offset="50%" stopColor="#f2c7d2" />
                      <stop offset="100%" stopColor="#e6d3eb" />
                    </linearGradient>
                  </defs>
                </svg>
                <div className="flex-1 min-w-0">
                  <h3 className="font-medium text-[14px] text-ink leading-tight">
                    {s.name}
                  </h3>
                  <div className="flex items-center gap-2 text-[10.5px] text-ink-soft mt-0.5">
                    <span title="閃度">
                      {"✦".repeat(s.brilliance)}
                      <span className="opacity-30">
                        {"✦".repeat(5 - s.brilliance)}
                      </span>
                    </span>
                    <span className="text-ink-mute">·</span>
                    <span className="tabular-nums">{s.popularityPct}%</span>
                  </div>
                </div>
              </div>
              <p className="text-[12px] text-ink-soft leading-relaxed mb-2">
                {s.personality}
              </p>
              <div className="text-[10.5px] text-ink-mute leading-snug border-t border-line-soft pt-2 mt-2">
                <div>👋 {s.flatters}</div>
                <div className="mt-0.5">💍 {s.pairedSetting}</div>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* ─── 鑲嵌 ─── */}
      <section className="mb-16">
        <h2 className="font-serif text-2xl text-ink mb-2">6 種鑲嵌方式</h2>
        <p className="text-[13px] text-ink-soft mb-5">
          鑲嵌決定戒指的個性。爪鑲最閃、包鑲最安全、Halo 最有戲。
        </p>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {SETTING_TYPES.map((s) => (
            <article key={s.key} className="card-soft p-4">
              <div className="flex items-center gap-2 mb-2">
                <span className="text-2xl" aria-hidden>
                  {s.emoji}
                </span>
                <h3 className="font-medium text-[14px] text-ink">{s.name}</h3>
              </div>
              <p className="text-[12.5px] text-ink-soft leading-relaxed mb-3">
                {s.description}
              </p>
              <div className="text-[10.5px] text-ink-soft leading-snug">
                <div className="text-jade">
                  ✓{" "}
                  {s.pros.map((p, i) => (
                    <span key={p}>
                      {p}
                      {i < s.pros.length - 1 && " · "}
                    </span>
                  ))}
                </div>
                <div className="text-rouge-deep mt-0.5">
                  ✕{" "}
                  {s.cons.map((c, i) => (
                    <span key={c}>
                      {c}
                      {i < s.cons.length - 1 && " · "}
                    </span>
                  ))}
                </div>
              </div>
              <div className="text-[10.5px] text-ink-mute italic mt-2 pt-2 border-t border-line-soft">
                適合：{s.bestFor}
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* ─── 預算計算機（client island）─── */}
      <section className="mb-16">
        <h2 className="font-serif text-2xl text-ink mb-2">預算試算</h2>
        <p className="text-[13px] text-ink-soft mb-5">
          台灣 2024-2026 常見落點，依克拉數與品質等級估算。
        </p>
        <BudgetCalculator />

        <details className="mt-5 card-soft p-4">
          <summary className="cursor-pointer text-[13px] font-medium text-ink">
            展開：完整預算對照表
          </summary>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-[12.5px] min-w-[28rem]">
              <thead className="text-[10.5px] uppercase tracking-wider text-ink-mute">
                <tr className="border-b border-line-soft">
                  <th className="text-left py-2 pr-2">克拉</th>
                  <th className="text-right py-2 tabular-nums">入門</th>
                  <th className="text-right py-2 tabular-nums">中段</th>
                  <th className="text-right py-2 tabular-nums">高階</th>
                </tr>
              </thead>
              <tbody>
                {DIAMOND_BUDGET_TABLE.map((row) => (
                  <tr
                    key={row.carat}
                    className="border-b border-line-soft/40 last:border-0"
                  >
                    <td className="py-2.5 pr-2 font-medium tabular-nums">
                      {row.carat.toFixed(2)} ct
                    </td>
                    {row.rangeTwd.map((p, i) => (
                      <td
                        key={i}
                        className="py-2.5 text-right tabular-nums text-ink-soft"
                      >
                        NT$ {p.toLocaleString("en-US")}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </details>
      </section>

      {/* ─── 冷知識 + CTA ─── */}
      <section className="mb-12 card-soft p-6 bg-gradient-to-br from-rouge-tint/40 to-plum-soft/20">
        <div className="text-[10.5px] uppercase tracking-[0.22em] text-rouge font-medium mb-2">
          💡 你知道嗎？
        </div>
        <p className="font-serif text-lg text-ink leading-snug">{trivia}</p>
      </section>

      <div className="text-center">
        <Link
          href="/jewelry-style"
          className="inline-block px-6 py-3 rounded-full bg-rouge text-white font-medium text-[14px] hover:bg-rouge-deep transition-colors"
        >
          ✨ 找到你的婚戒風格 → 6 題小測驗
        </Link>
        <p className="text-[11.5px] text-ink-mute mt-3">
          90 秒，告訴你哪些品牌符合你的風格
        </p>
      </div>
    </main>
  );
}

/* ─── 4C 翻牌卡片（CSS-only flip）─────────────────────── */

function CCardComponent({ c }: { c: (typeof FOUR_C)[number] }) {
  const bg = TONE_BG[c.tone];
  const text = TONE_TEXT[c.tone];
  const ring = TONE_RING[c.tone];
  return (
    <div className="group [perspective:1000px] h-[20rem] cursor-pointer">
      <div
        className={cn(
          "relative w-full h-full transition-transform duration-700 [transform-style:preserve-3d]",
          "group-hover:[transform:rotateY(180deg)] group-focus-within:[transform:rotateY(180deg)]",
        )}
      >
        {/* Front */}
        <article
          tabIndex={0}
          className={cn(
            "absolute inset-0 [backface-visibility:hidden] rounded-2xl border border-line ring-2 overflow-hidden p-5 flex flex-col bg-gradient-to-br",
            bg,
            ring,
            "outline-none",
          )}
        >
          <div className="text-[10px] uppercase tracking-[0.22em] text-ink-mute mb-2">
            ✦ Quality
          </div>
          <div className="text-5xl mb-3 leading-none" aria-hidden>
            {c.emoji}
          </div>
          <h3 className={cn("font-serif text-2xl leading-tight", text)}>
            {c.title}
          </h3>
          <p className="text-[13px] text-ink-soft mt-2 leading-relaxed">
            {c.tagline}
          </p>
          <div className="flex-1" />
          <div className="text-[10.5px] text-ink-mute italic text-right">
            點 / hover 翻面 ↻
          </div>
        </article>

        {/* Back */}
        <article
          className={cn(
            "absolute inset-0 [backface-visibility:hidden] [transform:rotateY(180deg)] rounded-2xl border border-line ring-2 bg-paper overflow-hidden p-5 flex flex-col",
            ring,
          )}
        >
          <h4 className={cn("font-medium text-sm mb-2", text)}>
            {c.title} · 怎麼挑
          </h4>
          <div className="space-y-2.5 text-[12.5px] text-ink leading-relaxed flex-1 overflow-y-auto wd-thin-scroll pr-1">
            <div>
              <div className="text-[10px] uppercase tracking-wider text-ink-mute">
                它在量什麼
              </div>
              <p className="mt-0.5">{c.what}</p>
            </div>
            <div>
              <div className="text-[10px] uppercase tracking-wider text-ink-mute">
                怎麼花這筆錢
              </div>
              <p className="mt-0.5">{c.how}</p>
            </div>
            <div className="bg-jade-soft/50 rounded-lg px-2.5 py-1.5">
              <div className="text-[10px] uppercase tracking-wider text-jade">
                ✓ 甜蜜點
              </div>
              <p className="mt-0.5">{c.sweetSpot}</p>
            </div>
            <div className="bg-rouge-tint/60 rounded-lg px-2.5 py-1.5">
              <div className="text-[10px] uppercase tracking-wider text-rouge-deep">
                ⚠ 避雷
              </div>
              <p className="mt-0.5">{c.watchout}</p>
            </div>
          </div>
        </article>
      </div>
    </div>
  );
}
