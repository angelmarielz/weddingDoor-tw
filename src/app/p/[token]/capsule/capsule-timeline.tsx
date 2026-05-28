"use client";

import { useState, useTransition } from "react";

import type { CapsuleEntry } from "@prisma/client";

import { cn, formatDateTW } from "@/lib/utils";

import { deleteCapsuleAction } from "./actions";

import { labelAuthor, labelForMilestone } from "./capsule-utils";

import { KIND_META, type Kind } from "./capsule-types";

/* ─── Timeline list ────────────────────────────────────── */

export function CapsuleTimeline({
  token,
  entries,
  weddingDate,
  engagementDate,
}: {
  token: string;
  entries: CapsuleEntry[];
  weddingDate: Date | null;
  engagementDate: Date | null;
}) {
  return (
    <ol className="relative space-y-4 before:absolute before:left-3.5 before:top-0 before:bottom-0 before:w-px before:bg-line">
      {entries.map((e) => (
        <CapsuleCard
          key={e.id}
          token={token}
          entry={e}
          weddingDate={weddingDate}
          engagementDate={engagementDate}
        />
      ))}
    </ol>
  );
}

function CapsuleCard({
  token,
  entry,
  weddingDate,
  engagementDate,
}: {
  token: string;
  entry: CapsuleEntry;
  weddingDate: Date | null;
  engagementDate: Date | null;
}) {
  const [pending, start] = useTransition();
  const [revealed, setRevealed] = useState(false);
  const isLetter = entry.kind === "letter";
  const isMilestone = entry.kind === "milestone";
  const isLocked = isLetter && entry.openAt !== null && new Date(entry.openAt) > new Date();
  const kind = (entry.kind as Kind) ?? "memo";
  const meta = KIND_META[kind];

  function remove() {
    if (!confirm("刪除這則膠囊？")) return;
    start(async () => {
      await deleteCapsuleAction(token, entry.id);
    });
  }

  const milestoneLabel = entry.milestoneKey
    ? labelForMilestone(entry.milestoneKey, weddingDate, engagementDate)
    : null;

  return (
    <li className={cn("relative pl-10 transition-opacity", pending && "opacity-50")}>
      <span
        className={cn(
          "absolute left-1 top-3 w-5 h-5 rounded-full flex items-center justify-center text-[11px] border-2 bg-paper",
          isMilestone && "border-gold text-gold",
          isLetter && "border-plum text-plum",
          !isMilestone && !isLetter && "border-rouge text-rouge",
        )}
        aria-hidden
      >
        {isLetter ? (isLocked ? "🔒" : "💌") : isMilestone ? "📍" : "♡"}
      </span>

      <article
        className={cn(
          "rounded-xl border bg-paper px-4 py-3 shadow-[var(--shadow-soft)]",
          isLetter && "border-plum/20 bg-gradient-to-br from-plum-soft/15 to-paper",
          isMilestone && "border-gold/30 bg-gradient-to-br from-gold-soft/20 to-paper",
          !isLetter && !isMilestone && "border-line-soft",
        )}
      >
        <header className="flex items-start justify-between gap-3 mb-2">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-[10px] uppercase tracking-[0.2em] text-ink-mute font-medium">
                {formatDateTW(entry.createdAt)}
              </span>
              {milestoneLabel && (
                <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-gold-soft/60 text-gold">
                  {milestoneLabel}
                </span>
              )}
              {entry.authorTag && entry.authorTag !== "self" && (
                <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-rouge-tint text-rouge-deep">
                  {labelAuthor(entry.authorTag)}
                </span>
              )}
              {isLocked && (
                <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-plum-soft/60 text-plum-deep">
                  {entry.openAt
                    ? `${formatDateTW(entry.openAt)} 開封`
                    : "已封存"}
                </span>
              )}
            </div>
            {entry.title && (
              <h3 className="font-medium text-sm mt-1 truncate">{entry.title}</h3>
            )}
          </div>
          <button
            type="button"
            onClick={remove}
            className="text-xs text-ink-mute hover:text-rouge"
            aria-label="刪除"
          >
            ✕
          </button>
        </header>

        {isLocked && !revealed ? (
          <button
            type="button"
            onClick={() => {
              if (
                confirm(
                  "這封信還沒到開封日，現在偷看會少一些驚喜。確定要看嗎？",
                )
              )
                setRevealed(true);
            }}
            className="w-full text-center py-6 text-[13px] text-plum-deep bg-plum-soft/30 rounded-lg border border-dashed border-plum/30 hover:bg-plum-soft/50"
          >
            🔒 信件已封存，等待 {entry.openAt ? formatDateTW(entry.openAt) : "—"} 開封
            <span className="block text-[10.5px] text-ink-soft mt-1">
              （點擊可提前偷看一眼）
            </span>
          </button>
        ) : (
          <>
            {entry.body && (
              <p className="text-[14px] text-ink leading-[1.85] whitespace-pre-wrap">
                {entry.body}
              </p>
            )}
            {entry.photoUrl && (
              <div className="mt-3 rounded-lg overflow-hidden border border-line-soft">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={entry.photoUrl}
                  alt={entry.title ?? "膠囊照片"}
                  className="w-full max-h-80 object-cover"
                />
              </div>
            )}
          </>
        )}
        {revealed && isLocked && (
          <p className="mt-2 text-[11px] text-plum italic">
            （偷看了 — 系統不會跟對方說 😉）
          </p>
        )}
      </article>
    </li>
  );
}
