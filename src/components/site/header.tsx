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
    <header className="sticky top-0 z-40 backdrop-blur bg-paper/85 border-b border-line">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 h-16 flex items-center justify-between">
        <Link
          href="/"
          className="flex items-center gap-2 font-serif text-xl tracking-wide text-rouge hover:text-rouge-deep"
        >
          <span className="inline-block w-7 h-7 rounded-full bg-rouge text-paper flex items-center justify-center text-sm font-bold">
            囍
          </span>
          <span>{t.brand.name}</span>
        </Link>

        <nav className="hidden md:flex items-center gap-7 text-sm">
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
          className="inline-flex items-center px-4 py-2 rounded-md bg-rouge text-white text-sm font-medium hover:bg-rouge-deep"
        >
          {t.nav.start}
        </Link>
      </div>
    </header>
  );
}
