"use client";

import { useState, useTransition, useEffect, useMemo } from "react";
import type { CapsuleEntry } from "@prisma/client";
import { cn, formatDateTW } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input, Label, Textarea } from "@/components/ui/input";
import {
  addCapsuleAction,
  deleteCapsuleAction,
} from "./actions";

type Kind = "memo" | "letter" | "milestone";

const KIND_META: Record<Kind, { icon: string; label: string; tone: string; sub: string }> = {
  memo: {
    icon: "💗",
    label: "一句話 / 照片",
    tone: "rouge",
    sub: "記一個瞬間、感受、或對方剛剛說的話",
  },
  letter: {
    icon: "💌",
    label: "給未來的信",
    tone: "plum",
    sub: "寫信給一年後、五年後、結婚當天的自己 — 系統會鎖到那天",
  },
  milestone: {
    icon: "📍",
    label: "里程碑紀錄",
    tone: "gold",
    sub: "完成一個重要任務後寫下感想",
  },
};

const SUGGESTED_LETTER_PROMPTS = [
  "我希望一年後的我們，仍然會記得這段準備過程的開心。",
  "如果有一天忘記為什麼選擇對方，請打開這封信。",
  "今天的我覺得最重要的事情是…",
  "未來如果吵架了，請記得我們約定…",
];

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

/* ─── Compose card ─────────────────────────────────────── */

