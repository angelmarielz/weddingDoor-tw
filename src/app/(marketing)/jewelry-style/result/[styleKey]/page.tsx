import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import {
  STYLE_ARCHETYPES,
  brandsForStyle,
  presenceLabel,
  tierLabel,
  type StyleKey,
} from "@/lib/jewelry-styles";
import { cn } from "@/lib/utils";

interface PageProps {
  params: Promise<{ styleKey: string }>;
}

export const dynamicParams = false;

export function generateStaticParams() {
  return (Object.keys(STYLE_ARCHETYPES) as StyleKey[]).map((styleKey) => ({
    styleKey,
  }));
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { styleKey } = await params;
  const a = STYLE_ARCHETYPES[styleKey as StyleKey];
  if (!a) return { title: "婚戒風格" };
  return {
    title: `${a.emoji} ${a.title} · 婚戒風格`,
    description: a.blurb,
    openGraph: {
      title: `${a.emoji} ${a.title}`,
      description: a.blurb,
    },
  };
}

const TONE = {
  rouge: {
    bg: "from-rouge-tint/70 via-paper to-plum-soft/30",
    band: "from-rouge via-rouge-deep to-plum",
    text: "text-rouge-deep",
    ring: "ring-rouge-soft/70",
    halo: "from-rouge-tint to-rouge-soft",
    accent: "bg-rouge text-white",
  },
  plum: {
    bg: "from-plum-soft/60 via-paper to-rouge-tint/40",
    band: "from-plum via-plum-deep to-rouge",
    text: "text-plum-deep",
    ring: "ring-plum-soft/70",
    halo: "from-plum-soft to-rouge-tint",
    accent: "bg-plum text-white",
  },
  gold: {
    bg: "from-gold-soft/60 via-paper to-rouge-tint/30",
    band: "from-gold via-rouge to-plum",
    text: "text-gold",
    ring: "ring-gold/40",
    halo: "from-gold-soft to-paper-deep",
    accent: "bg-gold text-white",
  },
  jade: {
    bg: "from-jade-soft/60 via-paper to-plum-soft/30",
    band: "from-jade via-gold to-rouge",
    text: "text-jade",
    ring: "ring-jade/40",
    halo: "from-jade-soft to-paper-deep",
    accent: "bg-jade text-white",
  },
};

