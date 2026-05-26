import { notFound } from "next/navigation";
import {
  getPublicWebsite,
  type HomeContent,
  type StoryContent,
  type InfoContent,
  type LocationContent,
  type AlbumContent,
  type RsvpContent,
  type GuestbookContent,
  type PageKey,
  PAGE_LABELS,
} from "@/lib/website";
import type { GuestbookEntry, WeddingEvent } from "@prisma/client";
import { prisma } from "@/lib/db";
import { Countdown } from "@/components/website/countdown";
import { PublicNav } from "@/components/website/public-nav";
import { PublicRsvpLookup } from "@/components/website/public-rsvp-lookup";
import { PublicGuestbook } from "@/components/website/public-guestbook";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: PageProps) {
  const { slug } = await params;
  const data = await getPublicWebsite(slug);
  if (!data) return { title: "找不到婚禮網站" };
  const couple =
    [data.project.partnerAName, data.project.partnerBName]
      .filter(Boolean)
      .join(" & ") || "婚禮網站";
  return {
    title: `${couple} 的婚禮`,
    description: `${couple} 誠摯邀請您一同參與我們的婚禮。`,
    robots: { index: false, follow: false },
  };
}

const EVENT_LABEL: Record<string, string> = {
  PROPOSAL: "提親",
  ENGAGEMENT: "訂婚",
  WEDDING: "結婚",
  TEA: "茶會",
  REHEARSAL: "彩排",
  RETURN: "歸寧",
  OTHER: "活動",
};

