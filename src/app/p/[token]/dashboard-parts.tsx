import Link from "next/link";
import { Countdown } from "@/components/website/countdown";
import { cn } from "@/lib/utils";

type Tone = "rouge" | "plum" | "gold" | "jade";

/**
 * Subset of `LunarInfo` we actually render on the hero. Receiving a plain
 * object lets the dashboard remain a server component — without this prop,
 * the file would need `"use client"` to call `getLunarInfo`, which would
 * static-pull the ~150 KB lunar-typescript library into the client bundle.
 */
export type HeroLunarInfo = {
  lunarShort: string;
  chongAnimal: string | null;
  verdictText: string;
  verdictTone: "jade" | "rouge" | "gold" | "ink";
};

const TONE: Record<
  Tone,
  { bg: string; text: string; ring: string; bgSoft: string; barBg: string }
> = {
  rouge: {
    bg: "bg-rouge",
    bgSoft: "bg-rouge-tint",
    text: "text-rouge-deep",
    ring: "ring-rouge-soft",
    barBg: "bg-rouge-soft",
  },
  plum: {
    bg: "bg-plum",
    bgSoft: "bg-plum-soft",
    text: "text-plum-deep",
    ring: "ring-plum-soft",
    barBg: "bg-plum-soft",
  },
  gold: {
    bg: "bg-gold",
    bgSoft: "bg-gold-soft",
    text: "text-gold",
    ring: "ring-gold/30",
    barBg: "bg-gold-soft",
  },
  jade: {
    bg: "bg-jade",
    bgSoft: "bg-jade-soft",
    text: "text-jade",
    ring: "ring-jade/30",
    barBg: "bg-jade-soft",
  },
};

/* ── Hero ──────────────────────────────────────────── */

