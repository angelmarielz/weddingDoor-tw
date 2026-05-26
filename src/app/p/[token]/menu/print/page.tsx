import { notFound } from "next/navigation";
import { findProjectByEditToken } from "@/lib/project";
import { listMenuCourses } from "@/lib/menu";
import { prisma } from "@/lib/db";
import { PrintAutoTrigger, PrintButton } from "./print-trigger";
import type { EventType } from "@prisma/client";
import "./print.css";

export const metadata = {
  title: "菜單列印預覽",
  robots: { index: false, follow: false },
};

interface PageProps {
  params: Promise<{ token: string }>;
  searchParams: Promise<{ e?: string; auto?: string; layout?: string }>;
}

const EVENT_LABEL: Record<EventType, string> = {
  PROPOSAL: "提親",
  ENGAGEMENT: "訂婚喜宴",
  WEDDING: "結婚喜宴",
  TEA: "茶會",
  REHEARSAL: "彩排",
  RETURN: "歸寧宴",
  OTHER: "活動",
};

export default async function MenuPrintPage({ params, searchParams }: PageProps) {
  const { token } = await params;
  const { e, auto, layout } = await searchParams;
  const project = await findProjectByEditToken(token);
  if (!project) notFound();

  const eventType = ((e as EventType) ?? "WEDDING") as EventType;
  const courses = await listMenuCourses(project.id, eventType);

  const event = await prisma.weddingEvent.findFirst({
    where: { projectId: project.id, type: eventType },
  });

  const coupleA = project.partnerAName ?? "";
  const coupleB = project.partnerBName ?? "";
  const dateText = event?.date
    ? new Intl.DateTimeFormat("zh-TW", {
        year: "numeric",
        month: "long",
        day: "numeric",
      }).format(event.date)
    : null;

  const isSingleCol = layout === "single";

  return (
    <>
      {auto === "1" && <PrintAutoTrigger />}

      <div className="no-print bg-paper-deep/40 border-b border-line-soft py-3 px-4 sm:px-6 flex items-center justify-between gap-3 flex-wrap">
        <div className="flex items-center gap-3 text-sm">
          <a
            href={`/p/${token}/menu`}
            className="group inline-flex items-center gap-1.5 text-ink-soft hover:text-rouge"
          >
            <svg
              width="10"
              height="10"
              viewBox="0 0 10 10"
              fill="none"
              className="transition-transform group-hover:-translate-x-0.5"
              aria-hidden
            >
              <path d="M6.5 1.5L3 5l3.5 3.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            回菜單編輯
          </a>
          <span className="text-ink-mute">·</span>
          <span className="text-ink-soft">
            {EVENT_LABEL[eventType]}・{courses.length} 道菜
          </span>
        </div>
        <div className="flex gap-2">
          <a
            href={`/p/${token}/menu/print?e=${eventType}&layout=${isSingleCol ? "card" : "single"}`}
            className="text-sm px-3 py-1.5 rounded-md border border-line bg-white hover:border-rouge hover:text-rouge"
          >
            切換為{isSingleCol ? "雙欄卡片版" : "單欄細長版"}
          </a>
          <PrintButton />
        </div>
      </div>

      <main className="menu-print-host">
        <article
          className={`menu-card ${isSingleCol ? "menu-card--single" : "menu-card--double"}`}
        >
          <div className="menu-card__frame" aria-hidden />

          <header className="menu-card__header">
            <div className="menu-card__crest">
              <span className="menu-card__crest-line" aria-hidden />
              <span className="menu-card__crest-char">囍</span>
              <span className="menu-card__crest-line" aria-hidden />
            </div>

            <p className="menu-card__eyebrow">{EVENT_LABEL[eventType]}・菜單</p>

            <h1 className="menu-card__couple">
              {coupleA}
              <span className="menu-card__amp">&amp;</span>
              {coupleB}
            </h1>

            {(dateText || event?.venueName) && (
              <p className="menu-card__meta">
                {dateText}
                {dateText && event?.venueName && <span className="dot">·</span>}
                {event?.venueName}
              </p>
            )}

            <div className="menu-card__diamond" aria-hidden>
              <span />
              <span className="diamond" />
              <span />
            </div>
          </header>

          {courses.length === 0 ? (
            <p className="menu-card__empty">
              這場活動尚未建立菜單。請回到菜單編輯頁新增菜色。
            </p>
          ) : (
            <ol
              className={`menu-card__courses ${isSingleCol ? "is-single" : "is-double"}`}
            >
              {courses.map((c, i) => (
                <li key={c.id} className="menu-card__course">
                  <span className="menu-card__num">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <div className="menu-card__course-body">
                    <h3 className="menu-card__name">
                      {c.name}
                      {c.vegetarian && <span className="menu-card__veg">素</span>}
                    </h3>
                    {c.description && (
                      <p className="menu-card__desc">{c.description}</p>
                    )}
                    {c.containsAllergen && (
                      <p className="menu-card__allergen">
                        過敏標註：{c.containsAllergen}
                      </p>
                    )}
                  </div>
                </li>
              ))}
            </ol>
          )}

          <footer className="menu-card__footer">
            <div className="menu-card__diamond" aria-hidden>
              <span />
              <span className="diamond" />
              <span />
            </div>
            <p className="menu-card__thanks">感謝您的祝福　與我們同享喜悅</p>
            <p className="menu-card__sub">
              {coupleA && coupleB ? `${coupleA} ・ ${coupleB}` : "新人"}
              {" 敬上"}
            </p>
          </footer>
        </article>
      </main>
    </>
  );
}
