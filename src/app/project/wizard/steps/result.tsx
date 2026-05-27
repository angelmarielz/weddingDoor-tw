"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import {
  calculatePersonality,
  buildPrefillPlan,
  type PersonalityKey,
  type WizardAnswers,
} from "@/lib/wizard";

/** Stable display order — used to render「No. 02 / 06」style archetype index. */
const PERSONALITY_ORDER: PersonalityKey[] = [
  "classic_traditional",
  "minimal_modern",
  "outdoor_party",
  "destination",
  "civil_intimate",
  "small_ceremony",
];

export function ResultStep({
  answers,
  guestEstimate,
  budgetEstimate,
  totalAnswered,
  totalQuestions,
  onBack,
  onRestart,
  onBuildProject,
  submitting,
  error,
}: {
  answers: WizardAnswers;
  guestEstimate: number;
  budgetEstimate: number;
  totalAnswered: number;
  totalQuestions: number;
  onBack: () => void;
  onRestart: () => void;
  onBuildProject: (extras: {
    partnerAName?: string;
    partnerBName?: string;
    ownerName?: string;
  }) => void;
  submitting: boolean;
  error: string | null;
}) {
  const personality = calculatePersonality(answers);
  const plan = buildPrefillPlan(answers);
  const [partnerAName, setPartnerAName] = useState("");
  const [partnerBName, setPartnerBName] = useState("");
  const [ownerName, setOwnerName] = useState("");

  const accent = personality.accent;
  const archetypeIndex = PERSONALITY_ORDER.indexOf(personality.key) + 1;
  const archetypeNo = String(archetypeIndex).padStart(2, "0");

  // Tone palettes for the card
  const tone = {
    rouge: {
      ring: "ring-rouge-soft/70",
      bg: "from-rouge-tint/85 via-paper to-plum-soft/35",
      band: "from-rouge via-rouge-deep to-plum",
      halo: "from-rouge-tint via-rouge-soft to-rouge-tint",
      stamp: "border-rouge/30 text-rouge-deep",
      accent: "text-rouge-deep",
      pill: "bg-rouge/8 text-rouge-deep border-rouge/20",
    },
    plum: {
      ring: "ring-plum-soft/70",
      bg: "from-plum-soft/55 via-paper to-rouge-tint/55",
      band: "from-plum via-plum-deep to-rouge",
      halo: "from-plum-soft via-rouge-tint to-plum-soft",
      stamp: "border-plum/30 text-plum-deep",
      accent: "text-plum-deep",
      pill: "bg-plum/8 text-plum-deep border-plum/20",
    },
    gold: {
      ring: "ring-gold/35",
      bg: "from-gold-soft/55 via-paper to-rouge-tint/40",
      band: "from-gold via-rouge to-plum",
      halo: "from-gold-soft via-paper-deep to-gold-soft",
      stamp: "border-gold/35 text-gold",
      accent: "text-gold",
      pill: "bg-gold/10 text-gold border-gold/25",
    },
    jade: {
      ring: "ring-jade/35",
      bg: "from-jade-soft/55 via-paper to-plum-soft/35",
      band: "from-jade via-gold to-rouge",
      halo: "from-jade-soft via-paper-deep to-jade-soft",
      stamp: "border-jade/35 text-jade",
      accent: "text-jade",
      pill: "bg-jade/10 text-jade border-jade/25",
    },
  }[accent];

  const today = new Date();
  const dateStamp = `${today.getFullYear()} · ${String(today.getMonth() + 1).padStart(2, "0")} · ${String(today.getDate()).padStart(2, "0")}`;

  return (
    <div className="animate-fade-in">
      <div className="text-center mb-7">
        <span className="text-[10.5px] uppercase tracking-[0.22em] text-ink-mute">
          測驗結果 · Wedding Personality
        </span>
        <h2 className="font-serif text-[1.6rem] sm:text-[2rem] leading-tight tracking-tight text-ink mt-2">
          你們的婚禮性格是…
        </h2>
      </div>

      {/* ─── Personality Card ─── */}
      <article
        className={cn(
          "relative rounded-[28px] border border-line/80 ring-[6px] overflow-hidden",
          "shadow-[0_24px_48px_-24px_rgba(42,35,41,0.18),0_2px_4px_rgba(42,35,41,0.04)]",
          tone.ring,
        )}
      >
        {/* Top accent band */}
        <div
          className={cn(
            "absolute top-0 inset-x-0 h-[3px] bg-gradient-to-r",
            tone.band,
          )}
        />
        {/* Bottom accent band */}
        <div
          className={cn(
            "absolute bottom-0 inset-x-0 h-[3px] bg-gradient-to-r",
            tone.band,
          )}
        />
        {/* Soft tonal background */}
        <div
          className={cn(
            "absolute inset-0 bg-gradient-to-br opacity-90 pointer-events-none",
            tone.bg,
          )}
        />
        {/* Paper texture wash (extremely subtle) */}
        <div
          className="absolute inset-0 opacity-[0.04] pointer-events-none mix-blend-multiply"
          style={{
            backgroundImage:
              "radial-gradient(circle at 30% 20%, rgba(42,35,41,0.6) 0%, transparent 50%), radial-gradient(circle at 70% 80%, rgba(42,35,41,0.4) 0%, transparent 45%)",
          }}
        />

        {/* Corner ornaments */}
        <CornerOrnament className={cn("top-4 left-4", tone.accent)} />
        <CornerOrnament
          className={cn("top-4 right-4 rotate-90", tone.accent)}
        />
        <CornerOrnament
          className={cn("bottom-4 left-4 -rotate-90", tone.accent)}
        />
        <CornerOrnament
          className={cn("bottom-4 right-4 rotate-180", tone.accent)}
        />

        <div className="relative px-6 sm:px-10 pt-9 pb-7 sm:pt-12 sm:pb-9">
          {/* ─ Header row: archetype number + label ─ */}
          <div className="flex items-center justify-between mb-7">
            <div
              className={cn(
                "inline-flex items-center gap-2 px-2.5 py-1 rounded-full border bg-white/60 backdrop-blur",
                tone.stamp,
              )}
            >
              <span className="text-[9px] uppercase tracking-[0.2em] font-medium">
                Archetype
              </span>
              <span className="text-[11px] font-serif tabular-nums">
                № {archetypeNo} / 06
              </span>
            </div>
            <div className="text-[9px] uppercase tracking-[0.22em] text-ink-mute font-medium">
              WeddingDoor
            </div>
          </div>

          {/* ─ Emoji halo + Title ─ */}
          <div className="text-center mb-6">
            <div className="relative inline-flex items-center justify-center mb-4">
              <div
                className={cn(
                  "absolute inset-0 -m-2 rounded-full blur-xl opacity-70 bg-gradient-to-br",
                  tone.halo,
                )}
                aria-hidden
              />
              <div
                className={cn(
                  "relative w-24 h-24 sm:w-28 sm:h-28 rounded-full bg-white/75 backdrop-blur",
                  "ring-1 ring-line border border-white/80 shadow-[var(--shadow-soft)]",
                  "flex items-center justify-center text-[3.6rem] sm:text-[4rem] leading-none",
                )}
              >
                <span aria-hidden>{personality.emoji}</span>
              </div>
            </div>
            <h3 className="font-serif text-[2rem] sm:text-[2.4rem] leading-[1.1] text-ink tracking-tight">
              {personality.title}
            </h3>
            <FloralDivider className={tone.accent} />
            <p className="text-[13.5px] sm:text-[14px] text-ink-soft leading-[1.7] max-w-md mx-auto">
              {personality.blurb}
            </p>
          </div>

          {/* ─ Stats row (no boxes — clean editorial layout) ─ */}
          <div className="relative bg-white/55 backdrop-blur rounded-2xl border border-line-soft px-3 sm:px-5 py-4 mb-5">
            <div className="grid grid-cols-3 divide-x divide-line/70">
              <StatCol
                label="建議籌備"
                value={`${personality.prepMonths.min}–${personality.prepMonths.max}`}
                unit="個月"
                tone={tone.accent}
              />
              <StatCol
                label="預算區間"
                value={`${Math.round(personality.budgetTwd.min / 10000)}–${Math.round(personality.budgetTwd.max / 10000)}`}
                unit="萬"
                tone={tone.accent}
              />
              <StatCol
                label="預估賓客"
                value={String(guestEstimate)}
                unit="人"
                tone={tone.accent}
              />
            </div>
          </div>

          {/* ─ Top 3 watchouts ─ */}
          <div
            className={cn(
              "relative rounded-2xl border bg-white/55 backdrop-blur px-5 py-4",
              "border-line-soft",
            )}
          >
            <div className="flex items-center justify-between mb-3">
              <div
                className={cn(
                  "inline-flex items-center gap-1.5 text-[10.5px] uppercase tracking-[0.18em] font-medium",
                  tone.accent,
                )}
              >
                <span aria-hidden>⚠</span>
                <span>Top 3 容易踩雷</span>
              </div>
              <span className="text-[9.5px] uppercase tracking-[0.2em] text-ink-mute">
                先看這些
              </span>
            </div>
            <ol className="space-y-2">
              {personality.watchouts.map((w, i) => (
                <li
                  key={w}
                  className="text-[13px] text-ink leading-snug flex items-start gap-3"
                >
                  <span
                    className={cn(
                      "flex-shrink-0 w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-serif tabular-nums font-semibold mt-0.5",
                      "bg-white border",
                      tone.stamp,
                    )}
                  >
                    {i + 1}
                  </span>
                  <span className="pt-px">{w}</span>
                </li>
              ))}
            </ol>
          </div>

          {/* ─ Footer signature ─ */}
          <div className="mt-6 pt-4 border-t border-line/60 flex items-center justify-between flex-wrap gap-2">
            <span className="text-[10px] uppercase tracking-[0.22em] text-ink-mute font-medium">
              Issued · {dateStamp}
            </span>
            <span
              className={cn(
                "text-[10px] uppercase tracking-[0.18em] font-medium",
                tone.accent,
              )}
            >
              ✦ WeddingDoor.tw ✦
            </span>
          </div>
        </div>
      </article>

      {/* What we'll prefill */}
      <div className="mt-6 mb-7 card-soft p-4 sm:p-5">
        <div className="flex items-center gap-2 mb-3">
          <span className="w-6 h-6 rounded-md bg-jade-soft text-jade text-sm flex items-center justify-center">
            ✦
          </span>
          <h3 className="font-medium text-ink">幫你預填的內容</h3>
        </div>
        <ul className="grid sm:grid-cols-2 gap-1.5 text-[12.5px] text-ink-soft">
          <li>📅 {plan.events.length} 個婚禮事件</li>
          <li>💰 {plan.budget.length} 項預算分類（含建議金額）</li>
          <li>✅ 標準清單 + {plan.checklist.length} 條針對性提醒</li>
          <li>📝 性格卡備忘錄（可隨時刪除）</li>
          {plan.weddingDate && (
            <li>
              📆 婚期：
              {plan.weddingDate.toLocaleDateString("zh-TW", {
                year: "numeric",
                month: "2-digit",
                day: "2-digit",
              })}
            </li>
          )}
          {answers.city && <li>📍 地區：{answers.city as string}</li>}
        </ul>
        <p className="text-[11px] text-ink-mute mt-3">
          所有內容都可以在專案裡編輯、刪除或重排。
        </p>
      </div>

      {/* Couple names */}
      <div className="card-soft p-5 sm:p-6 mb-6">
        <h3 className="font-medium text-ink mb-1">幫專案取個名字（可選）</h3>
        <p className="text-[12px] text-ink-soft mb-4">
          填新人姓名讓畫面更有溫度，不填也 OK，之後可以再改。
        </p>
        <div className="grid sm:grid-cols-2 gap-3">
          <div>
            <Label htmlFor="partnerA">新娘（或一方）</Label>
            <Input
              id="partnerA"
              value={partnerAName}
              onChange={(e) => setPartnerAName(e.target.value)}
              placeholder="例：陳雅婷"
              maxLength={60}
            />
          </div>
          <div>
            <Label htmlFor="partnerB">新郎（或另一方）</Label>
            <Input
              id="partnerB"
              value={partnerBName}
              onChange={(e) => setPartnerBName(e.target.value)}
              placeholder="例：林明洋"
              maxLength={60}
            />
          </div>
        </div>
        <div className="mt-3">
          <Label htmlFor="ownerName">你怎麼稱呼自己？</Label>
          <Input
            id="ownerName"
            value={ownerName}
            onChange={(e) => setOwnerName(e.target.value)}
            placeholder="例：新娘、媽媽、新祕…"
            maxLength={40}
          />
        </div>
      </div>

      {error && (
        <div className="p-3 rounded-md bg-rouge/10 border border-rouge/30 text-rouge text-sm mb-4">
          {error}
        </div>
      )}

      {/* Actions */}
      <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
        <button
          type="button"
          onClick={onRestart}
          className="text-[12.5px] text-ink-soft hover:text-rouge text-center sm:text-left"
        >
          🔄 重新測一次
        </button>
        <div className="flex gap-3 justify-end">
          <Button variant="ghost" size="md" onClick={onBack}>
            ← 看一下答案
          </Button>
          <Button
            size="lg"
            onClick={() =>
              onBuildProject({ partnerAName, partnerBName, ownerName })
            }
            disabled={submitting}
            className="min-w-[160px]"
          >
            {submitting ? "建立中…" : "建立我的婚禮空間"}
          </Button>
        </div>
      </div>

      <p className="text-center text-[11px] text-ink-mute mt-5">
        共回答 {totalAnswered} / {totalQuestions} 題
        <span className="mx-2">・</span>
        匿名建立，連結就是憑證
      </p>
    </div>
  );
}

