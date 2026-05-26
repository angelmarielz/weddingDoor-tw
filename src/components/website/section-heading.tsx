interface SectionHeadingProps {
  eyebrow: string;
  title: string;
  intro?: string;
  accent: string;
  /** When true, render as light-on-dark variants. */
  centered?: boolean;
}

/**
 * Consistent section header pattern used across the public wedding site:
 *   ─── EYEBROW ───
 *   Section Title (serif)
 *   ╱ optional intro paragraph ╲
 *   • • • (decorative dots)
 */
export function SectionHeading({
  eyebrow,
  title,
  intro,
  accent,
  centered = true,
}: SectionHeadingProps) {
  return (
    <div className={centered ? "text-center" : ""}>
      <p className="wd-ornament mb-5" style={{ color: accent }}>
        {eyebrow}
      </p>
      <h2 className="font-serif text-[2.1rem] sm:text-[2.6rem] md:text-[2.9rem] leading-[1.15] tracking-tight text-ink">
        {title}
      </h2>
      {intro && (
        <p
          className={`mt-5 max-w-xl ${centered ? "mx-auto" : ""} text-ink-soft leading-[1.85] whitespace-pre-line text-[15px] sm:text-base`}
        >
          {intro}
        </p>
      )}
      <Decoration accent={accent} />
    </div>
  );
}

function Decoration({ accent }: { accent: string }) {
  return (
    <div className="flex items-center justify-center gap-2 mt-7" aria-hidden>
      <span
        className="inline-block w-1.5 h-1.5 rounded-full opacity-40"
        style={{ background: accent }}
      />
      <span
        className="inline-block w-2.5 h-2.5 rotate-45"
        style={{ background: accent, opacity: 0.65 }}
      />
      <span
        className="inline-block w-1.5 h-1.5 rounded-full opacity-40"
        style={{ background: accent }}
      />
    </div>
  );
}

export function SectionDivider({ accent }: { accent: string }) {
  return (
    <div
      className="wd-section-divider mx-auto max-w-xl"
      style={{ color: accent }}
      aria-hidden
    >
      <span />
      <span className="diamond" />
      <span />
    </div>
  );
}
