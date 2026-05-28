"use client";

import { useMemo, useState, useTransition } from "react";

import type { Note } from "@prisma/client";

import { cn, formatDateTW } from "@/lib/utils";

import { moodOf, type MoodKey } from "@/lib/mood";

import { type PersonalityKey } from "@/lib/wizard";

import { addNoteAction } from "./actions";

import { FilterChip } from "./filter-chip";

import { NoteEditor } from "./notes-pane";

import { isPersonalityNote, stripMarkdown } from "./notes-utils";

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
