import { notFound } from "next/navigation";
import {
  getCachedPublicWebsite,
  getCachedGuestbookEntries,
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
import { Countdown } from "@/components/website/countdown";
import { PublicNav } from "@/components/website/public-nav";
import { PublicRsvpLookup } from "@/components/website/public-rsvp-lookup";
import { PublicGuestbook } from "@/components/website/public-guestbook";
import { Reveal } from "@/components/website/reveal";
import {
  SectionHeading,
  SectionDivider,
} from "@/components/website/section-heading";
import { ElderModeToggle } from "@/components/website/elder-mode-toggle";
import { getElderMode } from "@/lib/elder-mode";

interface PageProps {
  params: Promise<{ slug: string }>;
}

// Safety-net ISR. Editor actions invalidate via `revalidateTag` for
// near-instant updates, but if a tag mutation ever misses (e.g. a webhook
// that bypassed our server action), the page will rebuild within 5 min.
export const revalidate = 300;

export async function generateMetadata({ params }: PageProps) {
  const { slug } = await params;
  const data = await getCachedPublicWebsite(slug);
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
  const data = await getCachedPublicWebsite(slug);
  if (!data) notFound();

  const elderMode = await getElderMode();

  const { project, pages } = data;
  const themeColor = project.themeColor ?? "#d3577a";
  const themeStyle = (project as { themeStyle?: string | null }).themeStyle ?? "classic";

  // Fetch guestbook entries only if guestbook page is published
  const guestbookPagePublished = pages.guestbook?.isPublic ?? false;
  const guestbookEntries: GuestbookEntry[] = guestbookPagePublished
    ? await getCachedGuestbookEntries(project.id)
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
      data-elder={elderMode ? "true" : undefined}
      className={`min-h-screen bg-paper wd-theme-${themeStyle}`}
      style={
        {
          "--site-accent": themeColor,
          "--site-accent-soft": themeColor + "22",
          "--site-accent-tint": themeColor + "0d",
        } as React.CSSProperties
      }
    >
      <ElderModeToggle active={elderMode} />
      <PublicNav
        coupleLabel={coupleLabel}
        accent={themeColor}
        sections={sectionsToRender
          .filter((k) => k !== "home")
          .map((k) => ({ key: k, label: pages[k]?.title ?? PAGE_LABELS[k] }))}
      />

      {/* Preload the hero cover so the browser starts the fetch before CSS
          parses the `background-image: url(...)`. Critical for LCP because
          background-image starts loading only after the layer's style is
          resolved, costing 200–600ms vs. an early <link> hint. */}
      {project.coverPhoto && (
        <link
          rel="preload"
          as="image"
          href={project.coverPhoto}
          fetchPriority="high"
        />
      )}

      {/* ============================== Hero ============================== */}
      <section
        id="home"
        className="relative min-h-[min(95vh,780px)] flex items-center justify-center overflow-hidden"
      >
        {/* Background layer (animates with subtle ken-burns) */}
        <div
          className="absolute inset-0 wd-hero-bg"
          style={{
            backgroundImage: project.coverPhoto
              ? `linear-gradient(180deg, rgba(251,248,244,0.35) 0%, rgba(251,248,244,0.88) 100%), url("${project.coverPhoto}")`
              : `radial-gradient(at 28% 18%, ${themeColor}28, transparent 55%), radial-gradient(at 72% 82%, ${themeColor}20, transparent 60%), radial-gradient(at 50% 50%, ${themeColor}0a, transparent 70%)`,
            backgroundSize: "cover",
            backgroundPosition: "center",
          }}
          aria-hidden
        />

        <div className="relative text-center px-6 py-20 max-w-3xl wd-stagger">
          <div
            className="font-serif text-3xl sm:text-4xl mb-7 opacity-80"
            style={{ color: themeColor, animationDelay: "0ms" }}
            aria-hidden
          >
            囍
          </div>

          <p
            className="text-[10px] sm:text-xs uppercase tracking-[0.45em] mb-5"
            style={{ color: themeColor, animationDelay: "150ms" }}
          >
            We are getting married
          </p>

          <h1
            className="font-serif text-[2.2rem] sm:text-[3rem] md:text-[3.6rem] leading-[1.08] tracking-tight text-ink mb-5"
            style={{ animationDelay: "300ms" }}
          >
            {coupleA}
            <span
              className="inline-block mx-2 sm:mx-3 font-light text-[0.85em] align-middle opacity-80"
              style={{ color: themeColor }}
            >
              &amp;
            </span>
            {coupleB}
          </h1>

          {weddingEvent?.date && (
            <p
              className="text-ink-soft text-[15px] sm:text-base md:text-lg leading-relaxed tracking-wide mb-7"
              style={{ animationDelay: "450ms" }}
            >
              {formatChineseDate(weddingEvent.date)}
              {weddingEvent.venueName && (
                <>
                  <span className="mx-2 opacity-40">·</span>
                  {weddingEvent.venueName}
                </>
              )}
            </p>
          )}

          {homeContent.showCountdown !== false && weddingEvent?.date && (
            <div className="my-9" style={{ animationDelay: "600ms" }}>
              <Countdown target={weddingEvent.date} accent={themeColor} />
            </div>
          )}

          {homeContent.intro && (
            <p
              className="max-w-xl mx-auto text-ink leading-[1.95] text-[15px] sm:text-base whitespace-pre-line mb-9"
              style={{ animationDelay: "750ms" }}
            >
              {homeContent.intro}
            </p>
          )}

          <div
            className="flex flex-wrap items-center justify-center gap-3"
            style={{ animationDelay: "900ms" }}
          >
            <a
              href={publishedPages.includes("info") ? "#info" : "#home"}
              className="inline-flex items-center px-8 py-3.5 rounded-lg text-white font-medium text-[15px] tracking-wide shadow-[0_10px_22px_-10px_rgba(0,0,0,0.35)] transition-all hover:brightness-110 hover:-translate-y-0.5 active:translate-y-0"
              style={{ background: themeColor }}
            >
              {homeContent.ctaText || "查看婚禮資訊"}
            </a>
            {publishedPages.includes("rsvp") && (
              <a
                href="#rsvp"
                className="inline-flex items-center px-8 py-3.5 rounded-lg border-[1.5px] bg-white/85 backdrop-blur text-ink font-medium text-[15px] tracking-wide hover:bg-white hover:-translate-y-0.5 transition-all"
                style={{ borderColor: themeColor }}
              >
                線上回函
              </a>
            )}
          </div>
        </div>

        {/* Scroll indicator at bottom of hero */}
        {sectionsToRender.length > 1 && (
          <a
            href={`#${sectionsToRender[1]}`}
            className="absolute bottom-7 left-1/2 -translate-x-1/2 wd-scroll-indicator"
            aria-label="向下捲動"
            style={{ animationDelay: "1500ms" }}
          >
            <span
              className="block w-px h-9 mx-auto opacity-50"
              style={{ background: themeColor }}
            />
            <span
              className="block w-1.5 h-1.5 mx-auto mt-1 rounded-full"
              style={{ background: themeColor }}
            />
          </a>
        )}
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
          className="py-24 sm:py-32 border-t border-line-soft"
        >
          <div className="max-w-5xl mx-auto px-6">
            <Reveal>
              <SectionHeading
                eyebrow="Please respond"
                title={pages.rsvp?.title ?? "線上回函"}
                accent={themeColor}
              />
            </Reveal>
            <Reveal delay={120}>
              <div className="mt-12">
                <PublicRsvpLookup
                  slug={project.slug}
                  accent={themeColor}
                  intro={rsvpContent.intro}
                  closingNote={rsvpContent.closingNote}
                />
              </div>
            </Reveal>
          </div>
        </section>
      )}

      {/* ============================== Guestbook ============================== */}
      {publishedPages.includes("guestbook") && (
        <section
          id="guestbook"
          className="py-24 sm:py-32 border-t border-line-soft"
          style={{ background: `${themeColor}09` }}
        >
          <div className="max-w-5xl mx-auto px-6">
            <Reveal>
              <SectionHeading
                eyebrow="Leave a message"
                title={pages.guestbook?.title ?? "留言板"}
                accent={themeColor}
              />
            </Reveal>
            <Reveal delay={120}>
              <div className="mt-12">
                <PublicGuestbook
                  slug={project.slug}
                  accent={themeColor}
                  intro={guestbookContent.intro}
                  entries={guestbookEntries}
                />
              </div>
            </Reveal>
          </div>
        </section>
      )}

      {/* Footer */}
      <footer
        className="py-14 text-center text-xs text-ink-mute border-t border-line-soft"
        style={{ background: `${themeColor}06` }}
      >
        <div className="font-serif text-3xl mb-3 opacity-80" style={{ color: themeColor }}>
          囍
        </div>
        <p className="mb-2 font-serif text-base text-ink">{coupleLabel}</p>
        {weddingEvent?.date && (
          <p className="opacity-70 mb-3">
            {new Intl.DateTimeFormat("zh-TW", {
              year: "numeric",
              month: "long",
              day: "numeric",
            }).format(weddingEvent.date)}
          </p>
        )}
        <p className="opacity-60">用 WeddingDoor 籌備這場婚禮</p>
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
    <section
      id="story"
      className="py-24 sm:py-32 border-t border-line-soft"
    >
      <div className="max-w-5xl mx-auto px-6">
        <Reveal>
          <SectionHeading
            eyebrow="Our Story"
            title={title}
            intro={content.lead}
            accent={accent}
          />
        </Reveal>

        {content.chapters && content.chapters.length > 0 ? (
          <div className="space-y-20 sm:space-y-28 mt-20">
            {content.chapters.map((c, i) => (
              <Reveal key={c.id} delay={i * 60}>
                <article
                  className={`grid sm:grid-cols-2 gap-8 sm:gap-14 items-center ${
                    i % 2 === 1 ? "sm:[&>div:first-child]:order-2" : ""
                  }`}
                >
                  {c.photoUrl ? (
                    <div className="relative aspect-[4/5] sm:aspect-[4/5] rounded-2xl overflow-hidden shadow-[var(--shadow-soft)]">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={c.photoUrl}
                        alt={c.title || `chapter ${i + 1}`}
                        loading="lazy"
                        decoding="async"
                        fetchPriority="low"
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover transition-transform duration-[1600ms] hover:scale-[1.04]"
                      />
                    </div>
                  ) : (
                    <div
                      className="aspect-[4/5] rounded-2xl flex items-center justify-center"
                      style={{
                        background: `linear-gradient(135deg, ${accent}10, ${accent}25)`,
                      }}
                    >
                      <div
                        className="font-serif text-6xl opacity-25"
                        style={{ color: accent }}
                      >
                        {String(i + 1).padStart(2, "0")}
                      </div>
                    </div>
                  )}
                  <div>
                    <p
                      className="wd-ornament mb-4"
                      style={{ color: accent }}
                    >
                      Chapter {String(i + 1).padStart(2, "0")}
                    </p>
                    <h3 className="font-serif text-[1.8rem] sm:text-[2.2rem] leading-[1.2] tracking-tight mb-5">
                      {c.title || "（未命名段落）"}
                    </h3>
                    <p className="text-ink-soft leading-[1.95] text-[15px] sm:text-base whitespace-pre-line">
                      {c.body}
                    </p>
                  </div>
                </article>
              </Reveal>
            ))}
          </div>
        ) : (
          !content.lead && (
            <p className="text-center text-ink-mute text-sm mt-16">
              新人正在撰寫故事…
            </p>
          )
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
      className="py-24 sm:py-32 border-t border-line-soft"
      style={{ background: `${accent}08` }}
    >
      <div className="max-w-5xl mx-auto px-6">
        <Reveal>
          <SectionHeading
            eyebrow="Wedding Details"
            title={title}
            intro={content.intro}
            accent={accent}
          />
        </Reveal>

        {events.length === 0 ? (
          <p className="text-center text-ink-mute text-sm mt-12">
            活動詳情尚未公布，請洽新人。
          </p>
        ) : (
          <div className="grid md:grid-cols-2 gap-6 sm:gap-7 mt-16">
            {events.map((ev, i) => (
              <Reveal key={ev.id} delay={i * 100}>
                <EventPublicCard event={ev} accent={accent} />
              </Reveal>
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
      className="rounded-2xl bg-white border p-7 sm:p-9 shadow-[var(--shadow-soft)] h-full"
      style={{ borderColor: `${accent}26` }}
    >
      <p
        className="text-xs uppercase tracking-[0.32em] mb-4"
        style={{ color: accent }}
      >
        {eventLabel}
      </p>
      <h3 className="font-serif text-[1.7rem] sm:text-[2rem] leading-tight mb-7 tracking-tight">
        {event.title || eventLabel}
      </h3>

      <dl className="space-y-4 text-[15px]">
        {dateText && <Row label="日期" value={dateText} accent={accent} />}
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
                  className="hover:underline transition-colors"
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
            value={<span className="whitespace-pre-line">{event.notes}</span>}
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
        className="text-[11px] uppercase tracking-[0.25em] pt-1"
        style={{ color: accent }}
      >
        {label}
      </dt>
      <dd className="text-ink leading-[1.8]">{value}</dd>
    </div>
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
    content.mapEmbedUrl ||
    content.parking ||
    content.transit ||
    content.customNotes;

  return (
    <section
      id="location"
      className="py-24 sm:py-32 border-t border-line-soft"
    >
      <div className="max-w-5xl mx-auto px-6">
        <Reveal>
          <SectionHeading
            eyebrow="How to get there"
            title={title}
            accent={accent}
          />
          {primary?.venueName && (
            <p className="text-center mt-5 text-ink-soft text-[15px] leading-relaxed">
              {primary.venueName}
              {primary.venueAddress && (
                <>
                  <span className="mx-2 opacity-40">·</span>
                  {primary.venueAddress}
                </>
              )}
            </p>
          )}
        </Reveal>

        {content.mapEmbedUrl && (
          <Reveal delay={150}>
            <div className="mt-12 mb-12 rounded-2xl overflow-hidden border border-line-soft shadow-[var(--shadow-soft)] aspect-[16/9] max-w-4xl mx-auto">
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
          </Reveal>
        )}

        {hasAnyContent ? (
          <div className={`grid md:grid-cols-3 gap-5 sm:gap-6 ${content.mapEmbedUrl ? "mt-0" : "mt-16"}`}>
            {content.transit && (
              <Reveal delay={0}>
                <InfoCard
                  icon="🚇"
                  label="大眾運輸"
                  body={content.transit}
                  accent={accent}
                />
              </Reveal>
            )}
            {content.parking && (
              <Reveal delay={120}>
                <InfoCard
                  icon="🚗"
                  label="停車資訊"
                  body={content.parking}
                  accent={accent}
                />
              </Reveal>
            )}
            {content.customNotes && (
              <Reveal delay={240}>
                <InfoCard
                  icon="📝"
                  label="其他注意事項"
                  body={content.customNotes}
                  accent={accent}
                />
              </Reveal>
            )}
          </div>
        ) : (
          !content.mapEmbedUrl && (
            <p className="text-center text-ink-mute text-sm mt-12">
              交通資訊尚未填寫。
            </p>
          )
        )}

        {primary?.venueMapUrl && !content.mapEmbedUrl && (
          <Reveal delay={300}>
            <div className="text-center mt-12">
              <a
                href={primary.venueMapUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center px-7 py-3 rounded-lg border-[1.5px] text-sm font-medium hover:bg-white hover:-translate-y-0.5 transition-all"
                style={{ borderColor: accent, color: accent }}
              >
                在 Google Maps 開啟 ↗
              </a>
            </div>
          </Reveal>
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
      className="rounded-2xl bg-white border p-7 shadow-[var(--shadow-soft)] h-full transition-transform hover:-translate-y-1"
      style={{ borderColor: `${accent}26` }}
    >
      <div className="text-3xl mb-4" aria-hidden>
        {icon}
      </div>
      <h3
        className="text-[11px] uppercase tracking-[0.32em] mb-4"
        style={{ color: accent }}
      >
        {label}
      </h3>
      <p className="text-ink leading-[1.9] text-[14.5px] whitespace-pre-line">
        {body}
      </p>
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
      className="py-24 sm:py-32 border-t border-line-soft"
      style={{ background: `${accent}08` }}
    >
      <div className="max-w-6xl mx-auto px-6">
        <Reveal>
          <SectionHeading
            eyebrow="Photo Gallery"
            title={title}
            intro={content.intro}
            accent={accent}
          />
        </Reveal>

        {photos.length === 0 ? (
          <p className="text-center text-ink-mute text-sm mt-12">
            相簿尚未上傳照片。
          </p>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3 sm:gap-4 mt-14">
            {photos.map((p, i) => (
              <Reveal key={p.id} delay={(i % 6) * 60}>
                <figure
                  className={`group relative rounded-xl overflow-hidden border border-line-soft bg-white shadow-[var(--shadow-soft)] ${
                    i % 5 === 0
                      ? "md:col-span-2 md:row-span-2 aspect-square"
                      : "aspect-square"
                  }`}
                >
                  {/* External URLs (Imgur / Google Photos / etc) — bypass Next/Image
                      since the bundler can't proxy arbitrary remote hosts. Combine
                      lazy + async decode + low priority so the gallery never blocks
                      the hero / RSVP critical render path. */}
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={p.url}
                    alt={p.caption ?? `相簿照片 ${i + 1}`}
                    loading="lazy"
                    decoding="async"
                    fetchPriority="low"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover transition-transform duration-[1200ms] group-hover:scale-[1.07]"
                  />
                  {p.caption && (
                    <figcaption className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 via-black/30 to-transparent text-white text-xs sm:text-sm px-4 pt-10 pb-3 opacity-0 group-hover:opacity-100 transition-opacity duration-500">
                      {p.caption}
                    </figcaption>
                  )}
                </figure>
              </Reveal>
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
