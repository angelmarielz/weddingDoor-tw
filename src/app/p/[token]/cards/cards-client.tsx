"use client";

import { useState, useTransition } from "react";
import type { MilestoneCard } from "@prisma/client";
import { cn, formatDateTW } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/input";
import { attachCardNoteAction, deleteCardAction } from "./actions";

type Tone = "rouge" | "plum" | "gold" | "jade";

const TONE: Record<
  Tone,
  { ring: string; bg: string; band: string; accent: string; halo: string }
> = {
  rouge: {
    ring: "ring-rouge-soft/70",
    bg: "from-rouge-tint/80 via-paper to-plum-soft/35",
    band: "from-rouge via-rouge-deep to-plum",
    accent: "text-rouge-deep",
    halo: "from-rouge-tint via-rouge-soft to-rouge-tint",
  },
  plum: {
    ring: "ring-plum-soft/70",
    bg: "from-plum-soft/55 via-paper to-rouge-tint/55",
    band: "from-plum via-plum-deep to-rouge",
    accent: "text-plum-deep",
    halo: "from-plum-soft via-rouge-tint to-plum-soft",
  },
  gold: {
    ring: "ring-gold/35",
    bg: "from-gold-soft/55 via-paper to-rouge-tint/40",
    band: "from-gold via-rouge to-plum",
    accent: "text-gold",
    halo: "from-gold-soft via-paper-deep to-gold-soft",
  },
  jade: {
    ring: "ring-jade/35",
    bg: "from-jade-soft/55 via-paper to-plum-soft/35",
    band: "from-jade via-gold to-rouge",
    accent: "text-jade",
    halo: "from-jade-soft via-paper-deep to-jade-soft",
  },
};

export function CardsClient({
  token,
  cards,
  partnerA,
  partnerB,
}: {
  token: string;
  cards: MilestoneCard[];
  partnerA: string | null;
  partnerB: string | null;
}) {
  if (cards.length === 0) {
    return (
      <div className="card-soft p-12 text-center text-ink-soft">
        <div className="text-5xl mb-3" aria-hidden>🎴</div>
        <p className="text-sm">
          還沒解鎖任何卡片。完成清單裡帶有「✦ 里程碑」的任務，<br />
          或讓重要日子過去（訂婚 / 結婚 / 歸寧），就會發卡。
        </p>
      </div>
    );
  }

  return (
    <ul className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
      {cards.map((c) => (
        <CardTile
          key={c.id}
          token={token}
          card={c}
          partnerA={partnerA}
          partnerB={partnerB}
        />
      ))}
    </ul>
  );
}

