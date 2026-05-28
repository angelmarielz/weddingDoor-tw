"use client";

import { useState, useTransition } from "react";

import { Button } from "@/components/ui/button";

import { Input, Label, Textarea } from "@/components/ui/input";

import { cn } from "@/lib/utils";

import { addCapsuleAction } from "./actions";

import { KIND_META, SUGGESTED_LETTER_PROMPTS, type Kind } from "./capsule-types";

export function ComposeCard({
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
