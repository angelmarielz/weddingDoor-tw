import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import {
  getAllBrandRecords,
  getBrandBySlug,
  presenceLabel,
  tierLabel,
} from "@/lib/brand-detail";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export const dynamicParams = false;
export const revalidate = false; // fully static — content rarely changes

export function generateStaticParams() {
  return getAllBrandRecords().map((b) => ({ slug: b.slug }));
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const b = getBrandBySlug(slug);
  if (!b) return { title: "品牌資料" };
  return {
    title: `${b.name} · 品牌介紹`,
    description: b.blurb,
    openGraph: { title: b.name, description: b.blurb },
  };
}

export default async function BrandDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const b = getBrandBySlug(slug);
  if (!b) notFound();

  return (
    <main className="max-w-3xl mx-auto px-5 py-12 sm:py-16">
      {/* Breadcrumb */}
      <nav className="text-[11.5px] text-ink-soft mb-6">
        <Link href={b.category === "jewelry" ? "/jewelry-style" : "/dress-style"} className="hover:text-rouge">
          {b.category === "jewelry" ? "💎 婚戒品牌" : "👗 婚紗品牌"}
        </Link>
        <span className="mx-2">·</span>
        <span>{b.name}</span>
      </nav>

      {/* Header */}
      <header className="mb-8">
        <div className="flex items-baseline justify-between flex-wrap gap-3 mb-2">
          <h1 className="font-serif text-[2.4rem] sm:text-[3rem] leading-tight tracking-tight text-ink">
            {b.name}
          </h1>
          <div className="flex items-center gap-3 text-[12.5px] text-ink-soft">
            <span className="font-medium text-rouge-deep tabular-nums">{tierLabel(b.tier)}</span>
            <span>·</span>
            <span>{presenceLabel(b.twPresence)}</span>
          </div>
        </div>
        <p className="text-ink-soft text-[13.5px]">
          {b.origin} · 自 {b.since} 年 ・ 共 {new Date().getFullYear() - b.since} 年歷史
        </p>
      </header>

      {/* Lead blurb */}
      <p className="text-[15.5px] text-ink leading-[1.85] mb-8 font-serif italic border-l-2 border-rouge pl-4">
        {b.blurb}
      </p>

      {/* Legacy / History */}
      {b.legacy && (
        <section className="mb-8">
          <h2 className="font-serif text-xl text-ink mb-3 flex items-center gap-2">
            <span className="text-[10.5px] uppercase tracking-[0.22em] text-rouge font-medium">
              Legacy
            </span>
          </h2>
          <p className="text-[14px] text-ink-soft leading-[1.9]">{b.legacy}</p>
        </section>
      )}

      {/* Why choose */}
      {b.whyChoose && b.whyChoose.length > 0 && (
        <section className="mb-8">
          <h2 className="font-serif text-xl text-ink mb-3 flex items-center gap-2">
            <span className="text-[10.5px] uppercase tracking-[0.22em] text-rouge font-medium">
              Why Consider
            </span>
          </h2>
          <ul className="space-y-2">
            {b.whyChoose.map((point, i) => (
              <li
                key={i}
                className="flex items-start gap-3 text-[14px] text-ink leading-relaxed"
              >
                <span className="flex-shrink-0 w-5 h-5 rounded-full bg-rouge-tint border border-rouge/30 flex items-center justify-center text-[11px] font-serif tabular-nums text-rouge-deep mt-0.5">
                  {i + 1}
                </span>
                <span>{point}</span>
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* Signature */}
      <section className="mb-8 card-soft p-5">
        <div className="text-[10.5px] uppercase tracking-[0.22em] text-ink-mute mb-2">
          ✦ Signature
        </div>
        <p className="font-serif text-lg text-ink leading-snug">{b.signature}</p>
      </section>

      {/* Notable */}
      {b.notable && (
        <section className="mb-8 card-soft p-5 bg-gradient-to-br from-gold-soft/30 to-rouge-tint/20">
          <div className="text-[10.5px] uppercase tracking-[0.22em] text-gold font-medium mb-2">
            ✦ Notable
          </div>
          <p className="text-[13.5px] text-ink leading-relaxed italic">{b.notable}</p>
        </section>
      )}

      {/* Universal「shopping checklist」— not brand-specific. Renders for every page. */}
      <section className="mb-10 rounded-2xl border border-line-soft bg-paper-deep/30 p-5">
        <h3 className="font-medium text-sm mb-3 text-ink">走進店裡之前先問自己</h3>
        <ul className="space-y-2 text-[12.5px] text-ink-soft leading-relaxed">
          <li>□ 我的預算上限是多少？（含稅 + 改尺寸 + 維修保險）</li>
          <li>□ 我比較看重材質、品牌名、設計、保值哪一項？</li>
          <li>□ 有沒有售後服務？多久免費清洗、改尺寸幾次？</li>
          <li>□ 是否有 buy-back / trade-in 政策？</li>
          <li>□ 結婚對象 / 父母對品牌名有要求嗎？</li>
        </ul>
        <p className="text-[10.5px] text-ink-mute italic mt-3">
          ※ 本頁內容為公開資料整理，不構成購買建議。
        </p>
      </section>

      {/* CTAs */}
      <div className="grid sm:grid-cols-2 gap-3">
        {b.category === "jewelry" ? (
          <Link
            href="/jewelry-style"
            className="text-center px-5 py-3 rounded-full bg-rouge text-white font-medium text-[13.5px] hover:bg-rouge-deep transition-colors"
          >
            ✨ 測你的婚戒風格
          </Link>
        ) : (
          <Link
            href="/dress-style"
            className="text-center px-5 py-3 rounded-full bg-rouge text-white font-medium text-[13.5px] hover:bg-rouge-deep transition-colors"
          >
            👗 測你的婚紗風格
          </Link>
        )}
        <Link
          href="/learn/glossary"
          className="text-center px-5 py-3 rounded-full bg-paper border border-line text-ink-soft hover:border-rouge hover:text-rouge transition-colors text-[13.5px]"
        >
          📚 看相關術語
        </Link>
      </div>
    </main>
  );
}
