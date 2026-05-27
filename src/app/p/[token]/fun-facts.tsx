"use client";

import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { dismissFunFactsAction, saveFunFactsAction } from "./fun-facts-actions";

interface Question {
  key: string;
  emoji: string;
  prompt: string;
  placeholder?: string;
}

const QUESTIONS: Question[] = [
  {
    key: "whoFirstSaid",
    emoji: "💗",
    prompt: "你們是誰先說「喜歡」的？",
    placeholder: "新娘 / 新郎 / 同時 / 還沒人說 …",
  },
  {
    key: "proposalSpot",
    emoji: "💍",
    prompt: "求婚（或決定要結婚）的那一刻在哪裡？",
    placeholder: "海邊？沙發上？路口的早餐店？",
  },
  {
    key: "firstMoment",
    emoji: "✨",
    prompt: "對方第一次讓你心動的瞬間？",
    placeholder: "可以很小的事情",
  },
  {
    key: "nickname",
    emoji: "🥨",
    prompt: "你們的暗號 / 黏黏稱呼是？",
    placeholder: "外人聽不懂的最棒",
  },
  {
    key: "theirSong",
    emoji: "🎵",
    prompt: "用一首歌形容你們，是？",
    placeholder: "歌名 + 歌手",
  },
];

/**
 * First-time sweet-question modal. Shows once when funFactsData is null.
 * Skippable, optional. Saved answers used for cute trivia card later.
 */
export function FunFactsModal({
  token,
  open,
}: {
  token: string;
  open: boolean;
}) {
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [done, setDone] = useState(false);
  const [pending, start] = useTransition();

  if (!open && !done) return null;
  if (done) return null;

  const q = QUESTIONS[step];
  const isLast = step === QUESTIONS.length - 1;

  function next() {
    if (isLast) submit();
    else setStep(step + 1);
  }
  function back() {
    if (step > 0) setStep(step - 1);
  }
  function submit() {
    start(async () => {
      await saveFunFactsAction(token, answers);
      setDone(true);
    });
  }
  function skip() {
    start(async () => {
      await dismissFunFactsAction(token);
      setDone(true);
    });
  }

  return (
    <div
      role="dialog"
      aria-modal
      className="fixed inset-0 z-50 flex items-center justify-center p-4 animate-fade-in"
    >
      <div className="absolute inset-0 bg-ink/30 backdrop-blur-sm" />
      <div className="relative max-w-md w-full rounded-3xl bg-paper border border-rouge-soft ring-4 ring-rouge-soft/40 shadow-2xl px-6 py-7 sm:px-8">
        <div className="flex items-center justify-between mb-4">
          <span className="text-[10px] uppercase tracking-[0.22em] text-rouge font-medium">
            ✦ 你們的小事
          </span>
          <span className="text-[10.5px] text-ink-soft tabular-nums">
            {step + 1} / {QUESTIONS.length}
          </span>
        </div>

        <div className="h-1 w-full bg-paper-deep rounded-full mb-5">
          <div
            className="h-full bg-rouge transition-all rounded-full"
            style={{ width: `${((step + 1) / QUESTIONS.length) * 100}%` }}
          />
        </div>

        <div className="text-center mb-5">
          <div className="text-5xl mb-3 leading-none" aria-hidden>
            {q.emoji}
          </div>
          <h3 className="font-serif text-xl text-ink leading-snug">
            {q.prompt}
          </h3>
          <p className="text-[11px] text-ink-mute mt-2">
            這些之後會做成一張可愛的小卡，給你們留念。可以隨時跳過。
          </p>
        </div>

        <div className="mb-4">
          <Label htmlFor={`q-${q.key}`} className="text-xs sr-only">
            {q.prompt}
          </Label>
          <Input
            id={`q-${q.key}`}
            value={answers[q.key] ?? ""}
            onChange={(e) =>
              setAnswers({ ...answers, [q.key]: e.target.value })
            }
            placeholder={q.placeholder}
            maxLength={280}
            autoFocus
          />
        </div>

        <div className="flex items-center justify-between gap-2 flex-wrap">
          <button
            type="button"
            onClick={skip}
            disabled={pending}
            className="text-[12px] text-ink-soft hover:text-rouge"
          >
            略過全部
          </button>
          <div className="flex items-center gap-2">
            {step > 0 && (
              <Button
                variant="ghost"
                size="sm"
                onClick={back}
                disabled={pending}
              >
                ← 上一題
              </Button>
            )}
            <Button size="sm" onClick={next} disabled={pending}>
              {pending ? "存…" : isLast ? "✦ 完成" : "下一題"}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * Compact display of saved fun facts on the dashboard. Single soft row.
 */
export function FunFactsRibbon({
  answers,
}: {
  answers: Record<string, string> | null;
}) {
  if (!answers) return null;
  const filtered = Object.entries(answers).filter(([k, v]) => k !== "_dismissed" && v);
  if (filtered.length === 0) return null;

  const QMAP = Object.fromEntries(QUESTIONS.map((q) => [q.key, q]));

  return (
    <div className="card-soft px-4 py-3">
      <div className="flex items-center gap-2 mb-2">
        <span className="text-[10px] uppercase tracking-[0.22em] text-rouge font-medium">
          ✦ 你們的小事
        </span>
      </div>
      <ul className="grid sm:grid-cols-2 gap-2">
        {filtered.map(([k, v]) => {
          const q = QMAP[k];
          if (!q) return null;
          return (
            <li key={k} className="text-[12.5px] text-ink leading-relaxed">
              <span className="mr-1.5" aria-hidden>{q.emoji}</span>
              <span className="text-ink-soft mr-1.5">
                {q.prompt.replace(/[？]$/, "")}
              </span>
              <span className="font-medium">{v}</span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
