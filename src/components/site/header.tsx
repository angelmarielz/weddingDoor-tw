import Link from "next/link";
import { t } from "@/messages/zh-TW";
import { getCurrentUser } from "@/lib/auth";

const navLinks = [
  { href: "/", label: t.nav.home },
  { href: "/tools", label: t.nav.tools },
  { href: "/vendors", label: t.nav.vendors },
  { href: "/customs", label: t.nav.customs },
  { href: "/business", label: t.nav.business },
];

export async function SiteHeader() {
  const user = await getCurrentUser();

  return (
    <header className="sticky top-0 z-40 backdrop-blur bg-paper/90 border-b border-line-soft">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        <Link
          href="/"
          className="flex items-center gap-2.5 font-serif text-[22px] tracking-wide text-ink hover:text-rouge transition-colors flex-shrink-0"
        >
          <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-rouge text-white text-sm font-bold">
            囍
          </span>
          <span className="font-serif">{t.brand.name}</span>
        </Link>

        <nav className="hidden md:flex items-center gap-6 text-[15px]">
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

        <div className="flex items-center gap-2 sm:gap-3 flex-shrink-0">
          {user ? (
            <>
              <Link
                href="/projects"
                className="hidden sm:inline-flex items-center gap-1.5 text-sm text-ink-soft hover:text-rouge transition-colors"
                title={`登入為 ${user.email}`}
              >
                <span
                  className="inline-flex items-center justify-center w-7 h-7 rounded-full bg-rouge-tint text-rouge-deep text-[12px] font-medium"
                  aria-hidden
                >
                  {(user.name || user.email)[0]?.toUpperCase()}
                </span>
                <span className="hidden lg:inline">我的專案</span>
              </Link>
              <Link
                href="/project/create"
                className="btn-primary inline-flex items-center px-3 sm:px-4 py-2 rounded-lg text-sm font-medium"
              >
                {t.nav.start}
              </Link>
            </>
          ) : (
            <>
              <Link
                href="/login"
                className="hidden sm:inline-block text-sm text-ink-soft hover:text-rouge transition-colors px-2 py-2"
              >
                登入
              </Link>
              <Link
                href="/project/create"
                className="btn-primary inline-flex items-center px-3 sm:px-4 py-2 rounded-lg text-sm font-medium"
              >
                {t.nav.start}
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
