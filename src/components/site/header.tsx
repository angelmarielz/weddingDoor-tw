import Link from "next/link";
import { t } from "@/messages/zh-TW";

const navLinks = [
  { href: "/", label: t.nav.home },
  { href: "/tools", label: t.nav.tools },
  { href: "/vendors", label: t.nav.vendors },
  { href: "/customs", label: t.nav.customs },
  { href: "/business", label: t.nav.business },
];

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 backdrop-blur bg-paper/90 border-b border-line-soft">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 h-16 flex items-center justify-between">
        <Link
          href="/"
          className="flex items-center gap-2.5 font-serif text-[22px] tracking-wide text-ink hover:text-rouge transition-colors"
        >
          <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-rouge text-white text-sm font-bold">
            囍
          </span>
          <span className="font-serif">{t.brand.name}</span>
        </Link>

        <nav className="hidden md:flex items-center gap-7 text-[15px]">
          {navLinks.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className="text-ink-soft hover:text-rouge transition-colors"
            >
              {l.label}
            </Link>
          ))}
        </nav>

        <Link
          href="/project/create"
          className="btn-primary inline-flex items-center px-4 py-2 rounded-lg text-sm font-medium"
        >
          {t.nav.start}
        </Link>
      </div>
    </header>
  );
}
