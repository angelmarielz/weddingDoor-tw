import Link from "next/link";
import { cn } from "@/lib/utils";

/**
 * Unified back-link with a clean SVG chevron — replaces the
 * blocky "← 文字" pattern that was used across the site.
 *
 * Usage:
 *   <BackLink href="/vendors/search">回廠商目錄</BackLink>
 */
export function BackLink({
  href,
  children,
  className,
}: {
  href: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <Link
      href={href}
      className={cn(
        "group inline-flex items-center gap-1.5 text-sm text-ink-soft hover:text-rouge transition-colors",
        className,
      )}
    >
      <span
        aria-hidden
        className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-paper-deep/60 group-hover:bg-rouge-tint transition-colors"
      >
        <svg
          width="10"
          height="10"
          viewBox="0 0 10 10"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="transition-transform duration-200 group-hover:-translate-x-0.5"
        >
          <path
            d="M6.5 1.5L3 5l3.5 3.5"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </span>
      <span>{children}</span>
    </Link>
  );
}
