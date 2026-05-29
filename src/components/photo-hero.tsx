import { photoSrc, photoAttribution } from "@/lib/photo-credit";
import type { PhotoCredit } from "@/lib/photo-credit";

/**
 * Hero photo with bottom-corner attribution.
 *
 * Use on /learn/diamond/shape/[shape], /dress-style/result, /floral-style/result
 * — pages where a single hero image helps users picture the topic.
 *
 * Renders nothing if `credit` is undefined — graceful degradation.
 */
export function PhotoHero({
  credit,
  alt,
  width = 1200,
  aspectRatio = "16 / 10",
  className = "",
}: {
  credit: PhotoCredit | undefined;
  alt: string;
  width?: number;
  /** CSS aspect-ratio (e.g. "16 / 10", "4 / 5", "1 / 1") */
  aspectRatio?: string;
  className?: string;
}) {
  const src = photoSrc(credit, width);
  const attribution = photoAttribution(credit);
  if (!src || !credit) return null;

  return (
    <figure
      className={
        "relative overflow-hidden rounded-2xl ring-1 ring-line-soft shadow-[var(--shadow-soft)] " +
        className
      }
      style={{ aspectRatio }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={src}
        alt={alt}
        className="w-full h-full object-cover"
        loading="lazy"
      />
      {attribution && (
        <figcaption className="absolute bottom-2 right-2 text-[10px] px-2 py-1 rounded-full bg-black/45 text-white backdrop-blur-sm">
          {credit.profileUrl ? (
            <a
              href={credit.profileUrl}
              target="_blank"
              rel="noopener noreferrer nofollow"
              className="hover:underline"
            >
              {attribution}
            </a>
          ) : (
            attribution
          )}
        </figcaption>
      )}
    </figure>
  );
}

/**
 * Smaller inline thumbnail variant — for grid cards.
 * Same image source + attribution rules.
 */
export function PhotoThumb({
  credit,
  alt,
  width = 600,
  aspectRatio = "4 / 5",
  className = "",
}: {
  credit: PhotoCredit | undefined;
  alt: string;
  width?: number;
  aspectRatio?: string;
  className?: string;
}) {
  const src = photoSrc(credit, width);
  if (!src) return null;
  return (
    <div
      className={
        "relative overflow-hidden rounded-lg ring-1 ring-line-soft " + className
      }
      style={{ aspectRatio }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={src}
        alt={alt}
        className="w-full h-full object-cover"
        loading="lazy"
      />
    </div>
  );
}
