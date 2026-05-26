"use client";

import { useState, useTransition } from "react";
import type { Note } from "@prisma/client";
import { Button } from "@/components/ui/button";
import { Input, Textarea } from "@/components/ui/input";
import { cn, formatDateTW } from "@/lib/utils";
import {
  addNoteAction,
  deleteNoteAction,
  updateNoteAction,
} from "./actions";

export function NotesEditor({
  token,
  notes,
}: {
  token: string;
  notes: Note[];
}) {
  const [activeId, setActiveId] = useState<string | null>(
    notes[0]?.id ?? null,
  );
  const [pending, start] = useTransition();

  function createBlank() {
    start(async () => {
      const fd = new FormData();
      fd.set("title", "新筆記");
      fd.set("content", "");
      const newId = await addNoteAction(token, fd);
      if (typeof newId === "string") setActiveId(newId);
    });
  }

  const active = notes.find((n) => n.id === activeId) ?? notes[0] ?? null;

  return (
    <div className="grid lg:grid-cols-[18rem,1fr] gap-4">
      {/* Sidebar list */}
      <aside className="space-y-2">
        <button
          type="button"
          onClick={createBlank}
          disabled={pending}
          className="w-full card-soft p-3 text-sm text-rouge hover:bg-rouge-tint/40 transition-colors"
        >
          + 新增筆記
        </button>

        {notes.length === 0 ? (
          <div className="text-center text-ink-soft text-sm py-6">
            還沒有任何筆記
          </div>
        ) : (
          <ul className="space-y-1.5">
            {notes.map((n) => (
              <li key={n.id}>
                <button
                  type="button"
                  onClick={() => setActiveId(n.id)}
                  className={cn(
                    "w-full text-left p-3 rounded-lg border transition-colors",
                    active?.id === n.id
                      ? "bg-rouge-tint/60 border-rouge/40"
                      : "bg-white border-line-soft hover:border-rouge/30",
                  )}
                >
                  <div className="font-medium text-sm truncate">{n.title}</div>
                  <div className="text-xs text-ink-soft truncate mt-0.5">
                    {n.content ? n.content.slice(0, 60) : "（空白）"}
                  </div>
                  <div className="text-[11px] text-ink-mute mt-1">
                    {formatDateTW(n.updatedAt)}
                  </div>
                </button>
              </li>
            ))}
          </ul>
        )}
      </aside>

      {/* Editor */}
      <div className="min-h-[28rem]">
        {active ? (
          <NoteEditor key={active.id} token={token} note={active} />
        ) : (
          <div className="card-soft p-16 text-center text-ink-soft">
            點左側「+ 新增筆記」開始記錄。
          </div>
        )}
      </div>
    </div>
  );
}

function NoteEditor({ token, note }: { token: string; note: Note }) {
  const [title, setTitle] = useState(note.title);
  const [content, setContent] = useState(note.content);
  const [pending, start] = useTransition();
  const [saved, setSaved] = useState(false);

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

  return (
    <div className="card-soft p-5 sm:p-6 flex flex-col gap-3 h-full">
      <Input
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        onBlur={save}
        placeholder="筆記標題…"
        maxLength={120}
        className="!text-lg !font-semibold !border-0 !shadow-none focus:!ring-0 px-0"
      />
      <div className="text-xs text-ink-soft border-b border-line-soft pb-2">
        最後更新：{formatDateTW(note.updatedAt)}
        {saved && <span className="text-jade ml-3">✓ 已儲存</span>}
        {dirty && !saved && (
          <span className="text-gold ml-3">● 未儲存</span>
        )}
      </div>
      <Textarea
        value={content}
        onChange={(e) => setContent(e.target.value)}
        onBlur={save}
        placeholder="想到的點子、和廠商的通話記錄、要給司儀的稿子、清單以外的待辦…"
        className="flex-1 min-h-[24rem] !border-0 !shadow-none focus:!ring-0 px-0 text-[15px] leading-[1.85]"
      />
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
