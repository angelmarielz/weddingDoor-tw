"use client";

import { useMemo, useState } from "react";
import type {
  GlossaryCategory,
  GlossaryEntry,
} from "@/lib/glossary";

type CategoryMeta = {
  key: GlossaryCategory;
  label: string;
  emoji: string;
};

/**
 * Single-island client component for the glossary page. Receives the
 * full entries array as a prop (the page is static, so this list is
 * baked into the HTML and never re-fetched). The island only owns:
 *  - the search box
 *  - the active category filter
 *  - the flip state of each card (CSS-driven via [data-flipped])
 */
export function GlossarySearch({
  entries,
  categories,
}: {
  entries: GlossaryEntry[];
  categories: CategoryMeta[];
}) {
  const [query, setQuery] = useState("");
  const [activeCat, setActiveCat] = useState<GlossaryCategory | "all">("all");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return entries.filter((e) => {
      if (activeCat !== "all" && e.category !== activeCat) return false;
      if (!q) return true;
      return (
        e.term.toLowerCase().includes(q) ||
        e.en?.toLowerCase().includes(q) ||
        e.short.toLowerCase().includes(q) ||
        e.long.toLowerCase().includes(q)
      );
    });
  }, [entries, query, activeCat]);

  const grouped = useMemo(() => {
    const map = new Map<GlossaryCategory, GlossaryEntry[]>();
    for (const e of filtered) {
      const arr = map.get(e.category) ?? [];
      arr.push(e);
      map.set(e.category, arr);
    }
    return map;
  }, [filtered]);

  return (
    <section>
      {/* Search */}
      <div className="sticky top-2 z-10 mb-4">
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="搜尋術語、英文、解釋…"
          className="w-full px-4 py-3 text-sm bg-paper border-2 border-line rounded-full focus:border-rouge focus:outline-none focus:ring-2 focus:ring-rouge-soft/50 shadow-sm placeholder:text-ink-mute"
          aria-label="搜尋術語"
        />
      </div>

      {/* Category chips */}
      <div className="flex flex-wrap gap-1.5 mb-6">
        <CategoryChip
          label="全部"
          count={entries.length}
          active={activeCat === "all"}
          onClick={() => setActiveCat("all")}
        />
        {categories.map((c) => {
          const count = entries.filter((e) => e.category === c.key).length;
          return (
            <CategoryChip
              key={c.key}
              label={`${c.emoji} ${c.label}`}
              count={count}
              active={activeCat === c.key}
              onClick={() => setActiveCat(c.key)}
            />
          );
        })}
      </div>

      {/* Empty state */}
      {filtered.length === 0 && (
        <div className="card-soft p-12 text-center text-ink-soft">
          <div className="text-4xl mb-3" aria-hidden>
            🔍
          </div>
          <p className="text-sm">沒有符合的術語。試試其他關鍵字？</p>
        </div>
      )}

      {/* Results, grouped by category for clarity */}
      <div className="space-y-8">
        {categories.map((cat) => {
          const list = grouped.get(cat.key);
          if (!list || list.length === 0) return null;
          return (
            <section key={cat.key}>
              <h2 className="font-serif text-xl text-ink mb-3 flex items-center gap-2">
                <span aria-hidden>{cat.emoji}</span>
                <span>{cat.label}</span>
                <span className="text-[12px] text-ink-soft font-normal">
                  ({list.length})
                </span>
              </h2>
              <div className="grid sm:grid-cols-2 gap-3">
                {list.map((e) => (
                  <TermCard key={e.slug} entry={e} />
                ))}
              </div>
            </section>
          );
        })}
      </div>
    </section>
  );
}

function CategoryChip({
  label,
  count,
  active,
  onClick,
}: {
  label: string;
  count: number;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={
        "text-[12px] px-2.5 py-1 rounded-full border transition-colors flex items-center gap-1 " +
        (active
          ? "bg-rouge text-white border-rouge"
          : "bg-white border-line-soft text-ink-soft hover:border-rouge/30")
      }
    >
      <span>{label}</span>
      <span className="opacity-70 tabular-nums text-[10.5px]">{count}</span>
    </button>
  );
}

function TermCard({ entry }: { entry: GlossaryEntry }) {
  const [flipped, setFlipped] = useState(false);
  return (
    <article
      id={entry.slug}
      className="scroll-mt-20"
      onClick={() => setFlipped((v) => !v)}
    >
      <div className="[perspective:1000px] h-[12.5rem] cursor-pointer">
        <div
          className="relative w-full h-full transition-transform duration-500 [transform-style:preserve-3d]"
          style={{ transform: flipped ? "rotateY(180deg)" : "none" }}
        >
          {/* Front */}
          <div className="absolute inset-0 [backface-visibility:hidden] card-soft p-4 flex flex-col">
            <div className="flex items-start justify-between mb-2">
              <div className="flex-1 min-w-0">
                <h3 className="font-serif text-lg text-ink leading-tight">
                  {entry.term}
                </h3>
                {entry.en && (
                  <p className="text-[10.5px] text-ink-mute italic mt-0.5">
                    {entry.en}
                  </p>
                )}
              </div>
              <span
                className="text-[10px] text-gold tabular-nums"
                title={`必懂程度 ${entry.essential}/5`}
              >
                {"★".repeat(entry.essential)}
                <span className="opacity-25">
                  {"★".repeat(5 - entry.essential)}
                </span>
              </span>
            </div>
            <p className="text-[13px] text-ink leading-relaxed flex-1">
              {entry.short}
            </p>
            <div className="text-[10.5px] text-ink-mute italic text-right mt-2">
              點看完整說明 ↻
            </div>
          </div>

          {/* Back */}
          <div
            className="absolute inset-0 [backface-visibility:hidden] [transform:rotateY(180deg)] card-soft p-4 flex flex-col bg-gradient-to-br from-rouge-tint/15 to-plum-soft/10"
            aria-hidden={!flipped}
          >
            <h3 className="font-medium text-sm text-rouge-deep mb-2">
              {entry.term}
            </h3>
            <p className="text-[12.5px] text-ink leading-relaxed flex-1 overflow-y-auto wd-thin-scroll pr-1">
              {entry.long}
            </p>
            {entry.tip && (
              <div className="mt-2 text-[11.5px] text-jade bg-jade-soft/40 rounded-md px-2 py-1.5 leading-snug">
                💡 {entry.tip}
              </div>
            )}
            <div className="text-[10.5px] text-ink-mute italic text-right mt-2">
              點回正面 ↻
            </div>
          </div>
        </div>
      </div>
    </article>
  );
}