export default async function PublicWeddingSite({ params }: PageProps) {
  const { slug } = await params;
  const data = await getPublicWebsite(slug);
  if (!data) notFound();

  const { project, pages } = data;
  const themeColor = project.themeColor ?? "#d3577a";

  // Fetch guestbook entries only if guestbook page is published
  const guestbookPagePublished = pages.guestbook?.isPublic ?? false;
  const guestbookEntries: GuestbookEntry[] = guestbookPagePublished
    ? await prisma.guestbookEntry.findMany({
        where: { projectId: project.id, isApproved: true },
        orderBy: { createdAt: "desc" },
        take: 100,
      })
    : [];

  const coupleA = project.partnerAName ?? "";
  const coupleB = project.partnerBName ?? "";
  const coupleLabel = [coupleA, coupleB].filter(Boolean).join(" & ") || "新人";

  const weddingEvent =
    project.events.find((e) => e.type === "WEDDING") ?? null;

  const homeContent = (pages.home?.content ?? {}) as HomeContent;
  const storyContent = (pages.story?.content ?? {}) as StoryContent;
  const infoContent = (pages.info?.content ?? {}) as InfoContent;
  const locationContent = (pages.location?.content ?? {}) as LocationContent;
  const albumContent = (pages.album?.content ?? {}) as AlbumContent;
  const rsvpContent = (pages.rsvp?.content ?? {}) as RsvpContent;
  const guestbookContent = (pages.guestbook?.content ?? {}) as GuestbookContent;

  const publishedPages = (
    Object.entries(pages) as [PageKey, (typeof pages)[PageKey]][]
  )
    .filter(([, p]) => p && p.isPublic)
    .map(([key]) => key);

  const sectionsToRender = (
    ["home", "story", "info", "location", "album", "rsvp", "guestbook"] as PageKey[]
  ).filter((k) => publishedPages.includes(k));

  const visibleEvents = project.events.filter(
    (e) => e.type !== "PROPOSAL" && e.type !== "REHEARSAL",
  );

  return (
    <div
      className="min-h-screen bg-paper"
      style={
        {
          "--site-accent": themeColor,
          "--site-accent-soft": themeColor + "22",
          "--site-accent-tint": themeColor + "0d",
        } as React.CSSProperties
      }
    >
      <PublicNav
        coupleLabel={coupleLabel}
        accent={themeColor}
        sections={sectionsToRender
          .filter((k) => k !== "home")
          .map((k) => ({ key: k, label: pages[k]?.title ?? PAGE_LABELS[k] }))}
      />

      {/* ============================== Hero ============================== */}
      <section
        id="home"
        className="relative min-h-[min(90vh,720px)] flex items-center justify-center overflow-hidden"
        style={{
          backgroundImage: project.coverPhoto
            ? `linear-gradient(180deg, rgba(251,248,244,0.4) 0%, rgba(251,248,244,0.85) 100%), url("${project.coverPhoto}")`
            : `radial-gradient(at 30% 20%, ${themeColor}22, transparent 55%), radial-gradient(at 70% 80%, ${themeColor}1a, transparent 60%)`,
          backgroundSize: "cover",
          backgroundPosition: "center",
        }}
      >
        <div className="relative text-center px-6 py-20 max-w-3xl">
          <div
            className="font-serif text-4xl mb-6"
            style={{ color: themeColor }}
            aria-hidden
          >
            囍
          </div>

          <p
            className="text-xs sm:text-sm uppercase tracking-[0.35em] mb-4"
            style={{ color: themeColor }}
          >
            We are getting married
          </p>

          <h1 className="font-serif text-[2.6rem] sm:text-[3.4rem] leading-[1.1] tracking-tight text-ink mb-4">
            {coupleA}
            <span
              className="inline-block mx-3 font-light"
              style={{ color: themeColor }}
            >
              &amp;
            </span>
            {coupleB}
          </h1>

          {weddingEvent?.date && (
            <p className="text-ink-soft text-base sm:text-lg mb-6">
              {formatChineseDate(weddingEvent.date)}
              {weddingEvent.venueName && (
                <>
                  <span className="mx-2 opacity-50">·</span>
                  {weddingEvent.venueName}
                </>
              )}
            </p>
          )}

          {homeContent.showCountdown !== false && weddingEvent?.date && (
            <div className="my-10">
              <Countdown target={weddingEvent.date} accent={themeColor} />
            </div>
          )}

          {homeContent.intro && (
            <p className="max-w-xl mx-auto text-ink leading-relaxed text-[15px] sm:text-base whitespace-pre-line mb-10">
              {homeContent.intro}
            </p>
          )}

          <div className="flex flex-wrap items-center justify-center gap-3">
            <a
              href={publishedPages.includes("info") ? "#info" : "#home"}
              className="inline-flex items-center px-7 py-3 rounded-lg text-white font-medium text-[15px] shadow-[0_8px_18px_-8px_rgba(0,0,0,0.25)] transition-all hover:brightness-110 active:translate-y-px"
              style={{ background: themeColor }}
            >
              {homeContent.ctaText || "查看婚禮資訊"}
            </a>
            {publishedPages.includes("rsvp") && (
              <a
                href="#rsvp"
                className="inline-flex items-center px-7 py-3 rounded-lg border bg-white/80 backdrop-blur text-ink font-medium text-[15px] hover:bg-white transition-colors"
                style={{ borderColor: themeColor }}
              >
                線上回函
              </a>
            )}
          </div>
        </div>
      </section>

      {/* ============================== Story ============================== */}
      {publishedPages.includes("story") && (
        <StorySectionPublic
          title={pages.story?.title ?? "新人故事"}
          content={storyContent}
          accent={themeColor}
        />
      )}

      {/* ============================== Info ============================== */}
      {publishedPages.includes("info") && (
        <InfoSectionPublic
          title={pages.info?.title ?? "婚禮資訊"}
          content={infoContent}
          events={visibleEvents}
          accent={themeColor}
        />
      )}

      {/* ============================== Location ============================== */}
      {publishedPages.includes("location") && (
        <LocationSectionPublic
          title={pages.location?.title ?? "地點與交通"}
          content={locationContent}
          events={visibleEvents}
          accent={themeColor}
        />
      )}

      {/* ============================== Album ============================== */}
      {publishedPages.includes("album") && (
        <AlbumSectionPublic
          title={pages.album?.title ?? "相簿"}
          content={albumContent}
          accent={themeColor}
        />
      )}

      {/* ============================== RSVP lookup ============================== */}
      {publishedPages.includes("rsvp") && (
        <section
          id="rsvp"
          className="py-20 sm:py-28 border-t border-line-soft"
        >
          <div className="max-w-5xl mx-auto px-6">
            <div className="text-center mb-10">
              <p
                className="text-xs uppercase tracking-[0.35em] mb-3"
                style={{ color: themeColor }}
              >
                Please respond
              </p>
              <h2 className="font-serif text-3xl sm:text-4xl text-ink">
                {pages.rsvp?.title ?? "線上回函"}
              </h2>
            </div>
            <PublicRsvpLookup
              slug={project.slug}
              accent={themeColor}
              intro={rsvpContent.intro}
              closingNote={rsvpContent.closingNote}
            />
          </div>
        </section>
      )}

      {/* ============================== Guestbook ============================== */}
      {publishedPages.includes("guestbook") && (
        <section
          id="guestbook"
          className="py-20 sm:py-28 border-t border-line-soft"
          style={{ background: `${themeColor}08` }}
        >
          <div className="max-w-5xl mx-auto px-6">
            <div className="text-center mb-10">
              <p
                className="text-xs uppercase tracking-[0.35em] mb-3"
                style={{ color: themeColor }}
              >
                Leave a message
              </p>
              <h2 className="font-serif text-3xl sm:text-4xl text-ink">
                {pages.guestbook?.title ?? "留言板"}
              </h2>
            </div>
            <PublicGuestbook
              slug={project.slug}
              accent={themeColor}
              intro={guestbookContent.intro}
              entries={guestbookEntries}
            />
          </div>
        </section>
      )}

      {/* Remaining placeholders (none expected; kept for safety) */}
      {sectionsToRender
        .filter(
          (k) =>
            !["home", "story", "info", "location", "album", "rsvp", "guestbook"].includes(
              k,
            ),
        )
        .map((key) => (
          <SectionPlaceholder
            key={key}
            id={key}
            title={pages[key]?.title ?? PAGE_LABELS[key]}
            accent={themeColor}
          />
        ))}

      {/* Footer */}
      <footer
        className="py-12 text-center text-xs text-ink-mute border-t border-line-soft"
        style={{ background: `${themeColor}06` }}
      >
        <div className="font-serif text-2xl mb-2" style={{ color: themeColor }}>
          囍
        </div>
        <p className="mb-1">{coupleLabel}</p>
        <p className="opacity-70">用「結婚啦」籌備這場婚禮</p>
      </footer>
    </div>
  );
}

