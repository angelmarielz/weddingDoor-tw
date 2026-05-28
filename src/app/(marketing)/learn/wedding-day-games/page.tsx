import type { Metadata } from "next";
import Link from "next/link";
import {
  GAME_CATEGORIES,
  GAME_SCRIPTS,
  gamesByCategory,
  difficultyLabel,
  difficultyEmoji,
  type GameTone,
} from "@/lib/wedding-day-games";

export const metadata: Metadata = {
  title: "🎉 婚禮當天闖關包 — 迎娶、儀式、敬酒、送客遊戲腳本",
  description:
    "婚禮當天從迎娶闖關、證婚儀式、敬酒互動到送客時刻 — 完整可直接使用的遊戲腳本與道具清單。",
  openGraph: {
    title: "婚禮當天闖關包",
    description:
      "5 個情境、17 個遊戲腳本：迎娶、證婚、敬酒、捧花、送客，一篇完整。",
  },
};

export const revalidate = 86400;

const TONE_PILL: Record<GameTone, string> = {
  rouge: "pill pill-rouge",
  plum: "pill pill-plum",
  gold: "pill pill-gold",
  jade: "pill pill-jade",
};
const TONE_BG: Record<GameTone, string> = {
  rouge: "bg-rouge-tint/50",
  plum: "bg-plum-soft/40",
  gold: "bg-gold-soft/45",
  jade: "bg-jade-soft/40",
};
const TONE_RING: Record<GameTone, string> = {
  rouge: "ring-rouge-soft/60",
  plum: "ring-plum-soft/60",
  gold: "ring-gold/30",
  jade: "ring-jade/30",
};

export default function WeddingDayGamesPage() {
  return (
    <main className="max-w-5xl mx-auto px-5 py-12 sm:py-16">
      {/* Hero */}
      <header className="text-center mb-12">
        <p className="text-rouge text-[10.5px] uppercase tracking-[0.22em] mb-3">
          ✦ Wedding Day Toolkit
        </p>
        <h1 className="font-serif text-[2.4rem] sm:text-[3rem] leading-[1.1] tracking-tight text-ink mb-4">
          婚禮當天闖關包
        </h1>
        <p className="text-ink-soft text-[14.5px] leading-[1.85] max-w-2xl mx-auto">
          {GAME_SCRIPTS.length} 個遊戲腳本 / {GAME_CATEGORIES.length} 個情境 —
          從迎娶、證婚、婚宴、捧花到送客，每個遊戲都有完整流程、道具清單和主持人小提醒。
          可以直接印出來給伴郎伴娘參考。
        </p>
      </header>

      {/* Category anchor nav */}
      <nav className="flex flex-wrap gap-2 justify-center mb-14">
        {GAME_CATEGORIES.map((cat) => (
          <a
            key={cat.key}
            href={`#${cat.key}`}
            className={TONE_PILL[cat.tone] + " hover:opacity-80 transition-opacity"}
          >
            {cat.emoji} {cat.title}
          </a>
        ))}
      </nav>

      {/* Each category section */}
      {GAME_CATEGORIES.map((cat) => {
        const games = gamesByCategory(cat.key);
        return (
          <section key={cat.key} id={cat.key} className="mb-16 scroll-mt-20">
            {/* Category header */}
            <div
              className={`card-soft p-6 sm:p-7 mb-6 ${TONE_BG[cat.tone]} ring-1 ${TONE_RING[cat.tone]}`}
            >
              <div className="flex items-start gap-4">
                <div className="text-4xl" aria-hidden>
                  {cat.emoji}
                </div>
                <div className="flex-1 min-w-0">
                  <h2 className="font-serif text-2xl text-ink mb-1">
                    {cat.title}
                  </h2>
                  <p className="text-[12px] text-ink-mute mb-2">
                    🕐 {cat.whenLabel}
                  </p>
                  <p className="text-[14px] text-ink-soft leading-relaxed">
                    {cat.blurb}
                  </p>
                </div>
              </div>
            </div>

            {/* Games in this category */}
            <div className="grid sm:grid-cols-2 gap-4">
              {games.map((g) => (
                <article key={g.id} className="card-soft p-5 flex flex-col">
                  <header className="mb-3">
                    <div className="flex items-baseline justify-between gap-2 mb-1.5">
                      <h3 className="font-serif text-lg text-ink">{g.title}</h3>
                      <span className="text-[10.5px] text-ink-mute tabular-nums whitespace-nowrap">
                        {difficultyEmoji(g.difficulty)}{" "}
                        {difficultyLabel(g.difficulty)} · {g.durationMin} 分
                      </span>
                    </div>
                    <p className="text-[13px] text-ink-soft leading-relaxed">
                      {g.hook}
                    </p>
                  </header>

                  <dl className="text-[12px] mb-3 space-y-1.5">
                    <div className="flex gap-2">
                      <dt className="text-ink-mute w-12 flex-shrink-0">玩家</dt>
                      <dd className="text-ink-soft">{g.players}</dd>
                    </div>
                    <div className="flex gap-2">
                      <dt className="text-ink-mute w-12 flex-shrink-0">道具</dt>
                      <dd className="text-ink-soft">{g.props.join(" · ")}</dd>
                    </div>
                  </dl>

                  <details className="text-[13px] flex-1">
                    <summary className="cursor-pointer text-rouge font-medium hover:opacity-80 select-none">
                      🎬 看完整流程
                    </summary>
                    <ol className="mt-3 space-y-2 text-ink-soft list-decimal list-inside leading-relaxed marker:text-rouge marker:font-medium">
                      {g.steps.map((step, i) => (
                        <li key={i}>{step}</li>
                      ))}
                    </ol>
                    {g.hostTip && (
                      <p className="mt-3 p-3 bg-gold-soft/30 rounded-md text-[12.5px] text-ink-soft border-l-2 border-gold leading-relaxed">
                        💡 <span className="text-ink">主持人小提醒：</span>
                        {g.hostTip}
                      </p>
                    )}
                  </details>
                </article>
              ))}
            </div>
          </section>
        );
      })}

      {/* Cross-links */}
      <section className="card-soft p-6 sm:p-8 text-center bg-gradient-to-br from-rouge-tint/40 to-plum-soft/30">
        <h2 className="font-serif text-2xl text-ink mb-2">想設計專屬婚禮？</h2>
        <p className="text-[13.5px] text-ink-soft mb-5 max-w-xl mx-auto leading-relaxed">
          搭配本站的賓客 Bingo 卡和即時照片牆 — 讓你的婚禮現場一輩子難忘。
        </p>
        <div className="flex flex-wrap gap-3 justify-center">
          <Link href="/learn/guest-bingo" className="pill pill-plum hover:opacity-80">
            🎯 賓客 Bingo 工具
          </Link>
          <Link href="/jewelry-style" className="pill pill-gold hover:opacity-80">
            💎 找你的婚戒風格
          </Link>
          <Link href="/floral-style" className="pill pill-jade hover:opacity-80">
            💐 找你的花藝風格
          </Link>
        </div>
      </section>
    </main>
  );
}