export default async function StyleResultPage({ params }: PageProps) {
  const { styleKey } = await params;
  const a = STYLE_ARCHETYPES[styleKey as StyleKey];
  if (!a) notFound();
  const t = TONE[a.tone];
  const brands = brandsForStyle(a.key);

  return (
    <main className="max-w-3xl mx-auto px-5 py-12 sm:py-16">
      <header className="text-center mb-8">
        <p className="text-[10.5px] uppercase tracking-[0.22em] text-ink-mute mb-3">
          ✦ Your Style
        </p>
        <h1 className="font-serif text-[1.8rem] text-ink-soft">
          你們的婚戒風格是…
        </h1>
      </header>

      {/* ─── Style card (re-uses personality card aesthetic) ─── */}
      <article
        className={cn(
          "relative rounded-[28px] border border-line/80 ring-[6px] overflow-hidden",
          "shadow-[0_24px_48px_-24px_rgba(42,35,41,0.18)]",
          t.ring,
        )}
      >
        <div className={cn("absolute top-0 inset-x-0 h-[3px] bg-gradient-to-r", t.band)} />
        <div className={cn("absolute bottom-0 inset-x-0 h-[3px] bg-gradient-to-r", t.band)} />
        <div className={cn("absolute inset-0 bg-gradient-to-br opacity-90 pointer-events-none", t.bg)} />

        <div className="relative px-6 sm:px-10 pt-9 pb-7 sm:pt-12 sm:pb-9">
          <div className="text-center mb-5">
            <div className="relative inline-flex items-center justify-center mb-4">
              <div
                className={cn(
                  "absolute inset-0 -m-2 rounded-full blur-xl opacity-60 bg-gradient-to-br",
                  t.halo,
                )}
                aria-hidden
              />
              <div
                className={cn(
                  "relative w-24 h-24 rounded-full bg-white/80 backdrop-blur",
                  "ring-1 ring-line border border-white/80 shadow-[var(--shadow-soft)]",
                  "flex items-center justify-center text-[3.5rem] leading-none",
                  t.text,
                )}
              >
                <span aria-hidden>{a.emoji}</span>
              </div>
            </div>
            <h2 className="font-serif text-[2.2rem] leading-[1.1] text-ink tracking-tight">
              {a.title}
            </h2>
            <p className="text-[14px] text-ink-soft mt-3 leading-[1.7] max-w-md mx-auto">
              {a.blurb}
            </p>
          </div>

          {/* Keywords */}
          <div className="flex flex-wrap justify-center gap-1.5 mb-5">
            {a.keywords.map((k) => (
              <span
                key={k}
                className={cn(
                  "text-[11px] px-2.5 py-1 rounded-full",
                  t.accent,
                )}
              >
                {k}
              </span>
            ))}
          </div>

          {/* Budget */}
          <div className="text-center bg-white/55 backdrop-blur rounded-xl border border-line-soft py-3 px-4">
            <div className="text-[10px] uppercase tracking-[0.22em] text-ink-mute mb-1">
              入門預算範圍
            </div>
            <div className={cn("font-serif text-lg tabular-nums", t.text)}>
              NT$ {(a.entryBudgetTwd[0] / 10000).toFixed(0)}–
              {(a.entryBudgetTwd[1] / 10000).toFixed(0)} 萬
            </div>
          </div>
        </div>
      </article>

      {/* ─── Brand recommendations ─── */}
      <section className="mt-10">
        <h2 className="font-serif text-2xl text-ink mb-2">
          適合你的品牌（{brands.length} 家）
        </h2>
        <p className="text-[13px] text-ink-soft mb-5">
          依預算等級由低到高排序。Tier 反映品牌的入門價位。
        </p>

        <div className="space-y-3">
          {brands.map((b) => (
            <article
              key={b.name}
              className="card-soft p-4 hover:border-rouge/30 transition-colors"
            >
              <div className="flex items-baseline justify-between flex-wrap gap-2 mb-1.5">
                <h3 className="font-serif text-xl text-ink">{b.name}</h3>
                <div className="flex items-center gap-2 flex-wrap">
                  <span className={cn("text-[12px] font-medium", t.text)}>
                    {tierLabel(b.tier)}
                  </span>
                  <span className="text-[10.5px] text-ink-soft">
                    {presenceLabel(b.twPresence)}
                  </span>
                </div>
              </div>
              <p className="text-[12.5px] text-ink-mute mb-2">
                {b.origin} · 自 {b.since}
              </p>
              <p className="text-[13.5px] text-ink leading-relaxed mb-2">
                {b.blurb}
              </p>
              <div className="text-[11.5px] text-ink-soft italic">
                ✦ 招牌：{b.signature}
              </div>
            </article>
          ))}
        </div>

        <p className="text-[11px] text-ink-mute italic mt-4 text-center">
          ※ 推薦依品牌定位與風格契合度排序，非業配，不代表購買建議。
        </p>
      </section>

      {/* ─── CTAs ─── */}
      <div className="mt-12 grid sm:grid-cols-2 gap-3">
        <Link
          href="/jewelry-style"
          className="text-center px-5 py-3 rounded-full bg-paper border border-line text-ink-soft hover:border-rouge hover:text-rouge transition-colors text-[13px]"
        >
          🔄 重新測一次
        </Link>
        <Link
          href="/project/wizard"
          className="text-center px-5 py-3 rounded-full bg-rouge text-white hover:bg-rouge-deep transition-colors text-[13.5px] font-medium"
        >
          ✦ 建立婚禮空間 →
        </Link>
      </div>

      <div className="mt-10 pt-8 border-t border-line-soft text-center">
        <p className="text-[12px] text-ink-soft mb-3">同場推薦</p>
        <div className="flex flex-wrap justify-center gap-3 text-[12.5px]">
          <Link href="/learn/diamond" className="text-rouge hover:underline">
            💎 鑽石入門
          </Link>
          <span className="text-ink-mute">·</span>
          <Link href="/learn/glossary" className="text-rouge hover:underline">
            📚 術語小百科
          </Link>
          <span className="text-ink-mute">·</span>
          <Link
            href="/reference/red-envelope"
            className="text-rouge hover:underline"
          >
            🧧 紅包行情
          </Link>
        </div>
      </div>
    </main>
  );
}