function CardTile({
  token,
  card,
  partnerA,
  partnerB,
}: {
  token: string;
  card: MilestoneCard;
  partnerA: string | null;
  partnerB: string | null;
}) {
  const [pending, start] = useTransition();
  const [editing, setEditing] = useState(false);
  const [note, setNote] = useState(card.noteFromCouple ?? "");
  const tone = TONE[(card.tone as Tone) ?? "rouge"];
  const isBoth = card.completedBy === "both";

  // Dual-tone gradient when both partners contributed
  const bandClass = isBoth
    ? "from-rouge via-gold to-plum"
    : tone.band;

  function saveNote() {
    start(async () => {
      await attachCardNoteAction(token, card.id, note);
      setEditing(false);
    });
  }
  function remove() {
    if (!confirm("刪除這張卡片？（系統下次同步時可能會重新解鎖）")) return;
    start(async () => {
      await deleteCardAction(token, card.id);
    });
  }

  const byLabel = labelCompletedBy(card.completedBy, partnerA, partnerB);

  return (
    <li
      className={cn(
        "relative rounded-2xl border border-line ring-[5px] bg-paper overflow-hidden",
        "shadow-[0_18px_36px_-22px_rgba(42,35,41,0.2),0_1px_3px_rgba(42,35,41,0.04)]",
        "hover:translate-y-[-2px] transition-transform",
        tone.ring,
        pending && "opacity-60",
      )}
    >
      <div className={cn("absolute top-0 inset-x-0 h-[3px] bg-gradient-to-r", bandClass)} />
      <div className={cn("absolute bottom-0 inset-x-0 h-[3px] bg-gradient-to-r", bandClass)} />
      <div className={cn("absolute inset-0 bg-gradient-to-br opacity-90 pointer-events-none", tone.bg)} />

      <div className="relative px-5 py-6 flex flex-col h-full">
        {/* Header pill */}
        <div className="flex items-center justify-between mb-3">
          <span
            className={cn(
              "inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[9.5px] uppercase tracking-[0.2em] font-medium bg-white/65 backdrop-blur border",
              tone.accent,
            )}
          >
            {kindLabel(card.kind)}
          </span>
          <button
            type="button"
            onClick={remove}
            className="text-[10px] text-ink-mute hover:text-rouge"
            aria-label="刪除"
            title="刪除卡片"
          >
            ✕
          </button>
        </div>

        {/* Emoji halo + Title */}
        <div className="text-center my-3">
          <div className="relative inline-flex items-center justify-center mb-2">
            <div
              className={cn(
                "absolute inset-0 -m-1 rounded-full blur-md opacity-60 bg-gradient-to-br",
                isBoth ? "from-rouge-tint via-gold-soft to-plum-soft" : tone.halo,
              )}
              aria-hidden
            />
            <div
              className={cn(
                "relative w-16 h-16 rounded-full bg-white/75 backdrop-blur",
                "ring-1 ring-line border border-white/80",
                "flex items-center justify-center text-[2.4rem] leading-none",
              )}
            >
              <span aria-hidden>{card.emoji}</span>
            </div>
          </div>
          <h3 className="font-serif text-[1.25rem] leading-tight text-ink tracking-tight">
            {card.title}
          </h3>
          {card.subtitle && (
            <p className="text-[12px] text-ink-soft mt-1">{card.subtitle}</p>
          )}
        </div>

        <div className="flex-1" />

        {/* Couple tag */}
        {byLabel && (
          <div
            className={cn(
              "inline-flex items-center gap-1 self-center text-[10.5px] px-2 py-0.5 rounded-full mb-3",
              isBoth
                ? "bg-gradient-to-r from-rouge-soft via-gold-soft to-plum-soft text-ink"
                : "bg-white/60 backdrop-blur text-ink-soft border border-line-soft",
            )}
          >
            {isBoth && <span>✨</span>}
            <span>{byLabel}</span>
          </div>
        )}

        {/* Note from couple */}
        {editing ? (
          <div className="space-y-2">
            <Textarea
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="寫一句感想…（之後成為 PDF 紀念冊的素材）"
              className="min-h-[5rem] !text-[12.5px]"
              maxLength={400}
            />
            <div className="flex justify-between items-center">
              <button
                type="button"
                onClick={() => {
                  setNote(card.noteFromCouple ?? "");
                  setEditing(false);
                }}
                className="text-[11px] text-ink-soft hover:text-rouge"
              >
                取消
              </button>
              <Button type="button" size="sm" onClick={saveNote} disabled={pending}>
                {pending ? "存中…" : "存好"}
              </Button>
            </div>
          </div>
        ) : card.noteFromCouple ? (
          <button
            type="button"
            onClick={() => setEditing(true)}
            className="text-left w-full text-[12.5px] text-ink leading-relaxed bg-white/55 backdrop-blur border border-line-soft rounded-lg px-3 py-2 hover:border-rouge/30 transition-colors"
          >
            <span className="text-[10px] uppercase tracking-wider text-ink-mute block mb-0.5">
              一句話紀念
            </span>
            {card.noteFromCouple}
          </button>
        ) : (
          <button
            type="button"
            onClick={() => setEditing(true)}
            className={cn(
              "w-full text-[11.5px] py-1.5 rounded-lg border border-dashed transition-colors",
              "text-ink-mute border-line-soft hover:border-rouge/40 hover:text-rouge-deep",
            )}
          >
            + 加一句感想
          </button>
        )}

        {/* Footer date */}
        <div className="flex items-center justify-between mt-3 pt-2 border-t border-line/50">
          <span className="text-[9.5px] uppercase tracking-[0.2em] text-ink-mute">
            {formatDateTW(card.occurredAt ?? card.unlockedAt)}
          </span>
          <span className={cn("text-[9.5px] uppercase tracking-[0.18em] font-medium", tone.accent)}>
            ✦ WeddingDoor ✦
          </span>
        </div>
      </div>
    </li>
  );
}

function kindLabel(k: string): string {
  switch (k) {
    case "event":
      return "Milestone";
    case "checklist":
      return "Task";
    case "achievement":
      return "Achievement";
    default:
      return k;
  }
}

function labelCompletedBy(
  by: string,
  partnerA: string | null,
  partnerB: string | null,
): string | null {
  switch (by) {
    case "partnerA":
      return `${partnerA ?? "新娘"} 完成`;
    case "partnerB":
      return `${partnerB ?? "新郎"} 完成`;
    case "both":
      return "兩人共同完成";
    case "system":
      return null;
    default:
      return null;
  }
}
