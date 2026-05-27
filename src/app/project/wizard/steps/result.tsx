"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import {
  calculatePersonality,
  buildPrefillPlan,
  type WizardAnswers,
} from "@/lib/wizard";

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
  const toneRing = {
    rouge: "ring-rouge-soft/60",
    plum: "ring-plum-soft/60",
    gold: "ring-gold/30",
    jade: "ring-jade/30",
  }[accent];
  const toneBg = {
    rouge: "from-rouge-tint via-paper-deep/40 to-plum-soft/40",
    plum: "from-plum-soft/40 via-paper-deep/40 to-rouge-tint",
    gold: "from-gold-soft/50 via-paper-deep/40 to-rouge-tint",
    jade: "from-jade-soft/50 via-paper-deep/40 to-plum-soft/40",
  }[accent];

  return (
    <div className="animate-fade-in">
      <div className="text-center mb-6">
        <span className="text-[10.5px] uppercase tracking-[0.22em] text-ink-mute">
          測驗結果 · Wedding Personality
        </span>
        <h2 className="font-serif text-[1.6rem] sm:text-[2rem] leading-tight tracking-tight text-ink mt-2">
          你們的婚禮性格是…
        </h2>
      </div>

      {/* Personality Card */}
      <div
        className={cn(
          "relative rounded-3xl border border-line ring-4 p-7 sm:p-9 overflow-hidden",
          toneRing,
        )}
      >
        <div
          className={cn(
            "absolute inset-0 bg-gradient-to-br opacity-80 pointer-events-none",
            toneBg,
          )}
        />
        <div className="relative text-center">
          <div className="text-6xl mb-3 leading-none" aria-hidden>
            {personality.emoji}
          </div>
          <h3 className="font-serif text-[1.8rem] sm:text-[2.2rem] leading-tight text-ink mb-3">
            {personality.title}
          </h3>
          <p className="text-[14px] text-ink-soft leading-relaxed max-w-md mx-auto mb-5">
            {personality.blurb}
          </p>

          <div className="grid grid-cols-3 gap-3 max-w-md mx-auto mb-5">
            <div className="bg-white/60 backdrop-blur rounded-xl px-2.5 py-2.5 border border-line-soft">
              <div className="text-[10px] uppercase tracking-wider text-ink-mute mb-1">
                建議籌備
              </div>
              <div className="text-[14px] font-medium text-ink leading-tight">
                {personality.prepMonths.min}-{personality.prepMonths.max}{" "}
                <span className="text-[11px] text-ink-soft">個月</span>
              </div>
            </div>
            <div className="bg-white/60 backdrop-blur rounded-xl px-2.5 py-2.5 border border-line-soft">
              <div className="text-[10px] uppercase tracking-wider text-ink-mute mb-1">
                預算區間
              </div>
              <div className="text-[14px] font-medium text-ink leading-tight tabular-nums">
                {(personality.budgetTwd.min / 10000).toFixed(0)}-
                {(personality.budgetTwd.max / 10000).toFixed(0)}
                <span className="text-[11px] text-ink-soft">萬</span>
              </div>
            </div>
            <div className="bg-white/60 backdrop-blur rounded-xl px-2.5 py-2.5 border border-line-soft">
              <div className="text-[10px] uppercase tracking-wider text-ink-mute mb-1">
                預估賓客
              </div>
              <div className="text-[14px] font-medium text-ink leading-tight tabular-nums">
                {guestEstimate}{" "}
                <span className="text-[11px] text-ink-soft">人</span>
              </div>
            </div>
          </div>

          <div className="text-left bg-white/55 backdrop-blur rounded-xl px-4 py-3 border border-line-soft">
            <div className="text-[10.5px] uppercase tracking-wider text-ink-mute mb-2">
              ⚠ Top 3 容易踩雷的事
            </div>
            <ol className="space-y-1.5">
              {personality.watchouts.map((w, i) => (
                <li
                  key={w}
                  className="text-[12.5px] text-ink leading-relaxed flex items-start gap-2"
                >
                  <span className="text-rouge font-medium tabular-nums">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <span>{w}</span>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>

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
