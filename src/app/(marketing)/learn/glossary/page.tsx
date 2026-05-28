import type { Metadata } from "next";
import Link from "next/link";
import {
  GLOSSARY,
  GLOSSARY_CATEGORIES,
  getRandomTerms,
} from "@/lib/glossary";
import { GlossarySearch } from "./glossary-search";

export const metadata: Metadata = {
  title: "📚 婚禮 / 珠寶術語小百科 — 行話太多？我們翻給你看",
  description:
    "婚戒、婚紗、婚宴、禮俗、鑽石、花藝 — 70+ 個新人最常遇到的術語，一句話定義 + 詳細說明 + 避雷提醒。",
};

export const revalidate = 86400;

export default function GlossaryPage() {
  // Server-side stable「今日術語」rotation — uses day-of-year as a seed so
  // SSR + CSR agree and the value updates daily without invalidating cache.
  const dayOfYear = Math.floor(
    (Date.now() - new Date(new Date().getFullYear(), 0, 0).getTime()) /
      86_400_000,
  );
  const today = getRandomTerms(3, dayOfYear);

  return (
    <main className="max-w-5xl mx-auto px-5 py-12 sm:py-16">
      <header className="text-center mb-10">
        <p className="text-rouge text-[10.5px] uppercase tracking-[0.22em] mb-3">
          ✦ Wedding Glossary
        </p>
        <h1 className="font-serif text-[2.4rem] sm:text-[3rem] leading-[1.1] tracking-tight text-ink mb-4">
          行話太多？
          <br />
          我們翻給你看
        </h1>
        <p className="text-ink-soft text-[14.5px] leading-[1.85] max-w-xl mx-auto">
          {GLOSSARY.length} 個術語，分 {GLOSSARY_CATEGORIES.length} 大類。
          看到不懂的，搜一下就好。
        </p>
      </header>

      {/* Today's picks */}
      <section className="mb-10">
        <div className="text-[10.5px] uppercase tracking-[0.22em] text-rouge font-medium mb-3">
          ✦ 今日術語
        </div>
        <div className="grid sm:grid-cols-3 gap-3">
          {today.map((t) => {
            const meta = GLOSSARY_CATEGORIES.find((c) => c.key === t.category);
            return (
              <article
                key={t.slug}
                className="card-soft p-4 bg-gradient-to-br from-rouge-tint/30 to-plum-soft/15"
              >
                <div className="text-[10.5px] uppercase tracking-wider text-ink-mute mb-1.5">
                  {meta?.emoji} {meta?.label}
                </div>
                <h3 className="font-serif text-lg text-ink leading-tight">
                  {t.term}
                </h3>
                {t.en && (
                  <p className="text-[10.5px] text-ink-mute italic mt-0.5">
                    {t.en}
                  </p>
                )}
                <p className="text-[12.5px] text-ink-soft mt-2 leading-relaxed line-clamp-2">
                  {t.short}
                </p>
                <a
                  href={`#${t.slug}`}
                  className="text-[11.5px] text-rouge hover:underline inline-block mt-2"
                >
                  完整說明 →
                </a>
              </article>
            );
          })}
        </div>
      </section>

      {/* Searchable list (client island handles filtering) */}
      <GlossarySearch entries={GLOSSARY} categories={GLOSSARY_CATEGORIES} />

      {/* CTA */}
      <div className="mt-14 text-center pt-10 border-t border-line-soft">
        <p className="text-[13px] text-ink-soft mb-3">
          看完還是不知道哪個品牌適合你？
        </p>
        <Link
          href="/jewelry-style"
          className="inline-block px-6 py-3 rounded-full bg-rouge text-white font-medium text-[14px] hover:bg-rouge-deep transition-colors"
        >
          ✨ 6 題找到你的婚戒風格
        </Link>
      </div>
    </main>
  );
}
