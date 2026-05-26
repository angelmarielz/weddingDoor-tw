"use client";

import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

interface SectionLink {
  key: string;
  label: string;
}

export function PublicNav({
  coupleLabel,
  accent,
  sections,
}: {
  coupleLabel: string;
  accent: string;
  sections: SectionLink[];
}) {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 60);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <nav
      className={cn(
        "fixed top-0 inset-x-0 z-50 transition-all duration-300",
        scrolled
          ? "bg-paper/95 backdrop-blur border-b border-line-soft py-2"
          : "bg-transparent py-4",
      )}
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 flex items-center justify-between gap-4">
        <a
          href="#home"
          className={cn(
            "font-serif tracking-wide transition-all",
            scrolled ? "text-base" : "text-lg",
          )}
          style={{ color: accent }}
        >
          {coupleLabel}
        </a>

        {/* Desktop links */}
        <div className="hidden md:flex items-center gap-7 text-sm">
          {sections.map((s) => (
            <a
              key={s.key}
              href={`#${s.key}`}
              className="text-ink-soft hover:text-ink transition-colors"
              style={
                { ["--hover" as never]: accent } as React.CSSProperties
              }
            >
              {s.label}
            </a>
          ))}
        </div>

        {/* Mobile menu */}
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          className="md:hidden p-2 -mr-2 text-ink-soft"
          aria-label="開啟選單"
        >
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
            <path
              d={open ? "M6 6L18 18 M6 18L18 6" : "M4 7h16 M4 12h16 M4 17h16"}
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
            />
          </svg>
        </button>
      </div>

      {/* Mobile dropdown */}
      {open && (
        <div className="md:hidden border-t border-line-soft bg-paper">
          <ul className="px-4 py-3 space-y-1">
            {sections.map((s) => (
              <li key={s.key}>
                <a
                  href={`#${s.key}`}
                  onClick={() => setOpen(false)}
                  className="block py-2 px-3 rounded text-sm text-ink-soft hover:bg-paper-deep"
                >
                  {s.label}
                </a>
              </li>
            ))}
          </ul>
        </div>
      )}
    </nav>
  );
}
