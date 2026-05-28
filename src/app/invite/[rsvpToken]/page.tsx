import { notFound } from "next/navigation";
import Link from "next/link";
import { prisma } from "@/lib/db";
import { Countdown } from "@/components/website/countdown";
import { ElderModeToggle } from "@/components/website/elder-mode-toggle";
import { getElderMode } from "@/lib/elder-mode";

export const metadata = {
  title: "婚禮邀請",
  robots: { index: false, follow: false },
};

interface PageProps {
  params: Promise<{ rsvpToken: string }>;
}

const EVENT_LABEL: Record<string, string> = {
  ENGAGEMENT: "訂婚",
  WEDDING: "結婚 / 喜宴",
  TEA: "茶會",
  RETURN: "歸寧",
};

export default async function InvitePage({ params }: PageProps) {
  const { rsvpToken } = await params;
  const elderMode = await getElderMode();
  const guest = await prisma.guest.findUnique({
    where: { rsvpToken },
    include: {
      project: {
        include: {
          events: { orderBy: { date: "asc" } },
        },
      },
    },
  });
  if (!guest) notFound();

  const project = guest.project;
  const themeColor = project.themeColor ?? "#d3577a";
  const coupleA = project.partnerAName ?? "";
  const coupleB = project.partnerBName ?? "";
  const coupleLabel =
    [coupleA, coupleB].filter(Boolean).join(" & ") || "新人";

  const wedding = project.events.find((e) => e.type === "WEDDING");
  const shownEvents = project.events.filter(
    (e) =>
      e.type === "ENGAGEMENT" ||
      e.type === "WEDDING" ||
      e.type === "TEA" ||
      e.type === "RETURN",
  );

  return (
    <div
      data-elder={elderMode ? "true" : undefined}
      className="min-h-screen flex items-center justify-center px-4 py-10 sm:py-16"
      style={{
        background: project.coverPhoto
          ? `linear-gradient(180deg, rgba(251,248,244,0.55) 0%, rgba(251,248,244,0.92) 100%), url("${project.coverPhoto}") center / cover no-repeat`
          : `radial-gradient(at 30% 20%, ${themeColor}22, transparent 55%), radial-gradient(at 70% 80%, ${themeColor}1a, transparent 60%), #fbf8f4`,
      }}
    >
      <ElderModeToggle active={elderMode} />
      <article className="w-full max-w-[520px]">
        <div
          className="relative rounded-[20px] bg-white shadow-[0_40px_80px_-20px_rgba(31,26,22,0.25)] overflow-hidden"
          style={{ borderTop: `4px solid ${themeColor}` }}
        >
          <div
            className="absolute pointer-events-none"
            style={{
              inset: "14px",
              border: `1px solid ${themeColor}33`,
              borderRadius: 12,
            }}
            aria-hidden
          />

          <div className="relative px-8 sm:px-12 py-10 sm:py-14 text-center">
            <div
              className="text-3xl mb-5"
              style={{ color: themeColor }}
              aria-hidden
            >
              囍
            </div>

            <p
              className="text-[10px] sm:text-xs uppercase tracking-[0.45em] mb-3"
              style={{ color: themeColor }}
            >
              The Honor of your Presence
            </p>

            <p className="text-ink-soft text-sm leading-relaxed mb-3">
              {guest.relation ? `致 ${guest.relation}` : "親愛的"}
            </p>
            <p
              className="font-serif text-[2rem] sm:text-[2.4rem] leading-[1.2] mb-6"
              style={{ color: themeColor }}
            >
              {guest.name}
            </p>

            <div className="my-7 flex items-center justify-center gap-3" aria-hidden>
              <span
                className="inline-block w-12 h-px"
                style={{ background: themeColor, opacity: 0.5 }}
              />
              <span
                className="inline-block w-1.5 h-1.5 rotate-45"
                style={{ background: themeColor, opacity: 0.7 }}
              />
              <span
                className="inline-block w-12 h-px"
                style={{ background: themeColor, opacity: 0.5 }}
              />
            </div>

            <p className="text-ink-soft leading-[1.95] text-[15px] mb-5">
              我們誠摯地邀請您
              <br />
              一同見證並分享這份喜悅
            </p>

            <h1 className="font-serif text-[2.1rem] sm:text-[2.6rem] leading-[1.1] tracking-tight text-ink mb-2">
              {coupleA}
              <span
                className="inline-block mx-2 font-light text-[0.8em] align-middle opacity-80"
                style={{ color: themeColor }}
              >
                &amp;
              </span>
              {coupleB}
            </h1>

            <div className="my-8 space-y-3">
              {shownEvents.map((ev) => (
                <div
                  key={ev.id}
                  className="rounded-lg py-3 px-4 text-sm"
                  style={{
                    background: `${themeColor}0a`,
                    border: `1px solid ${themeColor}22`,
                  }}
                >
                  <div
                    className="text-[10px] uppercase tracking-[0.3em] mb-1.5"
                    style={{ color: themeColor }}
                  >
                    {EVENT_LABEL[ev.type] ?? ev.type}
                  </div>
                  <div className="text-ink font-medium">
                    {ev.date
                      ? new Intl.DateTimeFormat("zh-TW", {
                          year: "numeric",
                          month: "long",
                          day: "numeric",
                          weekday: "long",
                        }).format(ev.date)
                      : "日期待定"}
                    {ev.startTime && (
                      <span className="opacity-60 ml-2">{ev.startTime}</span>
                    )}
                  </div>
                  {ev.venueName && (
                    <div className="text-xs text-ink-soft mt-1">
                      {ev.venueName}
                      {ev.venueAddress && ` · ${ev.venueAddress}`}
                    </div>
                  )}
                </div>
              ))}
            </div>

            {wedding?.date && (
              <div className="mb-8">
                <Countdown target={wedding.date} accent={themeColor} />
              </div>
            )}

            <div className="flex flex-wrap items-center justify-center gap-3">
              <Link
                href={`/r/${rsvpToken}`}
                className="inline-flex items-center px-8 py-3.5 rounded-lg text-white font-medium text-[15px] tracking-wide shadow-[0_10px_22px_-10px_rgba(0,0,0,0.35)] transition-all hover:brightness-110 hover:-translate-y-0.5 active:translate-y-0"
                style={{ background: themeColor }}
              >
                我來回覆出席 →
              </Link>
              <Link
                href={`/w/${project.slug}`}
                className="inline-flex items-center px-8 py-3.5 rounded-lg border-[1.5px] bg-white text-ink font-medium text-[15px] tracking-wide hover:bg-paper-deep hover:-translate-y-0.5 transition-all"
                style={{ borderColor: themeColor }}
              >
                看完整婚禮資訊
              </Link>
            </div>

            <div className="mt-10 pt-6 border-t border-line-soft text-xs text-ink-mute">
              這份邀請是新人專屬為您建立的
              <br />
              請不要把這個連結轉給他人
            </div>
          </div>
        </div>

        <p className="text-center text-xs text-ink-mute mt-6">
          {coupleLabel} 用 WeddingDoor 為這場婚禮籌備一切
        </p>
      </article>
    </div>
  );
}
