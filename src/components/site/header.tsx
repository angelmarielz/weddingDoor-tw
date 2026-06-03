import Link from "next/link";
import { t } from "@/messages/zh-TW";
import { getCurrentUser } from "@/lib/auth";
import { NavDropdown, type NavDropdownGroup } from "./nav-dropdown";

const primaryLinks = [
  { href: "/", label: t.nav.home },
  { href: "/tools", label: t.nav.tools },
];

const trailingLinks = [
  { href: "/vendors", label: t.nav.vendors },
  { href: "/business", label: t.nav.business },
];

const exploreGroups: NavDropdownGroup[] = [
  {
    heading: "婚禮知識",
    items: [
      { href: "/learn/diamond", label: "鑽石入門", icon: "💎" },
      { href: "/learn/glossary", label: "術語百科", icon: "📚" },
      { href: "/customs", label: t.nav.customs, icon: "🪄" },
    ],
  },
  {
    heading: "風格探索",
    items: [
      { href: "/jewelry-style", label: "婚戒風格測驗", icon: "✨" },
      { href: "/dress-style", label: "婚紗風格測驗", icon: "👗" },
      { href: "/floral-style", label: "花藝風格測驗", icon: "🌺" },
    ],
  },
  {
    heading: "當天好玩",
    items: [
      { href: "/learn/wedding-day-games", label: "婚禮當天闖關包", icon: "🎉" },
      { href: "/learn/guest-bingo", label: "賓客 Bingo 卡", icon: "🎯" },
    ],
  },
  {
    heading: "速查表",
    items: [
      { href: "/reference/wedding-dates", label: "農民曆好日子", icon: "✦" },
      { href: "/reference/red-envelope", label: "紅包行情表", icon: "🧧" },
    ],
  },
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
          {primaryLinks.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className="text-ink-soft hover:text-rouge transition-colors"
            >
              {l.label}
            </Link>
          ))}
          <NavDropdown label={t.nav.explore} groups={exploreGroups} />
          {trailingLinks.map((l) => (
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
                href="/project/wizard"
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
                href="/project/wizard"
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
