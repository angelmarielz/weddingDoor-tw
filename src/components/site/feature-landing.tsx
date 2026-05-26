import Link from "next/link";
import { Button } from "@/components/ui/button";
import type { ReactNode } from "react";

interface FeatureLandingProps {
  eyebrow: string;
  title: string;
  intro: string;
  sections: { heading: string; body: ReactNode }[];
  ctaHref?: string;
  ctaLabel?: string;
}

/**
 * Shared shell for per-feature marketing landing pages.
 * Copy is per-page, original zh-TW prose.
 */
export function FeatureLanding({
  eyebrow,
  title,
  intro,
  sections,
  ctaHref = "/project/create",
  ctaLabel = "建立婚禮空間，使用此工具",
}: FeatureLandingProps) {
  return (
    <article className="mx-auto max-w-3xl px-4 sm:px-6 py-16">
      <p className="text-rouge text-sm tracking-widest mb-3">{eyebrow}</p>
      <h1 className="font-serif text-3xl sm:text-4xl mb-6">{title}</h1>
      <p className="text-lg text-ink-soft leading-relaxed mb-10">{intro}</p>

      <div className="mb-10">
        <Button href={ctaHref} size="lg">
          {ctaLabel}
        </Button>
        <span className="ml-3 text-xs text-ink-soft">免註冊，30 秒完成</span>
      </div>

      <div className="space-y-10">
        {sections.map((s) => (
          <section key={s.heading}>
            <h2 className="font-serif text-2xl mb-3">{s.heading}</h2>
            <div className="text-ink-soft leading-relaxed space-y-3">
              {s.body}
            </div>
          </section>
        ))}
      </div>

      <div className="mt-16 p-6 rounded-lg bg-paper-deep/50 border border-line text-center">
        <p className="text-ink-soft mb-4">
          每一項工具都可以單獨使用、也能彼此串連。建議一次建好空間，慢慢填。
        </p>
        <Button href={ctaHref} size="md">
          {ctaLabel}
        </Button>
        <p className="mt-4 text-xs text-ink-soft">
          <Link href="/tools" className="hover:text-rouge">← 看所有工具</Link>
        </p>
      </div>
    </article>
  );
}
