import { Button } from "@/components/ui/button";
import { BackLink } from "@/components/ui/back-link";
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
    <article>
      {/* Centered hero */}
      <section className="relative overflow-hidden bg-hero-tint">
        <div className="absolute inset-0 bg-paper-grain opacity-70 pointer-events-none" />
        <div className="relative mx-auto max-w-3xl px-4 sm:px-6 py-16 sm:py-20 text-center flex flex-col items-center">
          <span className="pill pill-rouge mb-5">✦ {eyebrow}</span>
          <h1 className="font-serif text-[2rem] sm:text-[2.6rem] leading-[1.15] tracking-tight text-ink mb-5">
            {title}
          </h1>
          <p className="text-[17px] text-ink-soft leading-relaxed mb-8 max-w-2xl">
            {intro}
          </p>
          <div className="flex flex-wrap gap-3 items-center justify-center">
            <Button href={ctaHref} size="lg">
              {ctaLabel}
            </Button>
          </div>
          <p className="mt-4 text-xs text-ink-mute">免註冊，30 秒完成</p>
        </div>
      </section>

      {/* Body sections — content kept left-aligned for readability */}
      <div className="mx-auto max-w-3xl px-4 sm:px-6 py-16">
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
            <BackLink href="/tools">看所有工具</BackLink>
          </p>
        </div>
      </div>
    </article>
  );
}