/* ─── Decorative sub-components ────────────────────────────── */

function StatCol({
  label,
  value,
  unit,
  tone,
}: {
  label: string;
  value: string;
  unit: string;
  tone: string;
}) {
  return (
    <div className="text-center px-2">
      <div className="text-[9.5px] uppercase tracking-[0.18em] text-ink-mute mb-1.5 font-medium">
        {label}
      </div>
      <div className="flex items-baseline justify-center gap-1">
        <span
          className={cn(
            "font-serif text-[1.5rem] sm:text-[1.7rem] leading-none tabular-nums tracking-tight",
            tone,
          )}
        >
          {value}
        </span>
        <span className="text-[10.5px] text-ink-soft">{unit}</span>
      </div>
    </div>
  );
}

function FloralDivider({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        "flex items-center justify-center gap-3 my-4 opacity-70",
        className,
      )}
      aria-hidden
    >
      <span className="h-px w-12 bg-current" />
      <span className="text-[10px]">✦</span>
      <span className="h-px w-12 bg-current" />
    </div>
  );
}

function CornerOrnament({ className }: { className?: string }) {
  // Small L-shaped corner bracket, evokes a printed card frame.
  return (
    <svg
      className={cn("absolute w-5 h-5 opacity-50", className)}
      viewBox="0 0 20 20"
      fill="none"
      aria-hidden
    >
      <path
        d="M2 8V2H8"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeLinecap="round"
      />
      <circle cx="2" cy="2" r="1" fill="currentColor" />
    </svg>
  );
}
