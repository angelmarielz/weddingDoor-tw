"use client";

import { useMemo, useState, useEffect } from "react";
import {
  generateCard,
  categoryLabel,
  categoryColor,
  checkLines,
} from "@/lib/bingo-prompts";

export function BingoCard() {
  const [seed, setSeed] = useState(0);
  const [marked, setMarked] = useState<Set<number>>(new Set());

  // Stable initial seed on the client (avoids hydration mismatch).
  useEffect(() => {
    setSeed(Math.floor(Math.random() * 1_000_000));
  }, []);

  const cells = useMemo(
    () => (seed === 0 ? generateCard(1) : generateCard(seed)),
    [seed],
  );

  const lines = useMemo(() => checkLines(marked), [marked]);
  const linesCount = lines.length;

  function toggleCell(i: number) {
    if (i === 12) return; // free
    setMarked((prev) => {
      const next = new Set(prev);
      if (next.has(i)) next.delete(i);
      else next.add(i);
      return next;
    });
  }

  function reshuffle() {
    setSeed(Math.floor(Math.random() * 1_000_000));
    setMarked(new Set());
  }

  function printNow() {
    if (typeof window !== "undefined") window.print();
  }

  // Build 5x5 grid: 24 prompts + 1 FREE in center (index 12)
  const grid: ({ free: true } | { free: false; cellIdx: number; promptIdx: number })[] = [];
  let promptIdx = 0;
  for (let i = 0; i < 25; i++) {
    if (i === 12) grid.push({ free: true });
    else grid.push({ free: false, cellIdx: i, promptIdx: promptIdx++ });
  }

  return (
    <div className="card-soft p-5 sm:p-6 bg-paper-grain">
      {/* Toolbar */}
      <div className="flex items-center justify-between mb-4 print:hidden">
        <div className="text-[12px] text-ink-soft">
          連線數：
          <span className="font-semibold text-rouge tabular-nums">
            {linesCount}
          </span>
          {linesCount >= 1 && (
            <span className="ml-2 text-rouge">🎉 找新人領禮物！</span>
          )}
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={reshuffle}
            className="pill pill-rouge hover:opacity-80 cursor-pointer"
          >
            🎲 再抽一張
          </button>
          <button
            type="button"
            onClick={printNow}
            className="pill pill-plum hover:opacity-80 cursor-pointer"
          >
            🖨️ 印出來
          </button>
        </div>
      </div>

      {/* 5x5 Grid */}
      <div className="grid grid-cols-5 gap-1.5 sm:gap-2">
        {grid.map((cell, i) => {
          if (cell.free) {
            return (
              <div
                key={i}
                className="aspect-square rounded-lg bg-gradient-to-br from-rouge to-plum-deep flex items-center justify-center text-white font-serif text-2xl shadow-[var(--shadow-soft)]"
                aria-label="自由格"
              >
                ♥
              </div>
            );
          }
          const prompt = cells[cell.promptIdx];
          if (!prompt) return null;
          const isMarked = marked.has(cell.cellIdx);
          return (
            <button
              key={i}
              type="button"
              onClick={() => toggleCell(cell.cellIdx)}
              className={
                "relative aspect-square rounded-lg p-1.5 sm:p-2 text-center flex flex-col justify-center items-center transition-all cursor-pointer select-none " +
                (isMarked
                  ? "bg-rouge-tint ring-2 ring-rouge text-ink scale-[0.96]"
                  : "bg-white ring-1 ring-rouge-soft/30 hover:ring-rouge-soft hover:bg-rouge-tint/30")
              }
              aria-pressed={isMarked}
              title={prompt.detail ?? prompt.short}
            >
              <span
                className={
                  "text-[8px] sm:text-[9px] uppercase tracking-wider mb-1 " +
                  categoryColor(prompt.category)
                }
              >
                {categoryLabel(prompt.category)}
              </span>
              <span className="text-[10.5px] sm:text-[12px] leading-tight font-medium">
                {prompt.short}
              </span>
              {isMarked && (
                <span className="absolute text-rouge text-3xl sm:text-4xl pointer-events-none opacity-70">
                  ✓
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Legend */}
      <div className="flex justify-center gap-3 sm:gap-4 mt-4 text-[10.5px] flex-wrap">
        <span className="text-rouge-deep">● 找到這樣的人</span>
        <span className="text-plum-deep">● 和新人的關係</span>
        <span className="text-jade">● 做這件事</span>
      </div>
    </div>
  );
}
