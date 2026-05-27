"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { cn } from "@/lib/utils";
import {
  QUESTIONS,
  visibleQuestions,
  calculatePersonality,
  budgetEstimate,
  guestEstimate,
  type Question,
  type WizardAnswers,
} from "@/lib/wizard";
import { IntroStep } from "./steps/intro";
import { QuestionStep } from "./steps/question";
import { ResultStep } from "./steps/result";

const STORAGE_KEY = "wd_wizard_answers_v1";

type Phase = "intro" | "asking" | "result";

export function WizardClient() {
  const router = useRouter();
  const [phase, setPhase] = useState<Phase>("intro");
  const [answers, setAnswers] = useState<WizardAnswers>({});
  const [currentIdx, setCurrentIdx] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Resume from localStorage on first load
  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as {
          answers: WizardAnswers;
          phase: Phase;
          currentIdx: number;
        };
        if (parsed.answers) setAnswers(parsed.answers);
        if (parsed.phase) setPhase(parsed.phase);
        if (typeof parsed.currentIdx === "number")
          setCurrentIdx(parsed.currentIdx);
      }
    } catch {}
  }, []);

  // Persist on every change
  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ answers, phase, currentIdx }),
      );
    } catch {}
  }, [answers, phase, currentIdx]);

  const visible = useMemo(() => visibleQuestions(answers), [answers]);

  const currentQuestion: Question | null =
    phase === "asking" && currentIdx < visible.length
      ? visible[currentIdx]
      : null;

  const totalQuestions = QUESTIONS.length;
  const progress =
    phase === "intro"
      ? 0
      : phase === "result"
        ? 100
        : Math.round(((currentIdx + 1) / visible.length) * 100);

  // 12 seconds average per question
  const estimatedRemainingSec =
    phase === "asking" ? Math.max(0, (visible.length - currentIdx) * 12) : 0;

  function recordAnswer(value: string | string[]) {
    if (!currentQuestion) return;
    setAnswers((prev) => ({ ...prev, [currentQuestion.id]: value }));
  }

  function goNext() {
    if (!currentQuestion) return;
    if (currentIdx + 1 >= visible.length) {
      setPhase("result");
    } else {
      setCurrentIdx(currentIdx + 1);
    }
  }

  function goBack() {
    if (phase === "result") {
      setPhase("asking");
      setCurrentIdx(visible.length - 1);
      return;
    }
    if (currentIdx === 0) {
      setPhase("intro");
      return;
    }
    setCurrentIdx(currentIdx - 1);
  }

  function restart() {
    setAnswers({});
    setCurrentIdx(0);
    setPhase("intro");
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {}
  }

  async function buildProject(extras: {
    partnerAName?: string;
    partnerBName?: string;
    ownerName?: string;
  }) {
    setSubmitting(true);
    setError(null);
    try {
      const personality = calculatePersonality(answers);
      const region = (answers.city as string | undefined) ?? "";
      const res = await fetch("/api/projects", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          ...extras,
          region,
          wizardAnswers: answers,
        }),
      });
      if (!res.ok) {
        const data = (await res.json().catch(() => ({}))) as { error?: string };
        setError(data.error ?? "建立失敗，請稍後再試。");
        setSubmitting(false);
        return;
      }
      const data = (await res.json()) as { editToken: string };
      try {
        localStorage.removeItem(STORAGE_KEY);
      } catch {}
      // Pass personality key as query so the welcome panel knows
      router.push(
        `/p/${data.editToken}?welcome=1&personality=${personality.key}`,
      );
    } catch {
      setError("網路連線失敗，請稍後再試。");
      setSubmitting(false);
    }
  }

  return (
    <main className="min-h-screen flex flex-col bg-paper">
      {/* Top progress bar */}
      <div className="sticky top-0 z-30 bg-paper/90 backdrop-blur border-b border-line-soft">
        <div className="mx-auto max-w-2xl px-4 sm:px-6 py-2.5 flex items-center gap-3">
          <button
            type="button"
            onClick={() => router.push("/")}
            className="text-ink-soft hover:text-rouge text-sm shrink-0"
            aria-label="離開測驗"
          >
            ← 離開
          </button>
          <div className="flex-1 min-w-0">
            <div className="h-1.5 bg-paper-deep rounded-full overflow-hidden">
              <div
                className={cn(
                  "h-full bg-rouge transition-all duration-500 ease-out",
                )}
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
          <div className="text-[11px] text-ink-mute shrink-0 tabular-nums">
            {phase === "asking" && (
              <span>
                {currentIdx + 1} / {visible.length}
                {estimatedRemainingSec > 0 && (
                  <span className="ml-2 hidden sm:inline">
                    ・剩 {Math.ceil(estimatedRemainingSec / 60)} 分
                  </span>
                )}
              </span>
            )}
            {phase === "intro" && <span>準備開始</span>}
            {phase === "result" && <span>完成 ✦</span>}
          </div>
        </div>
      </div>

      <div className="flex-1 flex items-center justify-center px-4 sm:px-6 py-10">
        <div className="w-full max-w-2xl">
          {phase === "intro" && (
            <IntroStep
              onStart={() => {
                setPhase("asking");
                setCurrentIdx(0);
              }}
              hasResumeData={Object.keys(answers).length > 0}
              onResetData={restart}
            />
          )}

          {phase === "asking" && currentQuestion && (
            <QuestionStep
              question={currentQuestion}
              value={answers[currentQuestion.id]}
              onChange={recordAnswer}
              onNext={goNext}
              onBack={goBack}
              isFirst={currentIdx === 0}
              isLast={currentIdx + 1 >= visible.length}
              currentNumber={currentIdx + 1}
              totalNumber={visible.length}
            />
          )}

          {phase === "result" && (
            <ResultStep
              answers={answers}
              guestEstimate={guestEstimate(answers)}
              budgetEstimate={budgetEstimate(answers)}
              totalAnswered={Object.keys(answers).length}
              totalQuestions={totalQuestions}
              onBack={goBack}
              onRestart={restart}
              onBuildProject={buildProject}
              submitting={submitting}
              error={error}
            />
          )}
        </div>
      </div>
    </main>
  );
}