function ComposeCard({
  token,
  initialKind,
  onKindChange,
  initialMilestone,
  letterDefaults,
  onClose,
  partnerA,
  partnerB,
}: {
  token: string;
  initialKind: Kind;
  onKindChange: (k: Kind) => void;
  initialMilestone: string | null;
  letterDefaults: { label: string; iso: string }[];
  onClose: () => void;
  partnerA: string | null;
  partnerB: string | null;
}) {
  const [kind, setKind] = useState<Kind>(initialKind);
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [photoUrl, setPhotoUrl] = useState("");
  const [openAt, setOpenAt] = useState<string>(
    initialKind === "letter" && letterDefaults[1] ? letterDefaults[1].iso : "",
  );
  const [authorTag, setAuthorTag] = useState<string>("self");
  const [pending, start] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const meta = KIND_META[kind];

  function handleKind(k: Kind) {
    setKind(k);
    onKindChange(k);
    if (k === "letter" && !openAt && letterDefaults[1]) {
      setOpenAt(letterDefaults[1].iso);
    }
  }

  function submit() {
    setError(null);
    if (!body.trim() && !photoUrl) {
      setError("至少寫一句話或上傳一張照片。");
      return;
    }
    start(async () => {
      const fd = new FormData();
      fd.set("kind", kind);
      if (title.trim()) fd.set("title", title.trim());
      fd.set("body", body);
      if (photoUrl) fd.set("photoUrl", photoUrl);
      if (initialMilestone) fd.set("milestoneKey", initialMilestone);
      if (authorTag) fd.set("authorTag", authorTag);
      if (kind === "letter" && openAt) fd.set("openAt", openAt);
      const res = await addCapsuleAction(token, fd);
      if ("error" in res) {
        setError(res.error ?? "建立失敗");
        return;
      }
      setTitle("");
      setBody("");
      setPhotoUrl("");
      onClose();
    });
  }

  return (
    <article
      className={cn(
        "rounded-2xl border-2 bg-paper relative overflow-hidden",
        kind === "memo" && "border-rouge/30 ring-2 ring-rouge-soft/40",
        kind === "letter" && "border-plum/30 ring-2 ring-plum-soft/40",
        kind === "milestone" && "border-gold/30 ring-2 ring-gold-soft/40",
      )}
    >
      <div
        className={cn(
          "px-5 py-3 border-b flex items-center justify-between gap-3 flex-wrap",
          kind === "memo" && "bg-rouge-tint/40 border-rouge/20",
          kind === "letter" && "bg-plum-soft/30 border-plum/20",
          kind === "milestone" && "bg-gold-soft/30 border-gold/20",
        )}
      >
        <div className="flex items-center gap-2">
          <span className="text-2xl" aria-hidden>{meta.icon}</span>
          <div>
            <div className="text-sm font-semibold">{meta.label}</div>
            <div className="text-[11px] text-ink-soft">{meta.sub}</div>
          </div>
        </div>
        <div className="flex items-center gap-1 text-[11px]">
          {(["memo", "letter", "milestone"] as Kind[]).map((k) => (
            <button
              key={k}
              type="button"
              onClick={() => handleKind(k)}
              className={cn(
                "px-2 py-1 rounded transition-colors",
                kind === k
                  ? "bg-white shadow-[var(--shadow-soft)] font-medium"
                  : "text-ink-soft hover:text-ink",
              )}
            >
              {KIND_META[k].icon} {KIND_META[k].label.split(" / ")[0]}
            </button>
          ))}
        </div>
      </div>

      <div className="px-5 py-4 space-y-3">
        <div>
          <Label htmlFor="cap-title" className="text-xs">小標題（可選）</Label>
          <Input
            id="cap-title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder={
              kind === "letter"
                ? "給未來的我們"
                : kind === "milestone"
                  ? "完成喜帖設計"
                  : "今天試菜了！"
            }
            maxLength={80}
          />
        </div>

        <div>
          <Label htmlFor="cap-body" className="text-xs">內容</Label>
          <Textarea
            id="cap-body"
            value={body}
            onChange={(e) => setBody(e.target.value)}
            placeholder={
              kind === "letter"
                ? SUGGESTED_LETTER_PROMPTS[0]
                : "想到什麼就寫什麼，可以很短，可以是一句話"
            }
            className="min-h-[7rem]"
            maxLength={2000}
          />
          {kind === "letter" && (
            <div className="mt-2 flex flex-wrap gap-1.5">
              {SUGGESTED_LETTER_PROMPTS.map((p, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => setBody((prev) => (prev ? prev + "\n\n" + p : p))}
                  className="text-[11px] px-2 py-0.5 rounded-full bg-plum-soft/40 text-plum-deep hover:bg-plum-soft"
                >
                  + {p.slice(0, 16)}…
                </button>
              ))}
            </div>
          )}
        </div>

        {kind === "letter" && (
          <div>
            <Label htmlFor="cap-open" className="text-xs">什麼時候打開</Label>
            <div className="flex gap-2 flex-wrap items-center">
              <Input
                id="cap-open"
                type="date"
                value={openAt}
                onChange={(e) => setOpenAt(e.target.value)}
                className="!w-44"
              />
              <div className="flex gap-1.5 flex-wrap">
                {letterDefaults.map((d) => (
                  <button
                    key={d.iso}
                    type="button"
                    onClick={() => setOpenAt(d.iso)}
                    className={cn(
                      "text-[11px] px-2 py-1 rounded-full border transition-colors",
                      openAt === d.iso
                        ? "bg-plum-soft/60 border-plum text-plum-deep"
                        : "bg-white border-line-soft text-ink-soft hover:border-plum/30",
                    )}
                  >
                    {d.label}
                  </button>
                ))}
              </div>
            </div>
            <p className="text-[11px] text-ink-soft mt-1.5">
              在那天之前，這封信的內容會被鎖起來。
            </p>
          </div>
        )}

        <div>
          <Label htmlFor="cap-photo" className="text-xs">照片 URL（可選）</Label>
          <Input
            id="cap-photo"
            value={photoUrl}
            onChange={(e) => setPhotoUrl(e.target.value)}
            placeholder="https://… 或先到「相簿」上傳，複製連結回來貼"
          />
        </div>

        <div>
          <Label className="text-xs">寫的人</Label>
          <div className="flex gap-1.5 flex-wrap">
            {(
              [
                { v: "self", label: "我" },
                { v: "partnerA", label: partnerA ?? "新娘" },
                { v: "partnerB", label: partnerB ?? "新郎" },
                { v: "both", label: "兩人共同" },
              ] as const
            ).map((opt) => (
              <button
                key={opt.v}
                type="button"
                onClick={() => setAuthorTag(opt.v)}
                className={cn(
                  "text-[11px] px-2.5 py-1 rounded-full border transition-colors",
                  authorTag === opt.v
                    ? "bg-rouge-tint/60 border-rouge/30 text-rouge-deep"
                    : "bg-white border-line-soft text-ink-soft hover:border-rouge/30",
                )}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        {error && (
          <div className="text-sm text-rouge-deep bg-rouge/8 border border-rouge/30 rounded-md px-3 py-2">
            {error}
          </div>
        )}

        <div className="flex items-center justify-between pt-2 border-t border-line-soft">
          <button
            type="button"
            onClick={onClose}
            className="text-xs text-ink-soft hover:text-rouge"
          >
            取消
          </button>
          <Button
            type="button"
            size="md"
            onClick={submit}
            disabled={pending || (!body.trim() && !photoUrl)}
          >
            {pending ? "封存中…" : kind === "letter" ? "封存信件" : "存進膠囊"}
          </Button>
        </div>
      </div>
    </article>
  );
}

/* ─── Timeline list ────────────────────────────────────── */

function CapsuleTimeline({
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

function labelAuthor(tag: string) {
  switch (tag) {
    case "partnerA":
      return "新娘寫";
    case "partnerB":
      return "新郎寫";
    case "both":
      return "兩人共同";
    case "self":
      return "我";
    default:
      return tag;
  }
}

function labelForMilestone(
  key: string,
  weddingDate: Date | null,
  engagementDate: Date | null,
): string | null {
  if (key.startsWith("event:WEDDING")) {
    return weddingDate ? `結婚日 · ${formatDateTW(weddingDate)}` : "結婚日";
  }
  if (key.startsWith("event:ENGAGEMENT")) {
    return engagementDate
      ? `訂婚日 · ${formatDateTW(engagementDate)}`
      : "訂婚日";
  }
  if (key.startsWith("event:")) {
    return key.replace("event:", "");
  }
  if (key.startsWith("checklist:")) {
    return "里程碑";
  }
  return null;
}
