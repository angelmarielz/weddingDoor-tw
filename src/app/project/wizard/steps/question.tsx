"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { categoryLabel, type Question } from "@/lib/wizard";
import { getLunarInfo, weddingVerdict } from "@/lib/lunar";

export function QuestionStep({
  question,
  value,
  onChange,
  onNext,
  onBack,
  isFirst,
  isLast,
  currentNumber,
  totalNumber,
}: {
  question: Question;
  value: string | string[] | undefined;
  onChange: (v: string | string[]) => void;
  onNext: () => void;
  onBack: () => void;
  isFirst: boolean;
  isLast: boolean;
  currentNumber: number;
  totalNumber: number;
}) {
  const [showWhy, setShowWhy] = useState(false);
  const [showUncertain, setShowUncertain] = useState(false);

  const hasAnswer = (() => {
    if (value == null) return false;
    if (Array.isArray(value)) return value.length > 0;
    return String(value).trim().length > 0;
  })();

  function toggleMulti(v: string) {
    const arr = Array.isArray(value) ? [...value] : [];
    if (arr.includes(v)) {
      onChange(arr.filter((x) => x !== v));
    } else {
      onChange([...arr, v]);
    }
  }

  return (
    <div className="animate-fade-in">
      {/* Category eyebrow */}
      <div className="text-center mb-2">
        <span className="inline-flex items-center gap-2 text-[10.5px] uppercase tracking-[0.22em] text-ink-mute">
          <span className="w-1 h-1 rounded-full bg-rouge" />
          {categoryLabel(question.category)}
          <span className="text-ink-mute mx-1">·</span>
          Q{currentNumber} / {totalNumber}
        </span>
      </div>

      {/* Prompt */}
      <h2 className="text-center font-serif text-[1.75rem] sm:text-[2.25rem] leading-tight tracking-tight text-ink mb-3 mt-3">
        {question.prompt}
      </h2>
      {question.sub && (
        <p className="text-center text-[14px] text-ink-soft mb-2 leading-relaxed">
          {question.sub}
        </p>
      )}

      {/* Why we ask */}
      <div className="text-center mb-7">
        <button
          type="button"
          onClick={() => setShowWhy(!showWhy)}
          className="text-[11.5px] text-ink-mute hover:text-rouge transition-colors inline-flex items-center gap-1"
        >
          <span aria-hidden>💡</span>
          {showWhy ? "收起" : "為什麼問這個？"}
        </button>
        {showWhy && (
          <div className="mt-2 mx-auto max-w-md text-[12px] text-ink-soft bg-paper-deep/50 border border-line-soft rounded-lg px-3 py-2 leading-relaxed">
            {question.why}
          </div>
        )}
      </div>

      {/* Answer area */}
      <div className="mb-6">
        {question.kind === "single" && question.options && (
          <div className="grid sm:grid-cols-2 gap-3">
            {question.options.map((opt) => (
              <button
                key={opt.value}
                type="button"
                onClick={() => onChange(opt.value)}
                className={cn(
                  "text-left rounded-2xl border-2 px-4 py-3 sm:py-3.5 transition-all duration-150 group",
                  value === opt.value
                    ? "border-rouge bg-rouge-tint/60 shadow-[var(--shadow-soft)]"
                    : "border-line hover:border-rouge-soft hover:bg-paper-deep/30",
                )}
              >
                <div className="flex items-start gap-3">
                  {opt.icon && (
                    <span
                      className="text-2xl flex-shrink-0 leading-none mt-0.5"
                      aria-hidden
                    >
                      {opt.icon}
                    </span>
                  )}
                  <div className="min-w-0 flex-1">
                    <div
                      className={cn(
                        "font-medium text-[15px]",
                        value === opt.value ? "text-rouge-deep" : "text-ink",
                      )}
                    >
                      {opt.label}
                    </div>
                    {opt.hint && (
                      <div className="text-[12px] text-ink-soft mt-0.5 leading-snug">
                        {opt.hint}
                      </div>
                    )}
                  </div>
                </div>
              </button>
            ))}
          </div>
        )}

        {question.kind === "multi" && question.options && (
          <div className="grid sm:grid-cols-2 gap-3">
            {question.options.map((opt) => {
              const arr = Array.isArray(value) ? value : [];
              const checked = arr.includes(opt.value);
              return (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => toggleMulti(opt.value)}
                  className={cn(
                    "text-left rounded-2xl border-2 px-4 py-3 transition-all duration-150",
                    checked
                      ? "border-rouge bg-rouge-tint/60 shadow-[var(--shadow-soft)]"
                      : "border-line hover:border-rouge-soft hover:bg-paper-deep/30",
                  )}
                >
                  <div className="flex items-center gap-3">
                    <span
                      className={cn(
                        "flex-shrink-0 w-5 h-5 rounded-md border-2 flex items-center justify-center transition-colors",
                        checked
                          ? "border-rouge bg-rouge text-paper"
                          : "border-line",
                      )}
                      aria-hidden
                    >
                      {checked && (
                        <svg
                          width="12"
                          height="12"
                          viewBox="0 0 12 12"
                          fill="none"
                        >
                          <path
                            d="M2.5 6L5 8.5L9.5 3.5"
                            stroke="currentColor"
                            strokeWidth="1.8"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                        </svg>
                      )}
                    </span>
                    {opt.icon && (
                      <span className="text-xl" aria-hidden>
                        {opt.icon}
                      </span>
                    )}
                    <span
                      className={cn(
                        "font-medium text-[14.5px]",
                        checked ? "text-rouge-deep" : "text-ink",
                      )}
                    >
                      {opt.label}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        )}

        {question.kind === "date" && (
          <div className="max-w-sm mx-auto">
            <input
              type="date"
              value={(value as string) ?? ""}
              onChange={(e) => onChange(e.target.value)}
              className="w-full text-center text-2xl py-4 px-4 rounded-2xl border-2 border-line focus:border-rouge focus:outline-none bg-paper"
            />
            <LunarHint dateStr={(value as string) ?? ""} />
            <div className="text-center mt-3">
              <button
                type="button"
                onClick={() => onChange("")}
                className="text-[12px] text-ink-soft hover:text-rouge"
              >
                還沒決定，跳過 →
              </button>
              <span className="text-[12px] text-ink-mute mx-2">·</span>
              <a
                href="/reference/wedding-dates"
                target="_blank"
                rel="noreferrer"
                className="text-[12px] text-rouge hover:underline"
              >
                ✦ 看農民曆好日子
              </a>
            </div>
          </div>
        )}

        {question.kind === "city" && question.options && (
          <div className="max-w-md mx-auto">
            <select
              value={(value as string) ?? ""}
              onChange={(e) => onChange(e.target.value)}
              className="w-full text-lg py-3 px-4 rounded-2xl border-2 border-line focus:border-rouge focus:outline-none bg-paper"
            >
              <option value="">— 選擇縣市 —</option>
              {question.options.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>
        )}

        {question.kind === "number" && (
          <div className="max-w-sm mx-auto">
            <input
              type="number"
              value={(value as string) ?? ""}
              onChange={(e) => onChange(e.target.value)}
              placeholder={question.placeholder}
              className="w-full text-center text-2xl py-4 px-4 rounded-2xl border-2 border-line focus:border-rouge focus:outline-none bg-paper"
            />
          </div>
        )}
      </div>

      {/* Uncertain helper */}
      {question.uncertainHelp && (
        <div className="text-center mb-7">
          <button
            type="button"
            onClick={() => setShowUncertain(!showUncertain)}
            className="text-[12.5px] text-ink-mute hover:text-rouge inline-flex items-center gap-1"
          >
            <span aria-hidden>🤔</span>
            還不確定？{showUncertain ? "收起" : "看建議"}
          </button>
          {showUncertain && (
            <div className="mt-3 mx-auto max-w-md text-left bg-gold-soft/40 border border-gold/30 rounded-xl p-3.5">
              <div className="text-[12.5px] font-medium text-gold mb-1">
                {question.uncertainHelp.title}
              </div>
              <p className="text-[12.5px] text-ink-soft leading-relaxed">
                {question.uncertainHelp.body}
              </p>
            </div>
          )}
        </div>
      )}

      {/* Navigation */}
      <div className="flex items-center justify-between gap-3 max-w-md mx-auto">
        <Button
          variant="ghost"
          size="md"
          onClick={onBack}
        >
          {isFirst ? "回主畫面" : "← 上一題"}
        </Button>
        <Button
          size="lg"
          onClick={onNext}
          disabled={!hasAnswer && question.kind !== "date"}
          className="min-w-[120px]"
        >
          {isLast ? "看結果 ✦" : "下一題 →"}
        </Button>
      </div>
    </div>
  );
}

/* ─── Lunar info hint shown under the date picker ──────────── */
function LunarHint({ dateStr }: { dateStr: string }) {
  if (!dateStr) return null;
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return null;
  const info = getLunarInfo(d);
  const v = weddingVerdict(info);
  const verdictClass =
    v.tone === "jade"
      ? "bg-jade-soft/70 text-jade border-jade/30"
      : v.tone === "rouge"
        ? "bg-rouge-soft text-rouge-deep border-rouge/30"
        : "bg-paper-deep text-ink-soft border-line-soft";
  return (
    <div className="mt-3 rounded-xl border border-line-soft bg-white/70 backdrop-blur px-3 py-2.5 text-[12px] text-ink-soft">
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <span>
          農曆 <strong className="text-ink">{info.lunarShort}</strong>
          {info.chongAnimal && (
            <>
              {" · 沖"}
              <strong className="text-rouge-deep">{info.chongAnimal}</strong>
            </>
          )}
        </span>
        <span className={"text-[10.5px] uppercase tracking-wider px-1.5 py-0.5 rounded-full border " + verdictClass}>
          {v.text}
        </span>
      </div>
      {info.festivals.length > 0 && (
        <div className="text-[11px] text-gold mt-1">
          ✦ {info.festivals.join(" · ")}
        </div>
      )}
      <div className="text-[10.5px] text-ink-mute mt-1.5">
        系統提供農民曆參考，不代替家族決議。
      </div>
    </div>
  );
}
