import type { Personality } from "@/lib/wizard";
import { cn } from "@/lib/utils";
import { PersonalityShareButton } from "./personality-share-button";

/**
 * Slim banner shown at the top of the project dashboard when the project
 * was created via the wedding personality wizard. Acts as a reminder of
 * the chosen archetype + click-to-expand notes.
 */
export function PersonalityBanner({
  personality,
  fresh,
  viewToken,
}: {
  personality: Personality;
  fresh: boolean;
  viewToken: string | null;
}) {
  const accent = personality.accent;
  const toneBg = {
    rouge: "from-rouge-tint/70 to-plum-soft/40",
    plum: "from-plum-soft/70 to-rouge-tint/40",
    gold: "from-gold-soft/70 to-rouge-tint/40",
    jade: "from-jade-soft/70 to-plum-soft/40",
  }[accent];
  const toneRing = {
    rouge: "ring-rouge-soft",
    plum: "ring-plum-soft",
    gold: "ring-gold/30",
    jade: "ring-jade/30",
  }[accent];

  return (
    <section
      className={cn(
        "relative rounded-2xl border border-line ring-1 p-4 sm:p-5 overflow-hidden",
        toneRing,
      )}
    >
      <div
        className={cn(
          "absolute inset-0 bg-gradient-to-br opacity-80 pointer-events-none",
          toneBg,
        )}
      />
      <div className="relative flex items-center gap-4">
        <div
          className="flex-shrink-0 w-14 h-14 rounded-xl bg-white/70 backdrop-blur border border-line-soft flex items-center justify-center text-3xl shadow-[var(--shadow-soft)]"
          aria-hidden
        >
          {personality.emoji}
        </div>
        <div className="flex-1 min-w-0">
          <div className="text-[10.5px] uppercase tracking-[0.22em] text-ink-mute">
            {fresh ? "✦ 剛剛測出來" : "Wedding personality"}
          </div>
          <div className="font-serif text-xl text-ink leading-tight mt-0.5 truncate">
            {personality.title}
          </div>
          <div className="text-[12px] text-ink-soft mt-0.5 leading-snug">
            建議籌備 {personality.prepMonths.min}-{personality.prepMonths.max}{" "}
            個月 ・ 預算 {(personality.budgetTwd.min / 10000).toFixed(0)}-
            {(personality.budgetTwd.max / 10000).toFixed(0)} 萬
          </div>
        </div>
        <div className="hidden sm:flex items-center gap-1.5 flex-shrink-0">
          {personality.watchouts.slice(0, 2).map((w) => (
            <span
              key={w}
              className="px-2 py-1 rounded-full bg-white/60 backdrop-blur border border-line-soft text-[11px] text-ink"
            >
              ⚠ {w}
            </span>
          ))}
        </div>
        {viewToken && <PersonalityShareButton viewToken={viewToken} />}
      </div>
    </section>
  );
}