export function DashHero({
  couple,
  weddingDate,
  engagementDate,
  region,
  venue,
  lunarInfo,
}: {
  couple: string;
  weddingDate: Date | null;
  engagementDate: Date | null;
  region: string | null;
  venue: string | null;
  lunarInfo: HeroLunarInfo | null;
}) {
  return (
    <section className="relative overflow-hidden rounded-2xl border border-line bg-gradient-to-br from-rouge-tint via-paper to-plum-soft/40 px-6 sm:px-10 py-8 sm:py-10">
      {/* decorative blobs */}
      <span className="absolute -top-12 -right-12 w-44 h-44 rounded-full bg-rouge-soft/40 blur-3xl pointer-events-none" />
      <span className="absolute -bottom-16 -left-12 w-52 h-52 rounded-full bg-plum-soft/40 blur-3xl pointer-events-none" />
      <span className="absolute inset-0 bg-paper-grain opacity-50 pointer-events-none" />

      <div className="relative flex flex-col lg:flex-row lg:items-center gap-8">
        <div className="flex-1 min-w-0">
          <span className="pill pill-rouge mb-3">✦ 婚禮籌備中</span>
          <h1 className="font-serif text-[2.2rem] sm:text-[2.8rem] leading-tight text-ink tracking-tight">
            {couple}
          </h1>
          <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-sm text-ink-soft">
            {engagementDate && (
              <span className="inline-flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-plum" />
                訂婚 {formatTW(engagementDate)}
              </span>
            )}
            {weddingDate && (
              <span className="inline-flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-rouge" />
                結婚 {formatTW(weddingDate)}
              </span>
            )}
            {region && (
              <span className="inline-flex items-center gap-1.5">
                <span className="text-ink-mute">📍</span>
                {region}
              </span>
            )}
            {venue && (
              <span className="inline-flex items-center gap-1.5 text-ink-mute">
                ・ {venue}
              </span>
            )}
          </div>
        </div>

        {weddingDate && (
          <div className="relative flex-shrink-0 lg:w-[22rem]">
            <div className="rounded-xl bg-white/70 backdrop-blur border border-rouge-soft/50 px-4 py-4 shadow-[var(--shadow-soft)]">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[10px] uppercase tracking-[0.25em] text-rouge font-medium">
                  距離結婚還有
                </span>
                <span className="text-[10px] text-ink-soft tabular-nums">
                  {formatTW(weddingDate)}
                </span>
              </div>
              <Countdown target={weddingDate} accent="#a23a4a" />
              {lunarInfo && <LunarSubLine info={lunarInfo} />}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

function LunarSubLine({ info }: { info: HeroLunarInfo }) {
  return (
    <div className="mt-2.5 pt-2 border-t border-line-soft text-[10.5px] flex items-center justify-between gap-2 flex-wrap">
      <span className="text-ink-soft">
        農曆 {info.lunarShort}{info.chongAnimal ? ` · 沖${info.chongAnimal}` : ""}
      </span>
      <span
        className={cn(
          "px-1.5 py-0.5 rounded-full font-medium",
          info.verdictTone === "jade"
            ? "bg-jade-soft/70 text-jade"
            : info.verdictTone === "rouge"
              ? "bg-rouge-soft text-rouge-deep"
              : "bg-paper-deep text-ink-soft",
        )}
      >
        {info.verdictText}
      </span>
    </div>
  );
}

/* ── Stat with mini visualization ──────────────────── */

export function VisualStat({
  label,
  value,
  sub,
  percent,
  tone,
  icon,
}: {
  label: string;
  value: string;
  sub?: string;
  percent?: number; // 0 - 100
  tone: Tone;
  icon: string;
}) {
  const t = TONE[tone];
  return (
    <div className="relative card-soft p-4 overflow-hidden">
      <span
        className={cn(
          "absolute -top-6 -right-6 w-20 h-20 rounded-full blur-2xl opacity-50",
          t.bgSoft,
        )}
        aria-hidden
      />
      <div className="relative">
        <div className="flex items-center justify-between mb-2">
          <span className="text-[10.5px] uppercase tracking-[0.2em] text-ink-soft">
            {label}
          </span>
          <span
            className={cn(
              "w-7 h-7 rounded-full flex items-center justify-center text-[14px] leading-none",
              t.bgSoft,
            )}
            aria-hidden
          >
            {icon}
          </span>
        </div>
        <div className="font-semibold text-xl tabular-nums leading-tight break-all">
          {value}
        </div>
        {sub && <div className="text-[11px] text-ink-soft mt-0.5">{sub}</div>}
        {percent != null && (
          <div className="mt-2.5 h-1.5 rounded-full bg-paper-deep overflow-hidden">
            <div
              className={cn("h-full transition-all", t.bg)}
              style={{ width: `${Math.max(0, Math.min(100, percent))}%` }}
            />
          </div>
        )}
      </div>
    </div>
  );
}

/* ── Module card group section ─────────────────────── */

export type ModuleCardProps = {
  href: string;
  title: string;
  desc: string;
  icon: string;
  tone: Tone;
  badge?: string | null;
};

export function ModuleSection({
  title,
  modules,
}: {
  title: string;
  modules: ModuleCardProps[];
}) {
  return (
    <section className="space-y-3">
      <h3 className="text-[11px] uppercase tracking-[0.22em] text-ink-mute font-medium px-1">
        {title}
      </h3>
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {modules.map((m) => (
          <ModuleCard key={m.href} {...m} />
        ))}
      </div>
    </section>
  );
}

function ModuleCard({ href, title, desc, icon, tone, badge }: ModuleCardProps) {
  const t = TONE[tone];
  return (
    <Link
      href={href}
      className={cn(
        "group relative overflow-hidden card-soft p-4 hover:border-rouge transition-all duration-300",
        "hover:-translate-y-0.5 hover:shadow-[var(--shadow-soft)]",
      )}
    >
      {/* corner gradient */}
      <span
        className={cn(
          "absolute -top-10 -right-10 w-24 h-24 rounded-full opacity-0 group-hover:opacity-60 blur-2xl transition-opacity duration-300",
          t.bgSoft,
        )}
        aria-hidden
      />
      <div className="relative flex items-start gap-3">
        <span
          className={cn(
            "w-10 h-10 flex-shrink-0 rounded-xl flex items-center justify-center text-[18px] leading-none transition-transform group-hover:scale-105",
            t.bgSoft,
          )}
          aria-hidden
        >
          {icon}
        </span>
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <h4 className="font-semibold text-[15px] leading-tight group-hover:text-rouge transition-colors">
              {title}
            </h4>
            <span className="text-rouge text-sm opacity-0 group-hover:opacity-100 -translate-x-1 group-hover:translate-x-0 transition-all">
              →
            </span>
          </div>
          <p className="text-[12.5px] text-ink-soft mt-1 leading-snug">
            {desc}
          </p>
          {badge && (
            <div
              className={cn(
                "inline-block mt-2 text-[11px] px-2 py-0.5 rounded-full font-medium tabular-nums",
                t.bgSoft,
                t.text,
              )}
            >
              {badge}
            </div>
          )}
        </div>
      </div>
    </Link>
  );
}

/* ── Quick action chips ───────────────────────────── */

export function QuickActions({ token }: { token: string }) {
  const actions = [
    { href: `/p/${token}/guests`, label: "新增賓客", icon: "✚" },
    { href: `/p/${token}/checklist`, label: "查看待辦", icon: "✓" },
    { href: `/p/${token}/gifts`, label: "紀錄禮金", icon: "🧧" },
    { href: `/p/${token}/timeline`, label: "編輯流程", icon: "⏱" },
    { href: `/p/${token}/share`, label: "分享連結", icon: "🔗" },
  ];
  return (
    <div className="flex flex-wrap gap-2">
      {actions.map((a) => (
        <Link
          key={a.href}
          href={a.href}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-paper-deep/50 border border-line text-[12.5px] text-ink-soft hover:text-rouge hover:border-rouge-soft hover:bg-rouge-tint transition-colors"
        >
          <span className="text-rouge" aria-hidden>{a.icon}</span>
          {a.label}
        </Link>
      ))}
    </div>
  );
}

/* ── helpers ──────────────────────────────────────── */

function formatTW(d: Date): string {
  const y = d.getFullYear();
  const m = d.getMonth() + 1;
  const day = d.getDate();
  return `${y}.${String(m).padStart(2, "0")}.${String(day).padStart(2, "0")}`;
}
