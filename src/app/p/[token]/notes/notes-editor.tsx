"use client";

import { useMemo, useState, useTransition } from "react";
import type { Note } from "@prisma/client";
import { Button } from "@/components/ui/button";
import { Input, Textarea } from "@/components/ui/input";
import { cn, formatDateTW } from "@/lib/utils";
import { getPersonality, type PersonalityKey } from "@/lib/wizard";
import {
  MOODS,
  RANT_CATEGORIES,
  moodOf,
  daysSinceCreated,
  rantRetrospective,
  shouldCollapseRant,
  type MoodKey,
} from "@/lib/mood";
import {
  addNoteAction,
  deleteNoteAction,
  setNoteMoodAction,
  setNotePrivacyAction,
  updateNoteAction,
} from "./actions";

type Filter = "all" | "rant" | "plan" | "mood";

export function NotesEditor({
  token,
  notes,
  personalityKey,
  projectBudgetTwd,
  projectGuests,
}: {
  token: string;
  notes: Note[];
  personalityKey?: PersonalityKey | null;
  projectBudgetTwd?: number | null;
  projectGuests?: number | null;
}) {
  const [activeId, setActiveId] = useState<string | null>(
    notes[0]?.id ?? null,
  );
  const [pending, start] = useTransition();
  const [filter, setFilter] = useState<Filter>("all");

  function createBlank(mood: MoodKey | null = null) {
    start(async () => {
      const fd = new FormData();
      fd.set(
        "title",
        mood === "rant" ? "🌶️ 新吐槽" : "新筆記",
      );
      fd.set("content", "");
      if (mood) fd.set("mood", mood);
      if (mood === "rant") fd.set("isPrivate", "true"); // rants default private
      const newId = await addNoteAction(token, fd);
      if (typeof newId === "string") {
        setActiveId(newId);
        if (mood === "rant") setFilter("rant");
      }
    });
  }

  const filtered = useMemo(() => {
    if (filter === "all") return notes;
    if (filter === "rant") return notes.filter((n) => n.mood === "rant");
    if (filter === "plan")
      return notes.filter((n) => !n.mood || n.mood === "plan");
    // "mood" = everything with mood except rant
    return notes.filter((n) => n.mood && n.mood !== "rant");
  }, [notes, filter]);

  const active = notes.find((n) => n.id === activeId) ?? filtered[0] ?? null;

  const counts = useMemo(() => {
    const rant = notes.filter((n) => n.mood === "rant").length;
    const mood = notes.filter((n) => n.mood && n.mood !== "rant").length;
    const plan = notes.filter((n) => !n.mood || n.mood === "plan").length;
    return { all: notes.length, rant, mood, plan };
  }, [notes]);

  return (
    <div className="grid lg:grid-cols-[18rem,1fr] gap-4">
      {/* Sidebar list */}
      <aside className="space-y-2">
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => createBlank(null)}
            disabled={pending}
            className="card-soft p-3 text-sm text-rouge hover:bg-rouge-tint/40 transition-colors"
          >
            + 新筆記
          </button>
          <button
            type="button"
            onClick={() => createBlank("rant")}
            disabled={pending}
            title="私密、半隱藏。一年後變成超好笑的回憶。"
            className="rounded-md border border-dashed border-rouge/30 p-3 text-sm text-rouge-deep bg-rouge-tint/30 hover:bg-rouge-tint/60 transition-colors"
          >
            🌶️ 寫吐槽
          </button>
        </div>

        {/* Filter chips */}
        {notes.length > 0 && (
          <div className="flex flex-wrap gap-1 px-1 pt-1">
            <FilterChip
              label={`全部 ${counts.all}`}
              active={filter === "all"}
              onClick={() => setFilter("all")}
            />
            <FilterChip
              label={`📝 ${counts.plan}`}
              title="一般筆記 + 性格卡"
              active={filter === "plan"}
              onClick={() => setFilter("plan")}
            />
            <FilterChip
              label={`💗 ${counts.mood}`}
              title="開心 / 焦慮 / 想想"
              active={filter === "mood"}
              onClick={() => setFilter("mood")}
            />
            <FilterChip
              label={`🌶️ ${counts.rant}`}
              title="吐槽日記（半隱藏）"
              active={filter === "rant"}
              onClick={() => setFilter("rant")}
            />
          </div>
        )}

        {filtered.length === 0 ? (
          <div className="text-center text-ink-soft text-sm py-6">
            {notes.length === 0
              ? "還沒有任何筆記"
              : "這個分類目前是空的"}
          </div>
        ) : (
          <ul className="space-y-1.5">
            {filtered.map((n) => {
              const isPersonality = isPersonalityNote(n.title);
              const mm = moodOf(n);
              return (
                <li key={n.id}>
                  <button
                    type="button"
                    onClick={() => setActiveId(n.id)}
                    className={cn(
                      "w-full text-left p-3 rounded-lg border transition-colors",
                      active?.id === n.id
                        ? "bg-rouge-tint/60 border-rouge/40"
                        : "bg-white border-line-soft hover:border-rouge/30",
                      n.mood === "rant" && active?.id !== n.id && "bg-rouge-tint/15 border-rouge/15",
                    )}
                  >
                    <div className="font-medium text-sm truncate flex items-center gap-1.5">
                      {mm && (
                        <span className="text-[13px] leading-none" aria-hidden>
                          {mm.emoji}
                        </span>
                      )}
                      {isPersonality && (
                        <span className="text-[10px] uppercase tracking-wider text-plum-deep font-medium">
                          ✦ 卡片
                        </span>
                      )}
                      {n.isPrivate && (
                        <span className="text-[10px] text-ink-mute" title="私密">
                          🔒
                        </span>
                      )}
                      <span className="truncate">{n.title}</span>
                    </div>
                    <div className="text-xs text-ink-soft truncate mt-0.5">
                      {n.content ? stripMarkdown(n.content).slice(0, 60) : "（空白）"}
                    </div>
                    <div className="text-[11px] text-ink-mute mt-1">
                      {formatDateTW(n.updatedAt)}
                    </div>
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </aside>

      {/* Editor */}
      <div className="min-h-[28rem]">
        {active ? (
          <NoteEditor
            key={active.id}
            token={token}
            note={active}
            personalityKey={personalityKey}
            projectBudgetTwd={projectBudgetTwd}
            projectGuests={projectGuests}
          />
        ) : (
          <div className="card-soft p-16 text-center text-ink-soft">
            點左側「+ 新筆記」或「🌶️ 寫吐槽」開始記錄。
          </div>
        )}
      </div>
    </div>
  );
}

function FilterChip({
  label,
  title,
  active,
  onClick,
}: {
  label: string;
  title?: string;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      title={title}
      className={cn(
        "text-[11px] px-2 py-0.5 rounded-full border transition-colors",
        active
          ? "bg-rouge text-white border-rouge"
          : "bg-white border-line-soft text-ink-soft hover:border-rouge/30",
      )}
    >
      {label}
    </button>
  );
}

function NoteEditor({
  token,
  note,
  personalityKey,
  projectBudgetTwd,
  projectGuests,
}: {
  token: string;
  note: Note;
  personalityKey?: PersonalityKey | null;
  projectBudgetTwd?: number | null;
  projectGuests?: number | null;
}) {
  const [title, setTitle] = useState(note.title);
  const [content, setContent] = useState(note.content);
  const [pending, start] = useTransition();
  const [saved, setSaved] = useState(false);

  const isPersonality = isPersonalityNote(note.title);
  const mm = moodOf(note);
  const isRant = note.mood === "rant";
  const collapseByDefault = shouldCollapseRant(note);
  const [rantRevealed, setRantRevealed] = useState(!collapseByDefault);
  const retroText = isRant ? rantRetrospective(daysSinceCreated(note)) : null;

  // Default mode: always preview unless the user explicitly created a blank note
  // (title === "新筆記" && content is empty). Personality notes are always preview.
  const isBlankUserNote =
    !isPersonality && (note.title === "新筆記" || note.title === "🌶️ 新吐槽") && note.content.trim() === "";
  const [mode, setMode] = useState<"preview" | "edit">(
    isBlankUserNote ? "edit" : "preview",
  );

  const dirty = title !== note.title || content !== note.content;

  function save() {
    if (!dirty) return;
    setSaved(false);
    start(async () => {
      const fd = new FormData();
      fd.set("title", title);
      fd.set("content", content);
      await updateNoteAction(token, note.id, fd);
      setSaved(true);
      setTimeout(() => setSaved(false), 2500);
    });
  }

  function remove() {
    if (!confirm(`刪除筆記「${note.title}」？`)) return;
    start(async () => {
      await deleteNoteAction(token, note.id);
    });
  }

  function setMood(key: string | null) {
    start(async () => {
      await setNoteMoodAction(token, note.id, key, key === "rant" ? note.rantCategory : null);
    });
  }
  function setRantCat(key: string) {
    start(async () => {
      await setNoteMoodAction(token, note.id, "rant", key);
    });
  }
  function togglePrivacy() {
    start(async () => {
      await setNotePrivacyAction(token, note.id, !note.isPrivate);
    });
  }

  return (
    <div
      className={cn(
        "card-soft p-5 sm:p-6 flex flex-col gap-3 h-full transition-colors",
        isRant && "bg-gradient-to-br from-rouge-tint/30 via-paper to-paper border-rouge/20",
      )}
    >
      {/* Title row */}
      {mode === "edit" ? (
        <Input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          onBlur={save}
          placeholder={isRant ? "今天的雷點是…" : "筆記標題…"}
          maxLength={120}
          className="!text-lg !font-semibold !border-0 !shadow-none focus:!ring-0 px-0"
        />
      ) : (
        <h2 className="font-serif text-xl sm:text-2xl text-ink leading-tight flex items-center gap-2 flex-wrap">
          {mm && <span aria-hidden>{mm.emoji}</span>}
          <span>{title}</span>
          {note.isPrivate && (
            <span
              className="text-[11px] px-1.5 py-0.5 rounded-full bg-ink/8 text-ink-soft border border-line-soft"
              title="只有持有編輯連結的人看得到"
            >
              🔒 私密
            </span>
          )}
        </h2>
      )}

      {/* Meta row */}
      <div className="flex items-center justify-between flex-wrap gap-2 text-xs text-ink-soft border-b border-line-soft pb-2">
        <div>
          最後更新：{formatDateTW(note.updatedAt)}
          {saved && <span className="text-jade ml-3">✓ 已儲存</span>}
          {dirty && !saved && (
            <span className="text-gold ml-3">● 未儲存</span>
          )}
        </div>
        <div className="flex items-center gap-1 bg-paper-deep/40 rounded-md p-0.5">
          <ModeTab
            label="預覽"
            active={mode === "preview"}
            onClick={() => {
              if (dirty) save();
              setMode("preview");
            }}
          />
          <ModeTab
            label="編輯"
            active={mode === "edit"}
            onClick={() => setMode("edit")}
          />
        </div>
      </div>

      {/* Mood + privacy controls (hide for the auto-generated personality card) */}
      {!isPersonality && (
        <div className="flex items-start justify-between gap-3 flex-wrap pt-1">
          <div className="flex items-center gap-1 flex-wrap">
            <span className="text-[10.5px] uppercase tracking-[0.18em] text-ink-mute mr-1">心情</span>
            {MOODS.map((m) => (
              <button
                key={m.key}
                type="button"
                onClick={() =>
                  setMood(note.mood === m.key ? null : m.key)
                }
                title={m.label}
                disabled={pending}
                className={cn(
                  "text-[14px] w-7 h-7 rounded-full border transition-all flex items-center justify-center",
                  note.mood === m.key
                    ? "border-rouge bg-rouge-tint ring-1 ring-rouge-soft scale-110"
                    : "border-line-soft bg-white hover:border-rouge/30",
                )}
              >
                {m.emoji}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={togglePrivacy}
            disabled={pending}
            className={cn(
              "text-[11px] px-2 py-1 rounded-full border transition-colors",
              note.isPrivate
                ? "bg-ink/8 border-ink-soft/20 text-ink"
                : "bg-white border-line-soft text-ink-soft hover:border-rouge/30",
            )}
            title="私密筆記不會出現在分享連結中"
          >
            {note.isPrivate ? "🔒 私密" : "🌐 共享"}
          </button>
        </div>
      )}

      {/* Rant sub-category picker */}
      {isRant && (
        <div className="flex items-center gap-1.5 flex-wrap pt-1">
          <span className="text-[10.5px] uppercase tracking-[0.18em] text-ink-mute mr-1">對象</span>
          {RANT_CATEGORIES.map((c) => (
            <button
              key={c.key}
              type="button"
              onClick={() => setRantCat(c.key)}
              disabled={pending}
              className={cn(
                "text-[11px] px-2 py-1 rounded-full border transition-colors flex items-center gap-1",
                note.rantCategory === c.key
                  ? "bg-rouge text-white border-rouge"
                  : "bg-white border-line-soft text-ink-soft hover:border-rouge/30",
              )}
            >
              <span>{c.emoji}</span>
              <span>{c.label}</span>
            </button>
          ))}
        </div>
      )}

      {/* Retrospective banner for old rants */}
      {retroText && (
        <div className="rounded-lg border border-rouge/30 bg-gradient-to-r from-rouge-tint/40 to-gold-soft/30 px-3 py-2 text-[12.5px] text-ink leading-snug">
          <span className="mr-2">📜</span>
          <span className="font-medium">{retroText}</span>
        </div>
      )}

      {/* Content area */}
      {mode === "edit" ? (
        <Textarea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          onBlur={save}
          placeholder={
            isRant
              ? "今天的世界末日是什麼？罵完一年後再回來看…"
              : "支援簡易 Markdown：**粗體**、列表「1. 」、空行=段落…"
          }
          className="flex-1 min-h-[24rem] !border-0 !shadow-none focus:!ring-0 px-0 text-[15px] leading-[1.85] font-mono"
        />
      ) : isPersonality && personalityKey ? (
        <PersonalityNoteCard
          personalityKey={personalityKey}
          projectBudgetTwd={projectBudgetTwd ?? null}
          projectGuests={projectGuests ?? null}
        />
      ) : isRant && !rantRevealed ? (
        <button
          type="button"
          onClick={() => setRantRevealed(true)}
          className="flex-1 min-h-[14rem] flex flex-col items-center justify-center gap-3 text-center bg-rouge-tint/20 border border-dashed border-rouge/30 rounded-xl px-6 py-10 hover:bg-rouge-tint/30 transition-colors"
        >
          <span className="text-5xl" aria-hidden>📜</span>
          <p className="text-[14px] text-ink-soft leading-relaxed max-w-xs">
            這則吐槽已經過了一年。<br />
            <span className="font-medium text-ink">確定要打開回憶嗎？</span>
          </p>
          <span className="text-[11px] text-rouge-deep">點我打開 →</span>
        </button>
      ) : (
        <div className="flex-1 min-h-[24rem]">
          <MarkdownPreview text={content} />
        </div>
      )}

      <div className="flex justify-between items-center pt-3 border-t border-line-soft">
        <button
          type="button"
          onClick={remove}
          className="text-xs text-ink-soft hover:text-rouge"
        >
          刪除這則筆記
        </button>
        <Button
          type="button"
          size="sm"
          onClick={save}
          disabled={pending || !dirty}
        >
          {pending ? "儲存中…" : dirty ? "儲存" : "已儲存"}
        </Button>
      </div>
    </div>
  );
}

function ModeTab({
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
        "px-2.5 py-0.5 rounded text-[11px] font-medium transition-colors",
        active
          ? "bg-white text-rouge-deep shadow-[var(--shadow-soft)]"
          : "text-ink-soft hover:text-ink",
      )}
    >
      {label}
    </button>
  );
}

/* ─── Personality note: special card view ────────────────── */

function PersonalityNoteCard({
  personalityKey,
  projectBudgetTwd,
  projectGuests,
}: {
  personalityKey: PersonalityKey;
  projectBudgetTwd: number | null;
  projectGuests: number | null;
}) {
  const p = getPersonality(personalityKey);

  const tone = {
    rouge: {
      ring: "ring-rouge-soft/70",
      bg: "from-rouge-tint/70 via-paper to-plum-soft/30",
      band: "from-rouge via-rouge-deep to-plum",
      halo: "from-rouge-tint via-rouge-soft to-rouge-tint",
      stamp: "border-rouge/30 text-rouge-deep",
      accent: "text-rouge-deep",
    },
    plum: {
      ring: "ring-plum-soft/70",
      bg: "from-plum-soft/55 via-paper to-rouge-tint/40",
      band: "from-plum via-plum-deep to-rouge",
      halo: "from-plum-soft via-rouge-tint to-plum-soft",
      stamp: "border-plum/30 text-plum-deep",
      accent: "text-plum-deep",
    },
    gold: {
      ring: "ring-gold/35",
      bg: "from-gold-soft/55 via-paper to-rouge-tint/35",
      band: "from-gold via-rouge to-plum",
      halo: "from-gold-soft via-paper-deep to-gold-soft",
      stamp: "border-gold/35 text-gold",
      accent: "text-gold",
    },
    jade: {
      ring: "ring-jade/35",
      bg: "from-jade-soft/55 via-paper to-plum-soft/30",
      band: "from-jade via-gold to-rouge",
      halo: "from-jade-soft via-paper-deep to-jade-soft",
      stamp: "border-jade/35 text-jade",
      accent: "text-jade",
    },
  }[p.accent];

  return (
    <article
      className={cn(
        "relative rounded-2xl border border-line/80 ring-[5px] overflow-hidden",
        "shadow-[0_16px_36px_-20px_rgba(42,35,41,0.18),0_1px_3px_rgba(42,35,41,0.04)]",
        tone.ring,
      )}
    >
      <div className={cn("absolute top-0 inset-x-0 h-[2.5px] bg-gradient-to-r", tone.band)} />
      <div className={cn("absolute bottom-0 inset-x-0 h-[2.5px] bg-gradient-to-r", tone.band)} />
      <div className={cn("absolute inset-0 bg-gradient-to-br opacity-90 pointer-events-none", tone.bg)} />

      <div className="relative px-6 py-7 sm:px-9 sm:py-9">
        <div className="flex items-center justify-between mb-5">
          <div className={cn(
            "inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full border bg-white/65 backdrop-blur",
            tone.stamp,
          )}>
            <span className="text-[9px] uppercase tracking-[0.2em] font-medium">
              Wedding Personality
            </span>
          </div>
          <div className="text-[9px] uppercase tracking-[0.22em] text-ink-mute font-medium">
            WeddingDoor
          </div>
        </div>

        {/* Emoji + Title */}
        <div className="text-center mb-5">
          <div className="relative inline-flex items-center justify-center mb-3">
            <div
              className={cn(
                "absolute inset-0 -m-1.5 rounded-full blur-lg opacity-60 bg-gradient-to-br",
                tone.halo,
              )}
              aria-hidden
            />
            <div className={cn(
              "relative w-20 h-20 rounded-full bg-white/75 backdrop-blur",
              "ring-1 ring-line border border-white/80 shadow-[var(--shadow-soft)]",
              "flex items-center justify-center text-[3rem] leading-none",
            )}>
              <span aria-hidden>{p.emoji}</span>
            </div>
          </div>
          <h3 className="font-serif text-[1.7rem] leading-[1.1] text-ink tracking-tight">
            {p.title}
          </h3>
          <div className={cn("flex items-center justify-center gap-3 my-3 opacity-70", tone.accent)} aria-hidden>
            <span className="h-px w-10 bg-current" />
            <span className="text-[10px]">✦</span>
            <span className="h-px w-10 bg-current" />
          </div>
          <p className="text-[13.5px] text-ink-soft leading-[1.75] max-w-md mx-auto">
            {p.blurb}
          </p>
        </div>

        {/* Stats */}
        <div className="bg-white/55 backdrop-blur rounded-xl border border-line-soft px-3 py-3.5 mb-5">
          <div className="grid grid-cols-3 divide-x divide-line/70">
            <StatCol
              label="建議籌備"
              value={`${p.prepMonths.min}–${p.prepMonths.max}`}
              unit="個月"
              tone={tone.accent}
            />
            <StatCol
              label="預算範圍"
              value={`${Math.round(p.budgetTwd.min / 10000)}–${Math.round(p.budgetTwd.max / 10000)}`}
              unit="萬"
              tone={tone.accent}
            />
            <StatCol
              label="預估賓客"
              value={projectGuests !== null ? String(projectGuests) : "—"}
              unit="人"
              tone={tone.accent}
            />
          </div>
          {projectBudgetTwd !== null && projectBudgetTwd > 0 && (
            <div className="mt-3 pt-3 border-t border-line/50 text-center">
              <span className="text-[10.5px] uppercase tracking-[0.18em] text-ink-mute mr-2">
                你填的預算
              </span>
              <span className={cn("font-serif text-[1.05rem] tabular-nums", tone.accent)}>
                約 NT$ {Math.round(projectBudgetTwd / 10000)} 萬
              </span>
            </div>
          )}
        </div>

        {/* Watchouts */}
        <div className="bg-white/55 backdrop-blur rounded-xl border border-line-soft px-5 py-4">
          <div className="flex items-center justify-between mb-3">
            <div className={cn(
              "inline-flex items-center gap-1.5 text-[10.5px] uppercase tracking-[0.18em] font-medium",
              tone.accent,
            )}>
              <span aria-hidden>⚠</span>
              <span>Top 3 容易踩雷</span>
            </div>
            <span className="text-[9.5px] uppercase tracking-[0.2em] text-ink-mute">
              先看這些
            </span>
          </div>
          <ol className="space-y-2">
            {p.watchouts.map((w, i) => (
              <li key={w} className="text-[13px] text-ink leading-snug flex items-start gap-3">
                <span className={cn(
                  "flex-shrink-0 w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-serif tabular-nums font-semibold mt-0.5 bg-white border",
                  tone.stamp,
                )}>
                  {i + 1}
                </span>
                <span className="pt-px">{w}</span>
              </li>
            ))}
          </ol>
        </div>

        <p className="text-center text-[11px] text-ink-mute mt-5 italic">
          這張性格卡只是起點，你可以隨時調整下面預填的所有內容。
        </p>
      </div>
    </article>
  );
}

function StatCol({
  label,
  value,
  unit,
  tone,
}: {
  label: string;
  value: string;
  unit: string;
  tone: string;
}) {
  return (
    <div className="text-center px-2">
      <div className="text-[9.5px] uppercase tracking-[0.18em] text-ink-mute mb-1.5 font-medium">
        {label}
      </div>
      <div className="flex items-baseline justify-center gap-1">
        <span className={cn(
          "font-serif text-[1.4rem] leading-none tabular-nums tracking-tight",
          tone,
        )}>
          {value}
        </span>
        <span className="text-[10.5px] text-ink-soft">{unit}</span>
      </div>
    </div>
  );
}

/* ─── Lightweight markdown preview for ordinary notes ───────── */

function MarkdownPreview({ text }: { text: string }) {
  const blocks = useMemo(() => parseMarkdown(text), [text]);
  if (blocks.length === 0) {
    return (
      <div className="text-sm text-ink-mute italic py-4">
        （這則筆記是空的 — 切到「編輯」開始寫）
      </div>
    );
  }
  return (
    <div className="space-y-3 text-[15px] leading-[1.85] text-ink">
      {blocks.map((b, i) => renderBlock(b, i))}
    </div>
  );
}

type Block =
  | { kind: "p"; text: string }
  | { kind: "ol"; items: string[] }
  | { kind: "ul"; items: string[] }
  | { kind: "h"; level: 2 | 3; text: string };

function parseMarkdown(src: string): Block[] {
  const lines = src.replace(/\r\n/g, "\n").split("\n");
  const out: Block[] = [];
  let buf: string[] = [];

  const flushP = () => {
    const text = buf.join(" ").trim();
    if (text) out.push({ kind: "p", text });
    buf = [];
  };

  for (let i = 0; i < lines.length; i++) {
    const raw = lines[i];
    const line = raw.trim();

    if (!line) {
      flushP();
      continue;
    }
    // headings
    const h = /^(#{2,3})\s+(.+)$/.exec(line);
    if (h) {
      flushP();
      out.push({ kind: "h", level: (h[1].length as 2 | 3), text: h[2] });
      continue;
    }
    // ordered list
    if (/^\d+\.\s+/.test(line)) {
      flushP();
      const items: string[] = [];
      while (i < lines.length && /^\d+\.\s+/.test(lines[i].trim())) {
        items.push(lines[i].trim().replace(/^\d+\.\s+/, ""));
        i++;
      }
      i--;
      out.push({ kind: "ol", items });
      continue;
    }
    // unordered list
    if (/^[-*]\s+/.test(line)) {
      flushP();
      const items: string[] = [];
      while (i < lines.length && /^[-*]\s+/.test(lines[i].trim())) {
        items.push(lines[i].trim().replace(/^[-*]\s+/, ""));
        i++;
      }
      i--;
      out.push({ kind: "ul", items });
      continue;
    }
    buf.push(line);
  }
  flushP();
  return out;
}

function renderBlock(b: Block, i: number) {
  if (b.kind === "h") {
    if (b.level === 2)
      return (
        <h3 key={i} className="font-serif text-xl text-ink mt-4 mb-1">
          {renderInline(b.text)}
        </h3>
      );
    return (
      <h4 key={i} className="font-medium text-base text-ink mt-3 mb-1">
        {renderInline(b.text)}
      </h4>
    );
  }
  if (b.kind === "ol") {
    return (
      <ol key={i} className="list-decimal pl-5 space-y-1 marker:text-rouge marker:font-medium">
        {b.items.map((it, j) => (
          <li key={j}>{renderInline(it)}</li>
        ))}
      </ol>
    );
  }
  if (b.kind === "ul") {
    return (
      <ul key={i} className="list-disc pl-5 space-y-1 marker:text-rouge">
        {b.items.map((it, j) => (
          <li key={j}>{renderInline(it)}</li>
        ))}
      </ul>
    );
  }
  return (
    <p key={i} className="whitespace-pre-wrap">
      {renderInline(b.text)}
    </p>
  );
}

/** Inline parser: **bold** + automatic linkification. */
function renderInline(text: string): React.ReactNode {
  const parts: React.ReactNode[] = [];
  // First split by **bold**
  const boldRx = /\*\*(.+?)\*\*/g;
  let last = 0;
  let m: RegExpExecArray | null;
  let k = 0;
  while ((m = boldRx.exec(text)) !== null) {
    if (m.index > last) parts.push(linkify(text.slice(last, m.index), k++));
    parts.push(
      <strong key={`b${k++}`} className="font-semibold text-ink">
        {m[1]}
      </strong>,
    );
    last = m.index + m[0].length;
  }
  if (last < text.length) parts.push(linkify(text.slice(last), k++));
  return parts;
}

function linkify(text: string, key: number): React.ReactNode {
  const rx = /https?:\/\/[^\s)]+/g;
  const out: React.ReactNode[] = [];
  let last = 0;
  let m: RegExpExecArray | null;
  let k = 0;
  while ((m = rx.exec(text)) !== null) {
    if (m.index > last) out.push(text.slice(last, m.index));
    out.push(
      <a
        key={`l${key}-${k++}`}
        href={m[0]}
        target="_blank"
        rel="noopener noreferrer"
        className="text-rouge underline decoration-rouge/40 hover:decoration-rouge"
      >
        {m[0]}
      </a>,
    );
    last = m.index + m[0].length;
  }
  if (last < text.length) out.push(text.slice(last));
  return out.length === 1 ? out[0] : <span key={`s${key}`}>{out}</span>;
}

/* ─── Helpers ───────────────────────────────────────────── */

function isPersonalityNote(title: string): boolean {
  return /婚禮性格卡|Wedding Personality/i.test(title);
}

function stripMarkdown(s: string): string {
  return s
    .replace(/\*\*(.+?)\*\*/g, "$1")
    .replace(/^[-*]\s+/gm, "")
    .replace(/^\d+\.\s+/gm, "")
    .replace(/^#+\s+/gm, "");
}
