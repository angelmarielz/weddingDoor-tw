"use client";

import { useEffect, useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { cn } from "@/lib/utils";
import {
  QUESTIONS,
  visibleQuestions,
  type Question,
  type WizardAnswers,
} from "@/lib/wizard";
import { QuestionStep } from "../../steps/question";
import { saveDualAnswerAction, markDualDoneAction } from "../actions";

type Phase = "asking" | "wait" | "ready";

interface Props {
  sessionId: string;
  role: "A" | "B";
  myName: string | null;
  otherName: string | null;
  initialAnswers: WizardAnswers;
  iAmDone: boolean;
  otherIsDone: boolean;
}

/**
 * Wizard with server-side autosave per answer.
 * When the user finishes the last question, they click「我填好了」 →
 * marks `*DoneAt`. If the other side is also done, go to /merge; otherwise
 * land on a "waiting for partner" screen.
 */
export function DualWizardClient(props: Props) {
  const {
    sessionId,
    role,
    myName,
    otherName,
    initialAnswers,
    iAmDone,
    otherIsDone,
  } = props;
  const router = useRouter();
  const [answers, setAnswers] = useState<WizardAnswers>(initialAnswers);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [phase, setPhase] = useState<Phase>(iAmDone ? "wait" : "asking");
  const [saving, setSaving] = useState(false);
  const [submitting, start] = useTransition();

  // Resume position: jump to first unanswered visible question
  const visible = useMemo(() => visibleQuestions(answers), [answers]);
  useEffect(() => {
    if (phase !== "asking") return;
    const firstUnanswered = visible.findIndex((q) => {
      const v = answers[q.id];
      if (v == null) return true;
      if (Array.isArray(v)) return v.length === 0;
      return String(v).trim().length === 0;
    });
    if (firstUnanswered > 0 && currentIdx === 0) {
      setCurrentIdx(firstUnanswered);
    }
    // We only want to do this on mount-ish; deps intentionally narrow
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const currentQuestion: Question | null =
    phase === "asking" && currentIdx < visible.length
      ? visible[currentIdx]
      : null;

  const progress =
    phase === "asking"
      ? Math.round(((currentIdx + 1) / visible.length) * 100)
      : 100;

  function recordAnswer(value: string | string[]) {
    if (!currentQuestion) return;
    setAnswers((prev) => ({ ...prev, [currentQuestion.id]: value }));
    setSaving(true);
    saveDualAnswerAction(sessionId, role, currentQuestion.id, value)
      .catch(() => null)
      .finally(() => setSaving(false));
  }

  function goNext() {
    if (!currentQuestion) return;
    if (currentIdx + 1 >= visible.length) {
      setPhase("ready");
    } else {
      setCurrentIdx(currentIdx + 1);
    }
  }

  function goBack() {
    if (phase === "ready") {
      setPhase("asking");
      setCurrentIdx(visible.length - 1);
      return;
    }
    if (currentIdx === 0) return;
    setCurrentIdx(currentIdx - 1);
  }

  function submitDone() {
    start(async () => {
      const res = await markDualDoneAction(sessionId, role);
      if (res.ok && res.bothDone) {
        router.push(`/project/wizard/dual/${sessionId}/merge`);
      } else {
        setPhase("wait");
      }
    });
  }

  function checkOtherDone() {
    // Cheap soft-refresh — server will re-render with new otherIsDone state
    router.refresh();
  }

  const shareUrl =
    typeof window !== "undefined"
      ? `${window.location.origin}/project/wizard/dual/${sessionId}?role=${role === "A" ? "B" : "A"}`
      : "";

  return (
    <main className="min-h-screen flex flex-col bg-paper">
      {/* Top bar */}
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
                  "h-full bg-plum transition-all duration-500 ease-out",
                )}
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
          <div className="text-[11px] text-ink-mute shrink-0 tabular-nums">
            <span className="pill pill-plum mr-2">👫 雙人</span>
            {phase === "asking" && (
              <span>
                {currentIdx + 1} / {visible.length}
              </span>
            )}
            {saving && <span className="ml-2 text-ink-soft">儲存中…</span>}
          </div>
        </div>
      </div>

      <div className="flex-1 flex items-center justify-center px-4 sm:px-6 py-10">
        <div className="w-full max-w-2xl">
          {/* Greeting / share panel (always visible at top) */}
          <div className="card-soft p-4 mb-6 bg-plum-soft/40">
            <div className="flex items-start gap-3 flex-wrap">
              <div className="text-2xl" aria-hidden>
                {role === "A" ? "💙" : "💗"}
              </div>
              <div className="flex-1 min-w-[12rem]">
                <p className="text-[12.5px] text-ink-soft">
                  {role === "A" ? "你是邀請人" : "你是受邀方"}
                  {myName && <span className="text-ink">（{myName}）</span>}
                </p>
                <p className="text-[12.5px] text-ink-soft mt-0.5">
                  {otherIsDone ? (
                    <span className="text-jade">
                      ✓ 對方
                      {otherName ? `（${otherName}）` : ""}已經填完了
                    </span>
                  ) : (
                    <span>
                      對方
                      {otherName ? `（${otherName}）` : ""}
                      {role === "A" ? " 還沒開始 — 把連結傳過去" : " 還在填"}
                    </span>
                  )}
                </p>
              </div>
              {role === "A" && !otherIsDone && (
                <ShareButton url={shareUrl} />
              )}
            </div>
          </div>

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

          {phase === "ready" && (
            <ReadyToFinish
              role={role}
              otherIsDone={otherIsDone}
              submitting={submitting}
              onSubmit={submitDone}
              onBack={goBack}
            />
          )}

          {phase === "wait" && (
            <WaitingForPartner
              role={role}
              otherName={otherName}
              otherIsDone={otherIsDone}
              shareUrl={role === "A" ? shareUrl : null}
              onCheck={checkOtherDone}
              onGoMerge={() =>
                router.push(`/project/wizard/dual/${sessionId}/merge`)
              }
            />
          )}
        </div>
      </div>
    </main>
  );
}

function ShareButton({ url }: { url: string }) {
  const [copied, setCopied] = useState(false);
  function copy() {
    if (!url) return;
    navigator.clipboard.writeText(url).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  }
  return (
    <button
      type="button"
      onClick={copy}
      className="text-[12px] px-3 py-1.5 rounded-full bg-plum text-white hover:opacity-90 transition-opacity shrink-0"
    >
      {copied ? "已複製 ✓" : "複製對方的連結"}
    </button>
  );
}

function ReadyToFinish({
  role,
  otherIsDone,
  submitting,
  onSubmit,
  onBack,
}: {
  role: "A" | "B";
  otherIsDone: boolean;
  submitting: boolean;
  onSubmit: () => void;
  onBack: () => void;
}) {
  return (
    <div className="card-soft p-8 text-center">
      <div className="text-5xl mb-4" aria-hidden>
        ✦
      </div>
      <h2 className="font-serif text-2xl mb-3">你的部分都填好了</h2>
      <p className="text-ink-soft text-[14px] leading-relaxed mb-8 max-w-md mx-auto">
        {otherIsDone
          ? `對方已經填好了 — 按下「完成」就會進入合併畫面。`
          : `按下「完成」之後，等對方也填完，我們會把兩人答案合在一起。你可以先離開，之後再回來。`}
      </p>
      <div className="flex flex-wrap gap-3 justify-center">
        <button
          type="button"
          onClick={onBack}
          className="text-[14px] px-5 py-2.5 rounded-full border border-line hover:border-rouge"
        >
          ← 回去修改
        </button>
        <button
          type="button"
          onClick={onSubmit}
          disabled={submitting}
          className="text-[14px] px-6 py-2.5 rounded-full bg-rouge text-white hover:bg-rouge-deep disabled:opacity-50"
        >
          {submitting ? "處理中…" : `✦ 我（${role === "A" ? "邀請人" : "受邀方"}）填好了`}
        </button>
      </div>
    </div>
  );
}

function WaitingForPartner({
  role,
  otherName,
  otherIsDone,
  shareUrl,
  onCheck,
  onGoMerge,
}: {
  role: "A" | "B";
  otherName: string | null;
  otherIsDone: boolean;
  shareUrl: string | null;
  onCheck: () => void;
  onGoMerge: () => void;
}) {
  return (
    <div className="card-soft p-8 text-center">
      <div className="text-5xl mb-4 animate-pulse" aria-hidden>
        ⏳
      </div>
      <h2 className="font-serif text-2xl mb-3">
        {otherIsDone ? "兩人都填好了！" : "等對方完成"}
      </h2>
      <p className="text-ink-soft text-[14px] leading-relaxed mb-6 max-w-md mx-auto">
        {otherIsDone
          ? "點下方進入合併畫面，看看你們的答案差在哪裡。"
          : `${otherName ?? "對方"}還沒按完成 — 你可以先離開，
            之後從同樣的連結進來就會看到合併畫面。`}
      </p>
      {role === "A" && shareUrl && !otherIsDone && (
        <div className="mb-6 text-left max-w-md mx-auto">
          <p className="text-[12px] text-ink-mute mb-1.5">對方的連結：</p>
          <div className="flex gap-2">
            <input
              readOnly
              value={shareUrl}
              onFocus={(e) => e.currentTarget.select()}
              className="flex-1 min-w-0 px-3 py-2 bg-paper-deep/30 border border-line rounded text-[12px] font-mono"
            />
            <ShareButton url={shareUrl} />
          </div>
        </div>
      )}
      <div className="flex flex-wrap gap-3 justify-center">
        {otherIsDone ? (
          <button
            type="button"
            onClick={onGoMerge}
            className="text-[14px] px-6 py-2.5 rounded-full bg-rouge text-white hover:bg-rouge-deep"
          >
            ✦ 看合併結果 →
          </button>
        ) : (
          <button
            type="button"
            onClick={onCheck}
            className="text-[14px] px-5 py-2.5 rounded-full border border-line hover:border-rouge"
          >
            🔄 看看對方有沒有填完
          </button>
        )}
      </div>
    </div>
  );
}