/* =================== Story public renderer =================== */

function StorySectionPublic({
  title,
  content,
  accent,
}: {
  title: string;
  content: StoryContent;
  accent: string;
}) {
  return (
    <section id="story" className="py-20 sm:py-28 border-t border-line-soft">
      <div className="max-w-5xl mx-auto px-6">
        <div className="text-center mb-12">
          <p
            className="text-xs uppercase tracking-[0.35em] mb-3"
            style={{ color: accent }}
          >
            Our Story
          </p>
          <h2 className="font-serif text-3xl sm:text-4xl text-ink">{title}</h2>
        </div>

        {content.lead && (
          <p className="max-w-2xl mx-auto text-center text-[17px] text-ink-soft leading-relaxed mb-16 whitespace-pre-line">
            {content.lead}
          </p>
        )}

        {content.chapters && content.chapters.length > 0 && (
          <div className="space-y-16 sm:space-y-20">
            {content.chapters.map((c, i) => (
              <div
                key={c.id}
                className={`grid sm:grid-cols-2 gap-8 sm:gap-12 items-center ${
                  i % 2 === 1 ? "sm:[&>div:first-child]:order-2" : ""
                }`}
              >
                {c.photoUrl ? (
                  <div className="aspect-[4/3] rounded-2xl overflow-hidden border border-line-soft">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={c.photoUrl}
                      alt={c.title || `chapter ${i + 1}`}
                      className="w-full h-full object-cover"
                    />
                  </div>
                ) : (
                  <div
                    className="aspect-[4/3] rounded-2xl flex items-center justify-center"
                    style={{
                      background: `linear-gradient(135deg, ${accent}10, ${accent}25)`,
                    }}
                  >
                    <div
                      className="font-serif text-5xl opacity-30"
                      style={{ color: accent }}
                    >
                      {String(i + 1).padStart(2, "0")}
                    </div>
                  </div>
                )}
                <div>
                  <p
                    className="text-xs uppercase tracking-widest mb-2"
                    style={{ color: accent }}
                  >
                    Chapter {String(i + 1).padStart(2, "0")}
                  </p>
                  <h3 className="font-serif text-2xl sm:text-3xl mb-4">
                    {c.title || "（未命名段落）"}
                  </h3>
                  <p className="text-ink-soft leading-relaxed whitespace-pre-line">
                    {c.body}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}

        {(!content.lead && (!content.chapters || content.chapters.length === 0)) && (
          <p className="text-center text-ink-mute text-sm">
            新人正在撰寫故事…
          </p>
        )}
      </div>
    </section>
  );
}

/* =================== Info public renderer =================== */

function InfoSectionPublic({
  title,
  content,
  events,
  accent,
}: {
  title: string;
  content: InfoContent;
  events: WeddingEvent[];
  accent: string;
}) {
  return (
    <section
      id="info"
      className="py-20 sm:py-28 border-t border-line-soft"
      style={{ background: `${accent}08` }}
    >
      <div className="max-w-5xl mx-auto px-6">
        <div className="text-center mb-12">
          <p
            className="text-xs uppercase tracking-[0.35em] mb-3"
            style={{ color: accent }}
          >
            Wedding Details
          </p>
          <h2 className="font-serif text-3xl sm:text-4xl text-ink">{title}</h2>
          {content.intro && (
            <p className="mt-4 max-w-xl mx-auto text-ink-soft leading-relaxed whitespace-pre-line">
              {content.intro}
            </p>
          )}
        </div>

        {events.length === 0 ? (
          <p className="text-center text-ink-mute text-sm">
            活動詳情尚未公布，請洽新人。
          </p>
        ) : (
          <div className="grid md:grid-cols-2 gap-6">
            {events.map((ev) => (
              <EventPublicCard key={ev.id} event={ev} accent={accent} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

function EventPublicCard({
  event,
  accent,
}: {
  event: WeddingEvent;
  accent: string;
}) {
  const eventLabel = EVENT_LABEL[event.type] ?? "活動";
  const dateText = event.date ? formatChineseDate(event.date) : null;

  return (
    <div
      className="rounded-2xl bg-white border p-8 shadow-[var(--shadow-soft)]"
      style={{ borderColor: `${accent}33` }}
    >
      <p
        className="text-xs uppercase tracking-[0.3em] mb-3"
        style={{ color: accent }}
      >
        {eventLabel}
      </p>
      <h3 className="font-serif text-2xl mb-6">
        {event.title || eventLabel}
      </h3>

      <dl className="space-y-3 text-sm">
        {dateText && (
          <Row label="日期" value={dateText} accent={accent} />
        )}
        {event.startTime && (
          <Row
            label="時間"
            value={`${event.startTime}${event.endTime ? ` ~ ${event.endTime}` : ""}`}
            accent={accent}
          />
        )}
        {event.venueName && (
          <Row label="場地" value={event.venueName} accent={accent} />
        )}
        {event.venueAddress && (
          <Row
            label="地址"
            value={
              event.venueMapUrl ? (
                <a
                  href={event.venueMapUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:underline"
                  style={{ color: accent }}
                >
                  {event.venueAddress} ↗
                </a>
              ) : (
                event.venueAddress
              )
            }
            accent={accent}
          />
        )}
        {event.dressCode && (
          <Row label="服裝" value={event.dressCode} accent={accent} />
        )}
        {event.notes && (
          <Row
            label="備註"
            value={
              <span className="whitespace-pre-line">{event.notes}</span>
            }
            accent={accent}
          />
        )}
      </dl>
    </div>
  );
}

function Row({
  label,
  value,
  accent,
}: {
  label: string;
  value: React.ReactNode;
  accent: string;
}) {
  return (
    <div className="grid grid-cols-[4.5rem,1fr] gap-3">
      <dt
        className="text-xs uppercase tracking-widest pt-0.5"
        style={{ color: accent }}
      >
        {label}
      </dt>
      <dd className="text-ink leading-relaxed">{value}</dd>
    </div>
  );
}

function SectionPlaceholder({
  id,
  title,
  accent,
}: {
  id: string;
  title: string;
  accent: string;
}) {
  return (
    <section
      id={id}
      className="py-24 border-t border-line-soft"
      style={{ background: `${accent}06` }}
    >
      <div className="max-w-2xl mx-auto px-6 text-center">
        <h2
          className="font-serif text-3xl sm:text-4xl mb-3"
          style={{ color: accent }}
        >
          {title}
        </h2>
        <p className="text-ink-soft text-sm">
          這個段落正在設計中。
        </p>
      </div>
    </section>
  );
}

/* =================== Location public renderer =================== */

function LocationSectionPublic({
  title,
  content,
  events,
  accent,
}: {
  title: string;
  content: LocationContent;
  events: WeddingEvent[];
  accent: string;
}) {
  const primary = events.find((e) => e.type === "WEDDING") ?? events[0];
  const hasAnyContent =
    content.mapEmbedUrl || content.parking || content.transit || content.customNotes;

  return (
    <section id="location" className="py-20 sm:py-28 border-t border-line-soft">
      <div className="max-w-5xl mx-auto px-6">
        <div className="text-center mb-12">
          <p
            className="text-xs uppercase tracking-[0.35em] mb-3"
            style={{ color: accent }}
          >
            How to get there
          </p>
          <h2 className="font-serif text-3xl sm:text-4xl text-ink">{title}</h2>
          {primary?.venueName && (
            <p className="mt-3 text-ink-soft">
              {primary.venueName}
              {primary.venueAddress && (
                <>
                  <br />
                  <span className="text-sm">{primary.venueAddress}</span>
                </>
              )}
            </p>
          )}
        </div>

        {content.mapEmbedUrl && (
          <div className="mb-10 rounded-2xl overflow-hidden border border-line-soft shadow-[var(--shadow-soft)] aspect-[16/9] max-w-4xl mx-auto">
            <iframe
              src={content.mapEmbedUrl}
              width="100%"
              height="100%"
              loading="lazy"
              allowFullScreen
              referrerPolicy="no-referrer-when-downgrade"
              title="場地地圖"
              className="block"
            />
          </div>
        )}

        {hasAnyContent ? (
          <div className="grid md:grid-cols-3 gap-6">
            {content.transit && (
              <InfoCard icon="🚇" label="大眾運輸" body={content.transit} accent={accent} />
            )}
            {content.parking && (
              <InfoCard icon="🚗" label="停車資訊" body={content.parking} accent={accent} />
            )}
            {content.customNotes && (
              <InfoCard icon="📝" label="其他注意事項" body={content.customNotes} accent={accent} />
            )}
          </div>
        ) : (
          <p className="text-center text-ink-mute text-sm">
            交通資訊尚未填寫。
          </p>
        )}

        {primary?.venueMapUrl && !content.mapEmbedUrl && (
          <div className="text-center mt-10">
            <a
              href={primary.venueMapUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center px-6 py-2.5 rounded-lg border text-sm font-medium hover:bg-white transition-colors"
              style={{ borderColor: accent, color: accent }}
            >
              在 Google Maps 開啟 ↗
            </a>
          </div>
        )}
      </div>
    </section>
  );
}

function InfoCard({
  icon,
  label,
  body,
  accent,
}: {
  icon: string;
  label: string;
  body: string;
  accent: string;
}) {
  return (
    <div
      className="rounded-2xl bg-white border p-6 shadow-[var(--shadow-soft)]"
      style={{ borderColor: `${accent}33` }}
    >
      <div className="text-2xl mb-3">{icon}</div>
      <h3
        className="text-xs uppercase tracking-[0.3em] mb-3"
        style={{ color: accent }}
      >
        {label}
      </h3>
      <p className="text-ink leading-relaxed text-sm whitespace-pre-line">{body}</p>
    </div>
  );
}

/* =================== Album public renderer =================== */

function AlbumSectionPublic({
  title,
  content,
  accent,
}: {
  title: string;
  content: AlbumContent;
  accent: string;
}) {
  const photos = content.photos ?? [];
  return (
    <section
      id="album"
      className="py-20 sm:py-28 border-t border-line-soft"
      style={{ background: `${accent}08` }}
    >
      <div className="max-w-6xl mx-auto px-6">
        <div className="text-center mb-12">
          <p
            className="text-xs uppercase tracking-[0.35em] mb-3"
            style={{ color: accent }}
          >
            Photo Gallery
          </p>
          <h2 className="font-serif text-3xl sm:text-4xl text-ink">{title}</h2>
          {content.intro && (
            <p className="mt-4 max-w-xl mx-auto text-ink-soft leading-relaxed whitespace-pre-line">
              {content.intro}
            </p>
          )}
        </div>

        {photos.length === 0 ? (
          <p className="text-center text-ink-mute text-sm">
            相簿尚未上傳照片。
          </p>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3 sm:gap-4">
            {photos.map((p, i) => (
              <figure
                key={p.id}
                className={`group relative rounded-xl overflow-hidden border border-line-soft bg-white shadow-[var(--shadow-soft)] ${
                  i % 5 === 0 ? "md:col-span-2 md:row-span-2 aspect-square" : "aspect-square"
                }`}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={p.url}
                  alt={p.caption ?? `相簿照片 ${i + 1}`}
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
                {p.caption && (
                  <figcaption className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/60 to-transparent text-white text-xs sm:text-sm px-3 py-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    {p.caption}
                  </figcaption>
                )}
              </figure>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

function formatChineseDate(d: Date) {
  return new Intl.DateTimeFormat("zh-TW", {
    year: "numeric",
    month: "long",
    day: "numeric",
    weekday: "long",
  }).format(d);
}
