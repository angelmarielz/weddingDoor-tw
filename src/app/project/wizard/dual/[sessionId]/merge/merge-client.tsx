"use client";

import { useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { cn } from "@/lib/utils";
import {
  QUESTIONS,
  getQuestion,
  visibleQuestions,
  type Question,
  type WizardAnswers,
} from "@/lib/wizard";
import { createProjectFromDualAction } from "../../actions";

interface Props {
  sessionId: string;
  inviterName: string | null;
  partnerName: string | null;
  inviterAnswers: WizardAnswers;
  partnerAnswers: WizardAnswers;
}

type Diff = {
  question: Question;
  /** "agreed" — both gave the same answer */
  status: "agreed" | "conflict" | "only-a" | "only-b" | "neither";
  aValue: string | string[] | undefined;
  bValue: string | string[] | undefined;
};

/**
 * Side-by-side comparison of two partners' wizard answers, with one-click
 * resolution per question. Final「建立專案」merges and creates the project.
 */
export function MergeClient({
  sessionId,
  inviterName,
  partnerName,
  inviterAnswers,
  partnerAnswers,
}: Props) {
  const router = useRouter();
  const [submitting, start] = useTransition();
  const [error, setError] = useState<string | null>(null);

  // Compute the union of visible questions across both sets of answers.
  // Conditional questions might be unlocked from either side's answers.
  const allVisible = useMemo(() => {
    const union: WizardAnswers = { ...inviterAnswers, ...partnerAnswers };
    return visibleQuestions(union);
  }, [inviterAnswers, partnerAnswers]);

  const diffs = useMemo<Diff[]>(() => {
    return allVisible.map((q) => {
      const a = inviterAnswers[q.id];
      const b = partnerAnswers[q.id];
      const aHas = hasValue(a);
      const bHas = hasValue(b);
      if (!aHas && !bHas) {
        return { question: q, status: "neither", aValue: a, bValue: b };
      }
      if (aHas && !bHas) {
        return { question: q, status: "only-a", aValue: a, bValue: b };
      }
      if (!aHas && bHas) {
        return { question: q, status: "only-b", aValue: a, bValue: b };
      }
      const same = sameAnswer(a, b);
      return {
        question: q,
        status: same ? "agreed" : "conflict",
        aValue: a,
        bValue: b,
      };
    });
  }, [allVisible, inviterAnswers, partnerAnswers]);

  // Per-question resolution: "A" / "B" / "both" (for multi-select union)
  // Default: agreed → A; conflict → A (matches inviter); only-X → X
  const [resolution, setResolution] = useState<Record<string, "A" | "B" | "both">>(
    () => {
      const r: Record<string, "A" | "B" | "both"> = {};
      for (const d of diffs) {
        if (d.status === "only-b") r[d.question.id] = "B";
        else r[d.question.id] = "A";
      }
      return r;
    },
  );

  function setRes(qid: string, value: "A" | "B" | "both") {
    setResolution((prev) => ({ ...prev, [qid]: value }));
  }

  function buildMergedAnswers(): WizardAnswers {
    const out: WizardAnswers = {};
    for (const d of diffs) {
      const res = resolution[d.question.id] ?? "A";
      const a = d.aValue;
      const b = d.bValue;
      if (res === "A") {
        if (hasValue(a)) out[d.question.id] = a as string | string[];
        else if (hasValue(b)) out[d.question.id] = b as string | string[];
      } else if (res === "B") {
        if (hasValue(b)) out[d.question.id] = b as string | string[];
        else if (hasValue(a)) out[d.question.id] = a as string | string[];
      } else if (res === "both") {
        // Multi-select union
        const union = unionMulti(a, b);
        if (union.length > 0) out[d.question.id] = union;
      }
    }
    return out;
  }

  function submit() {
    const merged = buildMergedAnswers();
    const partnerA =
      (merged.partnerAName as string) ??
      inviterName ??
      partnerName ??
      "新人A";
    const partnerB =
      (merged.partnerBName as string) ??
      partnerName ??
      inviterName ??
      "新人B";

    setError(null);
    start(async () => {
      const res = await createProjectFromDualAction(sessionId, merged, {
        partnerAName: partnerA,
        partnerBName: partnerB,
        ownerName: inviterName ?? undefined,
      });
      if (!res.ok) {
        setError(res.error);
        return;
      }
      router.push(`/p/${res.editToken}?welcome=1`);
    });
  }

  const conflictCount = diffs.filter((d) => d.status === "conflict").length;
  const agreedCount = diffs.filter((d) => d.status === "agreed").length;

  return (
    <main className="min-h-screen bg-paper">
      <div className="sticky top-0 z-30 bg-paper/90 backdrop-blur border-b border-line-soft">
        <div className="mx-auto max-w-3xl px-4 sm:px-6 py-3 flex items-center justify-between gap-3 flex-wrap">
          <div className="flex items-center gap-2 text-sm">
            <span className="pill pill-plum">👫 雙人合併</span>
            <span className="text-ink-soft">
              {agreedCount} 題一致 / {conflictCount} 題不同
            </span>
          </div>
          <button
            type="button"
            onClick={submit}
            disabled={submitting}
            className="text-[13px] px-5 py-2 rounded-full bg-rouge text-white hover:bg-rouge-deep disabled:opacity-50"
          >
            {submitting ? "建立中…" : "✦ 用這些答案建立專案"}
          </button>
        </div>
      </div>

      <div className="mx-auto max-w-3xl px-4 sm:px-6 py-8">
        <header className="mb-8 text-center">
          <h1 className="font-serif text-3xl mb-3">兩人答案 對對看</h1>
          <p className="text-ink-soft text-[14px] leading-relaxed max-w-xl mx-auto">
            一致的題目自動採用（標 ✓）。
            不一樣的題目下面有「採用 {inviterName ?? "邀請人"}」/「採用{" "}
            {partnerName ?? "受邀方"}」/「兩個都要」三個選項。
          </p>
        </header>

        {error && (
          <p className="mb-6 text-sm text-rouge bg-rouge/10 border border-rouge/30 rounded px-4 py-3">
            {error}
          </p>
        )}

        <div className="space-y-3">
          {diffs.map((d) => (
            <DiffRow
              key={d.question.id}
              diff={d}
              aLabel={inviterName ?? "邀請人"}
              bLabel={partnerName ?? "受邀方"}
              resolution={resolution[d.question.id] ?? "A"}
              onResolve={(v) => setRes(d.question.id, v)}
            />
          ))}
        </div>

        <div className="mt-10 card-soft p-6 sm:p-8 text-center bg-gradient-to-br from-rouge-tint/40 to-plum-soft/30">
          <p className="text-[14px] text-ink-soft leading-relaxed mb-5 max-w-xl mx-auto">
            檢查完畢按下「建立專案」— 系統會根據合併後的答案，
            幫你們建立個人化的籌備行程、預算建議和清單。
          </p>
          <button
            type="button"
            onClick={submit}
            disabled={submitting}
            className="text-[15px] px-7 py-3 rounded-full bg-rouge text-white hover:bg-rouge-deep disabled:opacity-50"
          >
            {submitting ? "建立中…" : "✦ 建立我們的籌備專案"}
          </button>
        </div>
      </div>
    </main>
  );
}

function DiffRow({
  diff,
  aLabel,
  bLabel,
  resolution,
  onResolve,
}: {
  diff: Diff;
  aLabel: string;
  bLabel: string;
  resolution: "A" | "B" | "both";
  onResolve: (v: "A" | "B" | "both") => void;
}) {
  const { question, status, aValue, bValue } = diff;
  const isMulti = question.kind === "multi";

  const cardClass = (() => {
    switch (status) {
      case "agreed":
        return "border-jade/30 bg-jade-soft/20";
      case "conflict":
        return "border-rouge/30 bg-rouge-tint/20";
      case "only-a":
      case "only-b":
        return "border-gold/30 bg-gold-soft/20";
      case "neither":
        return "border-line bg-paper-deep/20";
    }
  })();

  return (
    <article className={cn("rounded-xl border p-4 sm:p-5", cardClass)}>
      <div className="flex items-start justify-between gap-3 mb-3 flex-wrap">
        <h3 className="font-medium text-ink text-[15px] leading-snug flex-1 min-w-[12rem]">
          {question.prompt}
        </h3>
        <StatusPill status={status} />
      </div>

      <div className="grid sm:grid-cols-2 gap-3 text-[13px]">
        <div
          className={cn(
            "rounded-lg p-3 border",
            resolution === "A"
              ? "border-rouge/40 bg-white"
              : "border-line-soft bg-white/60",
          )}
        >
          <p className="text-[10.5px] uppercase tracking-wider text-ink-mute mb-1.5">
            {aLabel}
          </p>
          <p className="text-ink leading-relaxed">
            {formatAnswer(question, aValue) ?? (
              <span className="text-ink-mute italic">（沒填）</span>
            )}
          </p>
        </div>
        <div
          className={cn(
            "rounded-lg p-3 border",
            resolution === "B"
              ? "border-rouge/40 bg-white"
              : "border-line-soft bg-white/60",
          )}
        >
          <p className="text-[10.5px] uppercase tracking-wider text-ink-mute mb-1.5">
            {bLabel}
          </p>
          <p className="text-ink leading-relaxed">
            {formatAnswer(question, bValue) ?? (
              <span className="text-ink-mute italic">（沒填）</span>
            )}
          </p>
        </div>
      </div>

      {status === "conflict" && (
        <div className="mt-4 flex flex-wrap gap-2">
          <ResolveChip
            label={`採用 ${aLabel}`}
            active={resolution === "A"}
            onClick={() => onResolve("A")}
          />
          <ResolveChip
            label={`採用 ${bLabel}`}
            active={resolution === "B"}
            onClick={() => onResolve("B")}
          />
          {isMulti && (
            <ResolveChip
              label="兩個都要 (合併)"
              active={resolution === "both"}
              onClick={() => onResolve("both")}
            />
          )}
        </div>
      )}
    </article>
  );
}

function ResolveChip({
  label,
  active,
  onClick,
}: {
  label: string;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "text-[12px] px-3 py-1.5 rounded-full border transition-colors",
        active
          ? "bg-rouge text-white border-rouge"
          : "bg-white border-line-soft hover:border-rouge/40",
      )}
    >
      {label}
    </button>
  );
}

