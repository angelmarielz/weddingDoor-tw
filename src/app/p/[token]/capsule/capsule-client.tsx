"use client";

import { useEffect, useMemo, useState } from "react";

import type { CapsuleEntry } from "@prisma/client";

import { formatDateTW } from "@/lib/utils";

import type { Kind } from "./capsule-types";

import { ComposeCard } from "./compose-card";

import { CapsuleTimeline } from "./capsule-timeline";

export function CapsuleClient({
  token,
  entries,
  weddingDate,
  engagementDate,
  partnerA,
  partnerB,
  initialOpenCompose,
  initialKind,
  initialMilestone,
}: {
  token: string;
  entries: CapsuleEntry[];
  weddingDate: Date | null;
  engagementDate: Date | null;
  partnerA: string | null;
  partnerB: string | null;
  initialOpenCompose: boolean;
  initialKind: Kind;
  initialMilestone: string | null;
}) {
  const [composeOpen, setComposeOpen] = useState(initialOpenCompose);
  const [kind, setKind] = useState<Kind>(initialKind);

  useEffect(() => {
    if (initialOpenCompose) setComposeOpen(true);
  }, [initialOpenCompose]);

  // Suggested defaults for "openAt" when writing a future letter
  const letterDefaults = useMemo(() => {
    const out: { label: string; iso: string }[] = [];
    if (weddingDate) {
      out.push({
        label: `婚禮當天 (${formatDateTW(weddingDate)})`,
        iso: weddingDate.toISOString().slice(0, 10),
      });
    }
    const now = new Date();
    const oneYear = new Date(now);
    oneYear.setFullYear(oneYear.getFullYear() + 1);
    out.push({ label: "一年後", iso: oneYear.toISOString().slice(0, 10) });
    const fiveYear = new Date(now);
    fiveYear.setFullYear(fiveYear.getFullYear() + 5);
    out.push({ label: "五年後", iso: fiveYear.toISOString().slice(0, 10) });
    return out;
  }, [weddingDate]);

  return (
    <div className="space-y-6">
      {/* Compose area */}
      {composeOpen ? (
        <ComposeCard
          token={token}
          initialKind={kind}
          onKindChange={setKind}
          initialMilestone={initialMilestone}
          letterDefaults={letterDefaults}
          onClose={() => setComposeOpen(false)}
          partnerA={partnerA}
          partnerB={partnerB}
        />
      ) : (
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setKind("memo");
              setComposeOpen(true);
            }}
            className="card-soft px-4 py-3 text-left flex-1 min-w-[14rem] hover:border-rouge/30 transition-colors group"
          >
            <div className="flex items-center gap-3">
              <span className="text-2xl" aria-hidden>💗</span>
              <div className="flex-1">
                <div className="font-medium text-sm">寫一句話 / 上傳照片</div>
                <div className="text-xs text-ink-soft mt-0.5">記下此刻</div>
              </div>
              <span className="text-rouge text-lg opacity-0 group-hover:opacity-100 transition-opacity">→</span>
            </div>
          </button>
          <button
            type="button"
            onClick={() => {
              setKind("letter");
              setComposeOpen(true);
            }}
            className="card-soft px-4 py-3 text-left flex-1 min-w-[14rem] hover:border-plum/30 transition-colors group"
          >
            <div className="flex items-center gap-3">
              <span className="text-2xl" aria-hidden>💌</span>
              <div className="flex-1">
                <div className="font-medium text-sm">寫給未來的信</div>
                <div className="text-xs text-ink-soft mt-0.5">系統幫你鎖到指定日子</div>
              </div>
              <span className="text-plum text-lg opacity-0 group-hover:opacity-100 transition-opacity">→</span>
            </div>
          </button>
        </div>
      )}

      {/* Timeline */}
      {entries.length === 0 ? (
        <div className="card-soft p-12 text-center text-ink-soft">
          <div className="text-5xl mb-3" aria-hidden>📭</div>
          <p className="text-sm">膠囊還是空的 — 從上方寫下第一筆吧。</p>
        </div>
      ) : (
        <CapsuleTimeline token={token} entries={entries} weddingDate={weddingDate} engagementDate={engagementDate} />
      )}
    </div>
  );
}
