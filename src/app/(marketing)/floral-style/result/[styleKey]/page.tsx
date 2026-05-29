import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import {
  FLORAL_ARCHETYPES,
  floristsForStyle,
  type FloralStyleKey,
} from "@/lib/floral-styles";
import { cn } from "@/lib/utils";
import { PhotoHero } from "@/components/photo-hero";

interface PageProps {
  params: Promise<{ styleKey: string }>;
}

export const dynamicParams = false;

export function generateStaticParams() {
  return (Object.keys(FLORAL_ARCHETYPES) as FloralStyleKey[]).map(
    (styleKey) => ({ styleKey }),
  );
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { styleKey } = await params;
  const a = FLORAL_ARCHETYPES[styleKey as FloralStyleKey];
  if (!a) return { title: "花藝風格" };
  return {
    title: `${a.emoji} ${a.title} · 婚禮花藝風格`,
    description: a.blurb,
    openGraph: { title: `${a.emoji} ${a.title}`, description: a.blurb },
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

const TIER_LABEL = ["", "$", "$$", "$$$", "$$$$", "$$$$$"] as const;

export default async function FloralResultPage({ params }: PageProps) {
  const { styleKey } = await params;
  const a = FLORAL_ARCHETYPES[styleKey as FloralStyleKey];
  if (!a) notFound();
  const t = TONE[a.tone];
  const florists = floristsForStyle(a.key);

  return (
    <main className="max-w-3xl mx-auto px-5 py-12 sm:py-16">
      <header className="text-center mb-8">
        <p className="text-[10.5px] uppercase tracking-[0.22em] text-ink-mute mb-3">
          ✦ Your Floral Style
        </p>
        <h1 className="font-serif text-[1.8rem] text-ink-soft">
          你的婚禮花藝風格是…
        </h1>
      </header>

      {/* Real photo (Unsplash) if available */}
      {a.photo && (
        <PhotoHero
          credit={a.photo}
          alt={`${a.title}婚禮花藝參考`}
          aspectRatio="3 / 2"
          className="mb-8"
        />
      )}
      {/* Style card */}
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

          <div className="flex flex-wrap justify-center gap-1.5 mb-5">
            {a.keywords.map((k) => (
              <span
                key={k}
                className={cn("text-[11px] px-2.5 py-1 rounded-full", t.accent)}
              >
                {k}
              </span>
            ))}
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="bg-white/55 backdrop-blur rounded-xl border border-line-soft py-3 px-4 text-center">
              <div className="text-[10px] uppercase tracking-[0.22em] text-ink-mute mb-1">
                捧花預算
              </div>
              <div className={cn("font-serif text-base tabular-nums", t.text)}>
                NT$ {a.bouquetBudgetTwd[0].toLocaleString("en-US")}–
                {a.bouquetBudgetTwd[1].toLocaleString("en-US")}
              </div>
            </div>
            <div className="bg-white/55 backdrop-blur rounded-xl border border-line-soft py-3 px-4 text-center">
              <div className="text-[10px] uppercase tracking-[0.22em] text-ink-mute mb-1">
                建議色調
              </div>
              <div className="text-[12.5px] text-ink mt-1.5">{a.paletteHint}</div>
            </div>
          </div>
        </div>
      </article>

      {/* Florists */}
      <section className="mt-10">
        <h2 className="font-serif text-2xl text-ink mb-2">
          適合你的花藝工作室（{florists.length} 家）
        </h2>
        <p className="text-[13px] text-ink-soft mb-5">
          依預算等級由低到高排序。下方為公開資訊整理，不代表購買建議。
        </p>

        <div className="space-y-3">
          {florists.map((f) => (
            <article
              key={f.slug}
              className="card-soft p-4 hover:border-rouge/30 transition-colors"
            >
              <div className="flex items-baseline justify-between flex-wrap gap-2 mb-1.5">
                <h3 className="font-serif text-xl text-ink">{f.name}</h3>
                <div className="flex items-center gap-2 flex-wrap">
                  <span className={cn("text-[12px] font-medium", t.text)}>
                    {TIER_LABEL[f.tier]}
                  </span>
                  <span className="text-[10.5px] text-ink-soft">📍 {f.area}</span>
                </div>
              </div>
              <p className="text-[12.5px] text-ink-mute mb-2">{f.origin}</p>
              <p className="text-[13.5px] text-ink leading-relaxed mb-2">
                {f.blurb}
              </p>
              <div className="text-[11.5px] text-ink-soft italic">
                ✦ 招牌：{f.signature}
              </div>
            </article>
          ))}
        </div>
      </section>

      <div className="mt-12 grid sm:grid-cols-2 gap-3">
        <Link
          href="/floral-style"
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
          <Link href="/jewelry-style" className="text-rouge hover:underline">
            ✨ 婚戒風格測驗
          </Link>
          <span className="text-ink-mute">·</span>
          <Link href="/dress-style" className="text-rouge hover:underline">
            👗 婚紗風格測驗
          </Link>
          <span className="text-ink-mute">·</span>
          <Link href="/learn/glossary" className="text-rouge hover:underline">
            📚 術語小百科
          </Link>
        </div>
      </div>
    </main>
  );
}