function StatusPill({ status }: { status: Diff["status"] }) {
  const map = {
    agreed: { text: "✓ 一致", cls: "bg-jade-soft text-jade" },
    conflict: { text: "✦ 不同", cls: "bg-rouge-tint text-rouge-deep" },
    "only-a": { text: "只有 A 填了", cls: "bg-gold-soft text-gold" },
    "only-b": { text: "只有 B 填了", cls: "bg-gold-soft text-gold" },
    neither: { text: "兩人都沒填", cls: "bg-paper-deep text-ink-mute" },
  } as const;
  const m = map[status];
  return (
    <span className={cn("text-[10.5px] px-2 py-0.5 rounded-full", m.cls)}>
      {m.text}
    </span>
  );
}

/* ── helpers ───────────────────────────────────────────────── */

function hasValue(v: string | string[] | undefined): boolean {
  if (v == null) return false;
  if (Array.isArray(v)) return v.length > 0;
  return String(v).trim().length > 0;
}

function sameAnswer(
  a: string | string[] | undefined,
  b: string | string[] | undefined,
): boolean {
  if (Array.isArray(a) && Array.isArray(b)) {
    if (a.length !== b.length) return false;
    const aSet = new Set(a);
    return b.every((x) => aSet.has(x));
  }
  return String(a ?? "") === String(b ?? "");
}

function unionMulti(
  a: string | string[] | undefined,
  b: string | string[] | undefined,
): string[] {
  const out = new Set<string>();
  if (Array.isArray(a)) a.forEach((x) => out.add(x));
  else if (typeof a === "string" && a) out.add(a);
  if (Array.isArray(b)) b.forEach((x) => out.add(x));
  else if (typeof b === "string" && b) out.add(b);
  return Array.from(out);
}

function formatAnswer(
  q: Question,
  v: string | string[] | undefined,
): string | null {
  if (!hasValue(v)) return null;
  if (Array.isArray(v)) {
    return v
      .map((opt) => q.options?.find((o) => o.value === opt)?.label ?? opt)
      .join("、");
  }
  return q.options?.find((o) => o.value === v)?.label ?? String(v);
}

// Suppress unused warning — getQuestion is exported from wizard.ts
void getQuestion;
void QUESTIONS;
