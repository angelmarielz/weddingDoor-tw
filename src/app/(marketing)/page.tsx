import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Countdown } from "@/components/website/countdown";
import { Reveal } from "@/components/website/reveal";
import { t } from "@/messages/zh-TW";
import { FOUR_C, DIAMOND_TRIVIA } from "@/lib/diamond";
import { STYLE_ARCHETYPES } from "@/lib/jewelry-styles";
import { DRESS_ARCHETYPES } from "@/lib/dress-styles";
import { getRandomTerms, categoryEmoji, categoryLabel } from "@/lib/glossary";
import { getDisplayStories } from "@/lib/scenarios";

// Hardcoded demo wedding date for the marketing dashboard mock
const DEMO_WEDDING_DATE = new Date("2027-04-18T11:30:00+08:00");
const DEMO_ACCENT = "#d3577a";

// Daily rotation on the home preview (terms + trivia) — revalidate once a day.
// Also picks up newly-approved testimonials on the same cadence.
export const revalidate = 86400;

export default async function HomePage() {
  const stories = await getDisplayStories();
  const hasRealTestimonials = stories.some((s) => s.isReal);
  return (
    <>
      {/* ============================ Hero ============================ */}
      <section className="relative overflow-hidden bg-hero-tint">
        <div className="absolute inset-0 bg-paper-grain opacity-30 pointer-events-none" />
        <div className="relative mx-auto max-w-6xl px-4 sm:px-6 py-20 sm:py-24 flex flex-col items-center">
          <div className="w-full max-w-3xl text-center flex flex-col items-center">
            <span className="pill pill-rouge mb-5">
              ✦ {t.brand.tagline}
            </span>
            <h1 className="font-serif text-[2.4rem] sm:text-[3.2rem] leading-[1.1] tracking-tight text-ink mb-6">
              {t.hero.title}
            </h1>
            <p className="text-[17px] text-ink-soft leading-relaxed mb-9 max-w-2xl">
              {t.hero.subtitle}
            </p>

            <ul className="space-y-2.5 mb-10 text-[15px] text-ink-soft inline-flex flex-col items-start mx-auto">
              {[t.hero.bulletA, t.hero.bulletB, t.hero.bulletC].map((b) => (
                <li key={b} className="flex items-start gap-2.5">
                  <span className="text-rouge mt-1 text-sm">●</span>
                  <span>{b}</span>
                </li>
              ))}
            </ul>

            <div className="flex flex-wrap gap-3 items-center justify-center">
              <Button href="/project/wizard" size="lg">
                {t.cta.start}
              </Button>
              <Button href="/tools" variant="outline" size="lg">
                {t.cta.demo}
              </Button>
            </div>
            <p className="mt-4 text-xs text-ink-mute">{t.cta.startSub}</p>
          </div>

          <div className="w-full max-w-3xl mt-16">
            <DashboardPreview />
          </div>
        </div>
      </section>

      {/* ============================ Why ============================ */}
      <section className="mx-auto max-w-6xl px-4 sm:px-6 py-20 sm:py-24">
        <Reveal>
          <div className="text-center mb-14">
            <span className="pill pill-plum mb-4">為什麼選擇我們</span>
            <h2 className="font-serif text-3xl sm:text-[2.4rem] mt-3 mb-4">
              {t.features.sectionTitle}
            </h2>
            <p className="text-ink-soft max-w-2xl mx-auto leading-relaxed">
              {t.features.sectionSubtitle}
            </p>
          </div>
        </Reveal>

        <div className="grid md:grid-cols-3 gap-6">
          {t.features.cards.map((c, i) => (
            <Reveal key={c.title} delay={i * 90}>
              <div className="card-soft p-7 h-full">
                <div className="mb-4">
                  <span
                    className={`inline-flex items-center justify-center w-11 h-11 rounded-full text-lg ${
                      i === 0 ? "bg-rouge-soft text-rouge-deep" :
                      i === 1 ? "bg-plum-soft text-plum-deep" :
                      "bg-gold-soft text-gold"
                    }`}
                    aria-hidden="true"
                  >
                    {i === 0 ? "❤" : i === 1 ? "囍" : "✦"}
                  </span>
                </div>
                <h3 className="text-lg font-semibold mb-2 text-ink">{c.title}</h3>
                <p className="text-ink-soft leading-relaxed">{c.body}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      <div className="divider-soft max-w-3xl mx-auto" />

      {/* ============================ Tools grid ============================ */}
      <section className="relative py-20 sm:py-24">
        <div className="absolute inset-0 bg-paper-cool/70 pointer-events-none" />
        <div className="relative mx-auto max-w-6xl px-4 sm:px-6">
          <Reveal>
            <div className="text-center mb-14">
              <span className="pill pill-rouge mb-4">籌備工具</span>
              <h2 className="font-serif text-3xl sm:text-[2.4rem] mt-3 mb-4">
                {t.toolsGrid.title}
              </h2>
              <p className="text-ink-soft max-w-2xl mx-auto leading-relaxed">
                {t.toolsGrid.subtitle}
              </p>
            </div>
          </Reveal>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {t.toolsGrid.items.map((item, i) => (
              <Reveal key={item.key} delay={(i % 6) * 70}>
                <Link
                  href={item.href}
                  className="card-soft p-6 group hover:-translate-y-0.5 hover:shadow-[var(--shadow-lift)] transition-all h-full block"
                >
                  <div className="flex items-start justify-between mb-3">
                    <h3 className="font-semibold text-[17px] group-hover:text-rouge transition-colors">
                      {item.title}
                    </h3>
                    <span className="text-rouge opacity-0 group-hover:opacity-100 transition-opacity">
                      →
                    </span>
                  </div>
                  <p className="text-ink-soft text-[14px] leading-relaxed">
                    {item.body}
                  </p>
                </Link>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ============================ Diamond Primer ============================ */}
      <DiamondSection />

      {/* ============================ Style Quiz ============================ */}
      <JewelryStyleSection />

      {/* ============================ Dress Style Quiz ============================ */}
      <DressStyleSection />

      {/* ============================ Glossary + Trivia ============================ */}
      <GlossarySection />

      {/* ============================ Wedding Day Toolkit ============================ */}
      <WeddingDayToolkitSection />

      {/* ============================ Scenarios ============================ */}
      <ScenariosSection stories={stories} hasReal={hasRealTestimonials} />

      {/* ============================ Trust ============================ */}
      <section className="mx-auto max-w-6xl px-4 sm:px-6 py-20 sm:py-24">
        <Reveal>
          <div className="text-center mb-14">
            <span className="pill pill-gold mb-4">承諾</span>
            <h2 className="font-serif text-3xl sm:text-[2.4rem] mt-3">
              {t.trust.title}
            </h2>
          </div>
        </Reveal>
        <div className="grid md:grid-cols-2 gap-x-12 gap-y-10 max-w-4xl mx-auto">
          {t.trust.rows.map((r, i) => (
            <Reveal key={r.title} delay={(i % 2) * 80}>
              <div className="flex gap-4">
                <div className="flex-shrink-0">
                  <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-rouge-soft text-rouge-deep text-sm font-semibold">
                    {i + 1}
                  </span>
                </div>
                <div>
                  <h3 className="font-semibold text-[17px] mb-1.5">{r.title}</h3>
                  <p className="text-ink-soft leading-relaxed">{r.body}</p>
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* ============================ Final CTA ============================ */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-paper-grain" />
        <Reveal>
          <div className="relative mx-auto max-w-3xl px-4 sm:px-6 py-24 text-center">
            <div className="font-serif text-5xl mb-6 text-rouge">囍</div>
            <h2 className="font-serif text-3xl sm:text-[2.2rem] mb-5">
              準備好，為這場婚禮開一個專屬空間了嗎？
            </h2>
            <p className="text-ink-soft mb-10 max-w-xl mx-auto leading-relaxed">
              建立後會得到兩個專屬連結：一個能編輯、一個只能瀏覽。
              把編輯連結傳給另一半和爸媽，把瀏覽連結傳給賓客就可以了。
            </p>
            <Button href="/project/wizard" size="lg">
              {t.cta.start}
            </Button>
          </div>
        </Reveal>
      </section>
    </>
  );
}

function DashboardPreview() {
  return (
    <div className="relative">
      <div className="absolute -top-6 -right-6 w-32 h-32 rounded-full bg-rouge-tint blur-3xl opacity-70" />
      <div className="absolute -bottom-8 -left-4 w-40 h-40 rounded-full bg-plum-soft blur-3xl opacity-60" />

      <div className="relative rounded-2xl bg-gradient-to-br from-rouge-tint via-paper-deep/50 to-paper-cool p-4 shadow-[var(--shadow-lift)] border border-line">
        <div className="bg-white rounded-xl p-5 flex flex-col border border-line-soft text-ink">
          {/* Header */}
          <div className="flex items-start justify-between mb-3">
            <div className="min-w-0">
              <span className="text-[10px] uppercase tracking-[0.25em] text-ink-mute font-medium">
                Wedding Project
              </span>
              <div className="font-serif text-[24px] leading-none mt-1.5">
                明洋 <span className="text-rouge mx-0.5">&</span> 雅婷
              </div>
              <div className="text-[10.5px] text-ink-soft mt-1.5">
                訂婚 2027.03.21 ・ 結婚 2027.04.18
              </div>
            </div>
            <span className="pill pill-jade text-[10px] flex-shrink-0 mt-1">
              ● 即時
            </span>
          </div>

          {/* Countdown */}
          <div className="mb-3 -mx-1">
            <div className="rounded-lg bg-gradient-to-br from-rouge-tint/60 to-paper-cool/40 border border-rouge-soft/40 px-3 py-2.5">
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-[9.5px] uppercase tracking-[0.28em] text-rouge font-medium">
                  Countdown to Wedding
                </span>
                <span className="text-[9.5px] text-ink-soft">2027.04.18</span>
              </div>
              <div className="flex items-center justify-center">
                <Countdown target={DEMO_WEDDING_DATE} accent={DEMO_ACCENT} />
              </div>
            </div>
          </div>

          {/* RSVP breakdown */}
          <div className="mb-2.5">
            <div className="flex items-center justify-between text-[11px] mb-1">
              <span className="font-semibold">賓客 RSVP</span>
              <span className="text-ink-soft tabular-nums">
                184 / 220 已回覆
              </span>
            </div>
            <div className="h-1.5 rounded-full bg-paper-deep overflow-hidden flex">
              <div className="bg-jade" style={{ width: "70%" }} />
              <div className="bg-rouge" style={{ width: "8%" }} />
              <div className="bg-gold" style={{ width: "5%" }} />
            </div>
            <div className="grid grid-cols-4 gap-1 text-[9.5px] mt-1.5">
              <Legend dotClass="bg-jade" label="出席" value="154" />
              <Legend dotClass="bg-rouge" label="不克" value="18" />
              <Legend dotClass="bg-gold" label="待回" value="12" />
              <Legend
                dotClass="bg-paper-deep border border-line"
                label="未邀"
                value="36"
                muted
              />
            </div>
          </div>

          {/* Budget breakdown */}
          <div className="mb-3">
            <div className="flex items-center justify-between text-[11px] mb-1">
              <span className="font-semibold">預算進度</span>
              <span className="text-ink-soft tabular-nums">
                NT$ 628K / 925K
              </span>
            </div>
            <div className="h-1.5 rounded-full bg-paper-deep overflow-hidden">
              <div className="h-full bg-rouge" style={{ width: "68%" }} />
            </div>
            <div className="flex justify-between text-[10px] mt-1">
              <span className="text-ink-soft">
                已付 <span className="text-ink font-medium">68%</span>
              </span>
              <span className="text-jade">餘額 NT$ 297K</span>
            </div>
          </div>

          {/* 桌位 (SVG) + 紅包 */}
          <div className="grid grid-cols-[1.15fr,1fr] gap-2 mb-3">
            <div className="bg-rouge-tint/40 rounded-lg p-2 border border-rouge-soft/40">
              <div className="text-[9.5px] text-ink-soft mb-1 uppercase tracking-wider flex items-center justify-between">
                <span>桌位（18 桌）</span>
                <span className="text-[8.5px] text-ink-mute normal-case tracking-normal">
                  14 ／ 18
                </span>
              </div>
              <SeatingSVG filled={14} total={18} />
            </div>
            <div className="bg-plum-soft/30 rounded-lg p-2.5 border border-plum-soft">
              <div className="text-[9.5px] text-ink-soft mb-1 uppercase tracking-wider">
                紅包帳本
              </div>
              <div className="text-[17px] font-semibold tabular-nums leading-none">
                NT$ 142,800
              </div>
              <div className="flex justify-between text-[10px] mt-1.5">
                <span>
                  <span className="text-jade">▲</span> 收 26 筆
                </span>
                <span className="text-ink-soft">
                  <span className="text-rouge">▼</span> 出 7 筆
                </span>
              </div>
              <div className="text-[10px] text-ink-soft mt-1">
                平均{" "}
                <span className="font-medium text-ink tabular-nums">
                  NT$ 5,500
                </span>
              </div>
            </div>
          </div>

          {/* Activity feed + mini calendar */}
          <div className="grid grid-cols-[1fr,7.5rem] gap-3">
            <div className="flex flex-col min-w-0">
              <div className="text-[9.5px] text-ink-soft mb-1.5 uppercase tracking-[0.18em] flex items-center justify-between">
                <span>最近動態</span>
                <span className="text-rouge">4 個</span>
              </div>
              <ul className="space-y-1.5 text-[11px]">
                <ActivityRow
                  avatar="媽"
                  avatarTone="rouge"
                  who="媽媽"
                  what="確認了喜餅 NT$ 65,000"
                  time="5 分鐘"
                />
                <ActivityRow
                  avatar="婷"
                  avatarTone="plum"
                  who="雅婷"
                  what="新增 12 位女方賓客"
                  time="1 小時"
                />
                <ActivityRow
                  avatar="洋"
                  avatarTone="gold"
                  who="明洋"
                  what="收到 RSVP：王伯伯 +2 位"
                  time="3 小時"
                />
                <ActivityRow
                  avatar="爸"
                  avatarTone="jade"
                  who="爸爸"
                  what="登記紅包 NT$ 6,600 ・舅舅"
                  time="昨天"
                />
              </ul>
            </div>
            <MiniCalendar />
          </div>

          {/* Footer — next milestone */}
          <div className="mt-3 pt-3 border-t border-line-soft flex items-center justify-between text-[10.5px]">
            <span className="text-ink-soft">下個待辦</span>
            <span className="text-ink font-medium">
              2/15 試菜 ・ 還有 14 天
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

function Legend({
  dotClass,
  label,
  value,
  muted = false,
}: {
  dotClass: string;
  label: string;
  value: string;
  muted?: boolean;
}) {
  return (
    <span
      className={`flex items-center gap-1 truncate ${muted ? "text-ink-mute" : "text-ink-soft"}`}
    >
      <span
        className={`inline-block w-1.5 h-1.5 rounded-full flex-shrink-0 ${dotClass}`}
      />
      <span>
        {label}
        <span className="ml-1 font-medium text-ink tabular-nums">{value}</span>
      </span>
    </span>
  );
}

/* Circular SVG seating layout — main table at top + 3 arcs of round tables.
   Geometry tuned so circles never overlap: distance between centres ≥ 2.4r
   across every arc, and arcs are vertically separated by ≥ 2.6r. */
function SeatingSVG({ filled, total }: { filled: number; total: number }) {
  const roundTotal = total - 1; // main table counts as 1
  const rows: { count: number; radius: number; angleRange: number }[] = [
    { count: 4, radius: 24, angleRange: 90 },
    { count: 6, radius: 40, angleRange: 110 },
    { count: 7, radius: 56, angleRange: 130 },
  ];
  // Trim if total < 18
  let remaining = roundTotal;
  for (const r of rows) {
    if (remaining < r.count) r.count = Math.max(0, remaining);
    remaining -= r.count;
  }

  const positions: { x: number; y: number }[] = [];
  const cx = 60;
  const cy = 10;
  for (const { count, radius, angleRange } of rows) {
    const startDeg = 90 - angleRange / 2;
    const endDeg = 90 + angleRange / 2;
    for (let i = 0; i < count; i++) {
      const t = count === 1 ? 0.5 : i / (count - 1);
      const deg = startDeg + t * (endDeg - startDeg);
      const rad = (deg * Math.PI) / 180;
      const x = cx + radius * Math.cos(rad);
      const y = cy + radius * Math.sin(rad);
      positions.push({ x, y });
    }
  }

  // Main table is considered filled
  const filledRound = Math.max(0, Math.min(filled - 1, positions.length));

  return (
    <svg
      viewBox="0 0 120 75"
      className="w-full h-auto"
      aria-label={`座位圖：${total} 桌中 ${filled} 桌已排滿`}
    >
      {/* Dance floor / stage indicator */}
      <rect
        x="46"
        y="2"
        width="28"
        height="1.6"
        rx="0.8"
        fill={DEMO_ACCENT}
        opacity="0.18"
      />
      {/* Main table */}
      <rect
        x="50"
        y="6"
        width="20"
        height="6.5"
        rx="2"
        fill={DEMO_ACCENT}
      />
      <text
        x="60"
        y="10.7"
        textAnchor="middle"
        fontSize="3.4"
        fill="white"
        fontWeight="600"
      >
        主桌
      </text>

      {positions.map((p, i) => {
        const isFilled = i < filledRound;
        return (
          <circle
            key={i}
            cx={p.x}
            cy={p.y}
            r="2.8"
            fill={isFilled ? DEMO_ACCENT : "#ffffff"}
            stroke={DEMO_ACCENT}
            strokeWidth="0.55"
            opacity={isFilled ? 0.82 : 0.5}
          />
        );
      })}
    </svg>
  );
}

/* Mini calendar — hard-coded to April 2027 with day 18 highlighted as the
   wedding date in the marketing demo. */
function MiniCalendar() {
  // April 2027 starts on Thursday (column index 4, 0-indexed from Sunday).
  const offset = 4;
  const daysInMonth = 30;
  const weddingDay = 18;
  // Total grid cells: offset + daysInMonth, rounded up to multiples of 7
  const totalCells = Math.ceil((offset + daysInMonth) / 7) * 7;
  const cells: (number | null)[] = [];
  for (let i = 0; i < totalCells; i++) {
    const day = i - offset + 1;
    cells.push(day >= 1 && day <= daysInMonth ? day : null);
  }
  const weekLabels = ["日", "一", "二", "三", "四", "五", "六"];

  return (
    <div className="bg-paper-deep/40 rounded-lg p-2 border border-line-soft self-end">
      <div className="flex items-baseline justify-between mb-1.5">
        <span className="text-[9px] uppercase tracking-[0.22em] text-rouge font-semibold">
          April
        </span>
        <span className="text-[8.5px] text-ink-soft tabular-nums">2027</span>
      </div>
      <div className="grid grid-cols-7 gap-px text-center text-[7.5px] text-ink-mute mb-0.5">
        {weekLabels.map((w) => (
          <span key={w}>{w}</span>
        ))}
      </div>
      <div className="grid grid-cols-7 gap-px text-center text-[8.5px] text-ink leading-none">
        {cells.map((day, i) => {
          if (day === null) return <span key={i} className="h-3.5" />;
          if (day === weddingDay) {
            return (
              <span
                key={i}
                className="relative h-3.5 flex items-center justify-center"
              >
                <span className="absolute inset-0 m-auto w-3.5 h-3.5 rounded-full bg-rouge" />
                <span className="relative text-white font-semibold tabular-nums text-[8px]">
                  {day}
                </span>
              </span>
            );
          }
          return (
            <span
              key={i}
              className="h-3.5 flex items-center justify-center tabular-nums"
            >
              {day}
            </span>
          );
        })}
      </div>
      <div className="text-center text-[8px] text-rouge mt-1 tracking-[0.2em] uppercase">
        Wedding Day
      </div>
    </div>
  );
}

function ActivityRow({
  avatar,
  avatarTone,
  who,
  what,
  time,
}: {
  avatar: string;
  avatarTone: "rouge" | "plum" | "gold" | "jade";
  who: string;
  what: string;
  time: string;
}) {
  const toneCls = {
    rouge: "bg-rouge-soft text-rouge-deep",
    plum: "bg-plum-soft text-plum-deep",
    gold: "bg-gold-soft text-gold",
    jade: "bg-jade-soft text-jade",
  }[avatarTone];
  return (
    <li className="flex items-center gap-2">
      <span
        className={`flex-shrink-0 inline-flex items-center justify-center w-5 h-5 rounded-full text-[10px] font-medium ${toneCls}`}
        aria-hidden
      >
        {avatar}
      </span>
      <span className="flex-1 min-w-0 truncate">
        <span className="text-ink-soft">{who}</span>
        <span className="text-ink"> {what}</span>
      </span>
      <span className="text-ink-mute text-[10px] flex-shrink-0 tabular-nums">
        {time}
      </span>
    </li>
  );
}

/* ============================ New marketing sections ============================ */

import {
  TONE_GRADIENT as TONE_BG_SUB,
  TONE_TEXT as TONE_TEXT_SUB,
} from "@/lib/marketing-tones";

function DiamondSection() {
  return (
    <section className="mx-auto max-w-6xl px-4 sm:px-6 py-20 sm:py-24">
      <Reveal>
        <div className="text-center mb-12">
          <span className="pill pill-plum mb-4">💎 Diamond Primer</span>
          <h2 className="font-serif text-3xl sm:text-[2.4rem] mt-3 mb-4">
            走進珠寶店前的三分鐘
          </h2>
          <p className="text-ink-soft max-w-2xl mx-auto leading-relaxed">
            4C、形狀、鑲嵌、預算 — 新手也看得懂的鑽石入門。看完店員就騙不到你。
          </p>
        </div>
      </Reveal>

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {FOUR_C.map((c, i) => (
          <Reveal key={c.key} delay={i * 80}>
            <article
              className={`relative rounded-2xl border border-line ring-2 overflow-hidden p-5 bg-gradient-to-br ${TONE_BG_SUB[c.tone]} h-full ${
                c.tone === "rouge" ? "ring-rouge-soft/50" :
                c.tone === "plum"  ? "ring-plum-soft/50" :
                c.tone === "gold"  ? "ring-gold/25" : "ring-jade/25"
              }`}
            >
              <div className="text-[9.5px] uppercase tracking-[0.22em] text-ink-mute mb-2">
                ✦ {c.key.toUpperCase()}
              </div>
              <div className="text-4xl mb-2.5 leading-none" aria-hidden>
                {c.emoji}
              </div>
              <h3 className={`font-serif text-lg leading-tight ${TONE_TEXT_SUB[c.tone]}`}>
                {c.title}
              </h3>
              <p className="text-[12.5px] text-ink-soft mt-2 leading-relaxed">
                {c.tagline}
              </p>
            </article>
          </Reveal>
        ))}
      </div>

      <Reveal delay={120}>
        <div className="text-center">
          <Link
            href="/learn/diamond"
            className="inline-block px-6 py-3 rounded-full bg-rouge text-white font-medium text-[14px] hover:bg-rouge-deep transition-colors"
          >
            看完整鑽石入門 →
          </Link>
        </div>
      </Reveal>
    </section>
  );
}

function JewelryStyleSection() {
  const styles = Object.values(STYLE_ARCHETYPES);
  return (
    <section className="relative py-20 sm:py-24">
      <div className="absolute inset-0 bg-paper-cool/70 pointer-events-none" />
      <div className="relative mx-auto max-w-6xl px-4 sm:px-6">
        <Reveal>
          <div className="text-center mb-12">
            <span className="pill pill-rouge mb-4">✨ Style Quiz</span>
            <h2 className="font-serif text-3xl sm:text-[2.4rem] mt-3 mb-4">
              找到你的婚戒風格
            </h2>
            <p className="text-ink-soft max-w-2xl mx-auto leading-relaxed">
              6 題、90 秒。結果會告訴你哪些品牌跟你「對眼」。
            </p>
          </div>
        </Reveal>

        <div className="grid grid-cols-3 sm:grid-cols-6 gap-3 max-w-4xl mx-auto mb-10">
          {styles.map((a, i) => (
            <Reveal key={a.key} delay={i * 60}>
              <div className="text-center bg-paper border border-line-soft rounded-xl p-3 hover:border-rouge/40 transition-colors h-full">
                <div className={`text-3xl mb-1.5 ${TONE_TEXT_SUB[a.tone]}`}>
                  {a.emoji}
                </div>
                <div className="text-[11.5px] font-medium text-ink leading-tight">
                  {a.title.replace("派", "")}
                </div>
              </div>
            </Reveal>
          ))}
        </div>

        <Reveal delay={120}>
          <div className="text-center">
            <Link
              href="/jewelry-style"
              className="inline-block px-6 py-3 rounded-full bg-rouge text-white font-medium text-[14px] hover:bg-rouge-deep transition-colors"
            >
              開始測驗 →
            </Link>
            <p className="mt-3 text-[11.5px] text-ink-mute">
              不會跑掉，免登入，不收集個資
            </p>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

function GlossarySection() {
  // SSR-stable rotation for today's preview terms + trivia
  const dayOfYear = Math.floor(
    (Date.now() - new Date(new Date().getFullYear(), 0, 0).getTime()) /
      86_400_000,
  );
  const todaysTerms = getRandomTerms(3, dayOfYear);
  const trivia = DIAMOND_TRIVIA[dayOfYear % DIAMOND_TRIVIA.length];

  return (
    <section className="mx-auto max-w-6xl px-4 sm:px-6 py-20 sm:py-24">
      <Reveal>
        <div className="text-center mb-12">
          <span className="pill pill-gold mb-4">📚 Glossary</span>
          <h2 className="font-serif text-3xl sm:text-[2.4rem] mt-3 mb-4">
            行話太多？我們翻給你看
          </h2>
          <p className="text-ink-soft max-w-2xl mx-auto leading-relaxed">
            70+ 個婚戒、婚紗、禮俗、花藝術語，一句話說清楚。
          </p>
        </div>
      </Reveal>

      <div className="grid sm:grid-cols-3 gap-4 mb-8">
        {todaysTerms.map((entry, i) => (
          <Reveal key={entry.slug} delay={i * 90}>
            <article className="card-soft p-4 h-full">
              <div className="text-[10.5px] uppercase tracking-wider text-ink-mute mb-1.5">
                {categoryEmoji(entry.category)} {categoryLabel(entry.category)}
              </div>
              <h3 className="font-serif text-lg text-ink leading-tight">
                {entry.term}
              </h3>
              {entry.en && (
                <p className="text-[10.5px] text-ink-mute italic mt-0.5">
                  {entry.en}
                </p>
              )}
              <p className="text-[12.5px] text-ink-soft mt-2 leading-relaxed line-clamp-3">
                {entry.short}
              </p>
            </article>
          </Reveal>
        ))}
      </div>

      <Reveal delay={80}>
        <div className="card-soft p-6 bg-gradient-to-br from-rouge-tint/40 to-plum-soft/20 mb-8 max-w-3xl mx-auto">
          <div className="text-[10.5px] uppercase tracking-[0.22em] text-rouge font-medium mb-2">
            💡 你知道嗎？
          </div>
          <p className="font-serif text-lg text-ink leading-snug">{trivia}</p>
        </div>
      </Reveal>

      <Reveal delay={140}>
        <div className="text-center">
          <Link
            href="/learn/glossary"
            className="inline-block px-6 py-3 rounded-full bg-paper border-2 border-rouge text-rouge font-medium text-[14px] hover:bg-rouge hover:text-white transition-colors"
          >
            逛完整術語百科 →
          </Link>
        </div>
      </Reveal>
    </section>
  );
}

function DressStyleSection() {
  const styles = Object.values(DRESS_ARCHETYPES);
  return (
    <section className="mx-auto max-w-6xl px-4 sm:px-6 py-20 sm:py-24">
      <Reveal>
        <div className="text-center mb-12">
          <span className="pill pill-plum mb-4">👗 Bridal Style</span>
          <h2 className="font-serif text-3xl sm:text-[2.4rem] mt-3 mb-4">
            找到你的婚紗風格
          </h2>
          <p className="text-ink-soft max-w-2xl mx-auto leading-relaxed">
            公主夢幻、簡約現代、復古浪漫、東方韻味 — 6 題 90 秒，找到適合你的婚紗品牌。
          </p>
        </div>
      </Reveal>

      <div className="grid grid-cols-3 sm:grid-cols-6 gap-3 max-w-4xl mx-auto mb-10">
        {styles.map((a, i) => (
          <Reveal key={a.key} delay={i * 60}>
            <div className="text-center bg-paper border border-line-soft rounded-xl p-3 hover:border-rouge/40 transition-colors h-full">
              <div className={`text-3xl mb-1.5 ${TONE_TEXT_SUB[a.tone]}`}>
                {a.emoji}
              </div>
              <div className="text-[11.5px] font-medium text-ink leading-tight">
                {a.title.replace("派", "")}
              </div>
            </div>
          </Reveal>
        ))}
      </div>

      <Reveal delay={120}>
        <div className="text-center">
          <Link
            href="/dress-style"
            className="inline-block px-6 py-3 rounded-full bg-rouge text-white font-medium text-[14px] hover:bg-rouge-deep transition-colors"
          >
            開始測驗 →
          </Link>
          <p className="mt-3 text-[11.5px] text-ink-mute">
            22 個婚紗品牌資料庫，從台灣本土到國際高訂線
          </p>
        </div>
      </Reveal>
    </section>
  );
}

function WeddingDayToolkitSection() {
  return (
    <section className="mx-auto max-w-6xl px-4 sm:px-6 py-20 sm:py-24">
      <Reveal>
        <div className="text-center mb-12">
          <span className="pill pill-rouge mb-4">🎉 Wedding Day Toolkit</span>
          <h2 className="font-serif text-3xl sm:text-[2.4rem] mt-3 mb-4">
            婚禮當天，三件最有趣的事
          </h2>
          <p className="text-ink-soft max-w-2xl mx-auto leading-relaxed">
            不只是準備清單 — 我們也幫你把現場互動的細節想好。
          </p>
        </div>
      </Reveal>

      <div className="grid md:grid-cols-3 gap-5">
        <Reveal delay={0}>
          <Link
            href="/learn/wedding-day-games"
            className="card-soft p-6 hover:border-rouge/40 transition-all group bg-gradient-to-br from-rouge-tint/40 to-plum-soft/20 h-full block"
          >
            <div className="text-4xl mb-3" aria-hidden>🚪</div>
            <h3 className="font-serif text-xl text-ink mb-2 group-hover:text-rouge transition-colors">
              闖關婚禮包
            </h3>
            <p className="text-[13px] text-ink-soft leading-relaxed mb-4">
              17 個遊戲腳本：迎娶闖關、儀式加分、敬酒互動、捧花替代版。
              每個都有完整流程和道具清單。
            </p>
            <span className="text-[12px] text-rouge font-medium">看完整腳本 →</span>
          </Link>
        </Reveal>

        <Reveal delay={100}>
          <Link
            href="/learn/guest-bingo"
            className="card-soft p-6 hover:border-plum/40 transition-all group bg-gradient-to-br from-plum-soft/40 to-gold-soft/20 h-full block"
          >
            <div className="text-4xl mb-3" aria-hidden>🎯</div>
            <h3 className="font-serif text-xl text-ink mb-2 group-hover:text-plum-deep transition-colors">
              賓客 Bingo 卡
            </h3>
            <p className="text-[13px] text-ink-soft leading-relaxed mb-4">
              5x5 隨機 Bingo 卡 — 賓客在婚宴間完成任務、連線後找新人領小禮物。
              可印出、隨機重抽。
            </p>
            <span className="text-[12px] text-plum-deep font-medium">試抽一張 →</span>
          </Link>
        </Reveal>

        <Reveal delay={200}>
          <div className="card-soft p-6 bg-gradient-to-br from-gold-soft/40 to-rouge-tint/20 h-full">
            <div className="text-4xl mb-3" aria-hidden>📸</div>
            <h3 className="font-serif text-xl text-ink mb-2">即時照片牆</h3>
            <p className="text-[13px] text-ink-soft leading-relaxed mb-4">
              賓客掃 QR Code 上傳照片 → 會場大螢幕即時顯示。
              在你的後台「相簿」開啟賓客上傳後就能用。
            </p>
            <span className="text-[12px] text-ink-mute">
              開新專案 → 相簿 → 啟用賓客上傳
            </span>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

function ScenariosSection({
  stories,
  hasReal,
}: {
  stories: import("@/lib/scenarios").Scenario[];
  hasReal: boolean;
}) {
  return (
    <section className="relative py-20 sm:py-24">
      <div className="absolute inset-0 bg-paper-cool/70 pointer-events-none" />
      <div className="relative mx-auto max-w-6xl px-4 sm:px-6">
        <Reveal>
          <div className="text-center mb-12">
            <span className="pill pill-jade mb-4">
              {hasReal ? "✦ 真實使用者故事" : "✦ 情境範例"}
            </span>
            <h2 className="font-serif text-3xl sm:text-[2.4rem] mt-3 mb-4">
              {hasReal ? "別人的婚禮真的這樣安排" : "別人的婚禮這樣安排"}
            </h2>
            <p className="text-ink-soft max-w-2xl mx-auto leading-relaxed">
              {hasReal
                ? "下面是用過 WeddingDoor 的新人的真實故事。"
                : "4 對新人各有不同的需求與顧慮。這些故事呈現的是「如果你跟他們情況相似，可能會怎麼用」。"}
            </p>
          </div>
        </Reveal>

        <div className="grid sm:grid-cols-2 gap-5">
          {stories.map((s, i) => (
            <Reveal key={s.couple} delay={(i % 2) * 110}>
              <article
                className={`relative rounded-2xl border border-line ring-2 overflow-hidden p-5 bg-gradient-to-br ${TONE_BG_SUB[s.tone]} h-full ${
                  s.tone === "rouge" ? "ring-rouge-soft/40" :
                  s.tone === "plum"  ? "ring-plum-soft/40" :
                  s.tone === "gold"  ? "ring-gold/25" : "ring-jade/25"
                }`}
              >
                <div className="flex items-start gap-3 mb-3">
                  <div className={`text-3xl ${TONE_TEXT_SUB[s.tone]}`}>{s.emoji}</div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-serif text-lg text-ink leading-tight">{s.couple}</h3>
                    <p className="text-[11.5px] text-ink-soft mt-0.5">
                      {s.region}{s.region && s.weddingMonth ? " · " : ""}{s.weddingMonth}
                    </p>
                  </div>
                </div>
                <p className="text-[13.5px] text-ink leading-[1.85] italic mb-3 font-serif">
                  「{s.story}」
                </p>
                <div className="space-y-1.5 pt-3 border-t border-line/50">
                  <div className="text-[10.5px] text-ink-mute uppercase tracking-wider">使用功能</div>
                  <div className="text-[12px] text-ink">{s.featureHighlight}</div>
                </div>
                {s.takeaway && (
                  <div className="mt-2 text-[11.5px] text-ink-soft italic leading-relaxed">
                    💡 {s.takeaway}
                  </div>
                )}
              </article>
            </Reveal>
          ))}
        </div>

        {hasReal ? (
          <p className="text-center text-[11.5px] text-ink-mute mt-6">
            想分享你的故事？<Link href="/share-story" className="text-rouge hover:underline ml-1">投稿 →</Link>
          </p>
        ) : (
          <p className="text-[10.5px] text-ink-mute text-center mt-6 italic">
            ※ 上述為情境範例，非真實使用者見證。新人姓名、地區、月份皆為虛構。
            <Link href="/share-story" className="text-rouge hover:underline ml-2 not-italic">
              你也用過 WeddingDoor？投稿故事 →
            </Link>
          </p>
        )}
      </div>
    </section>
  );
}
