"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { calculateStyle, type StyleQuestion } from "@/lib/jewelry-styles";

/**
 * Single state machine — no DB, no server actions. The quiz computes the
 * winning style locally and pushes to /jewelry-style/result/[key]. Keeps
 * the entire surface server-renderable except for this island.
 */
export function StyleQuizClient({ questions }: { questions: StyleQuestion[] }) {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});

  const q = questions[step];
  const total = questions.length;
  const isLast = step === total - 1;
  const picked = answers[q.id];

  function pick(optionIndex: number) {
    const next = { ...answers, [q.id]: optionIndex };
    setAnswers(next);
    if (isLast) {
      const winner = calculateStyle(next);
      router.push(`/jewelry-style/result/${winner}`);
    } else {
      // tiny pause so the picked state is visible before sliding
      setTimeout(() => setStep(step + 1), 220);
    }
  }

  function back() {
    if (step > 0) setStep(step - 1);
  }

  return (
    <section className="card-soft p-5 sm:p-7 animate-fade-in">
      {/* Progress */}
      <div className="flex items-baseline justify-between mb-3">
        <span className="text-[10.5px] uppercase tracking-[0.22em] text-rouge font-medium">
          題 {step + 1} / {total}
        </span>
        <span className="text-[11px] text-ink-soft tabular-nums">
          {Math.round(((step + 1) / total) * 100)}%
        </span>
      </div>
      <div className="h-1 w-full bg-paper-deep rounded-full overflow-hidden mb-6">
        <div
          className="h-full bg-rouge transition-all"
          style={{ width: `${((step + 1) / total) * 100}%` }}
        />
      </div>

      <h2 className="font-serif text-xl sm:text-2xl text-ink leading-tight mb-2">
        {q.prompt}
      </h2>
      {q.why && (
        <p className="text-[11.5px] text-ink-mute italic mb-4">{q.why}</p>
      )}

      <div className="space-y-2.5 mt-5">
        {q.options.map((opt, i) => {
          const isPicked = picked === i;
          return (
            <button
              key={i}
              type="button"
              onClick={() => pick(i)}
              className={
                "w-full text-left px-4 py-3 rounded-xl border-2 text-[14px] leading-snug transition-all " +
                (isPicked
                  ? "border-rouge bg-rouge-tint/50 ring-2 ring-rouge-soft scale-[0.99]"
                  : "border-line bg-white hover:border-rouge/40 hover:bg-rouge-tint/15")
              }
            >
              {opt.label}
            </button>
          );
        })}
      </div>

      {/* Back button */}
      {step > 0 && (
        <div className="flex justify-start mt-5">
          <button
            type="button"
            onClick={back}
            className="text-[12px] text-ink-soft hover:text-rouge"
          >
            ← 上一題
          </button>
        </div>
      )}
    </section>
  );
}
