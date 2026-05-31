"use client";

import { useCallback, useMemo, useState } from "react";
import { Input, Label, Textarea } from "@/components/ui/input";
import { SectionHeader } from "./home-section";
import { updatePageContentAction } from "../actions";
import { useAutoSave } from "@/lib/use-autosave";
import { useRegisterAutoSave } from "../autosave-context";
import { SectionStatusPill } from "../save-status-bar";
import type { StoryContent, StoryChapter } from "@/lib/website";

type Page = { id: string; title: string; content: unknown; isPublic: boolean };

function newId() {
  return Math.random().toString(36).slice(2, 10);
}

type StoryForm = { lead: string; chapters: StoryChapter[] };

export function StorySection({
  token,
  page,
  previewUrl,
}: {
  token: string;
  page?: Page;
  previewUrl: string;
}) {
  const initialContent: StoryContent =
    (page?.content && typeof page.content === "object"
      ? (page.content as StoryContent)
      : null) ?? {};

  const initial = useMemo<StoryForm>(
    () => ({
      lead: initialContent.lead ?? "",
      chapters: initialContent.chapters ?? [],
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );

  const [form, setForm] = useState<StoryForm>(initial);

  const save = useCallback(
    async (data: StoryForm) => {
      await updatePageContentAction(
        token,
        "story",
        {
          title: page?.title ?? "新人故事",
          content: data as unknown as Parameters<
            typeof updatePageContentAction
          >[2]["content"],
        },
        { skipRevalidate: true },
      );
    },
    [token, page?.title],
  );

  const auto = useAutoSave({ data: form, initial, save });
  useRegisterAutoSave("story", "新人故事", auto);

  function addChapter() {
    setForm((f) => ({
      ...f,
      chapters: [...f.chapters, { id: newId(), title: "", body: "" }],
    }));
  }

  function updateChapter(id: string, patch: Partial<StoryChapter>) {
    setForm((f) => ({
      ...f,
      chapters: f.chapters.map((c) =>
        c.id === id ? { ...c, ...patch } : c,
      ),
    }));
  }

  function removeChapter(id: string) {
    if (!confirm("確定要刪除這個段落？")) return;
    setForm((f) => ({
      ...f,
      chapters: f.chapters.filter((c) => c.id !== id),
    }));
  }

  function move(id: string, dir: -1 | 1) {
    setForm((f) => {
      const i = f.chapters.findIndex((c) => c.id === id);
      if (i < 0) return f;
      const j = i + dir;
      if (j < 0 || j >= f.chapters.length) return f;
      const next = f.chapters.slice();
      [next[i], next[j]] = [next[j], next[i]];
      return { ...f, chapters: next };
    });
  }

  return (
    <div className="space-y-5">
      <SectionHeader
        title="新人故事"
        description="從怎麼認識、什麼時候在一起、誰先求婚、求婚地點…用一兩段話分享，賓客看了會更期待這場婚禮。"
        token={token}
        pageKey="story"
        isPublic={page?.isPublic ?? true}
        previewUrl={`${previewUrl}#story`}
        statusPill={
          <SectionStatusPill status={auto.status} isDirty={auto.isDirty} />
        }
      />

      <div className="card-soft p-6 space-y-5">
        <div>
          <Label htmlFor="story-lead">開場語（顯示在故事段落最上方）</Label>
          <Textarea
            id="story-lead"
            value={form.lead}
            onChange={(e) => setForm((f) => ({ ...f, lead: e.target.value }))}
            rows={3}
            placeholder="例：我們從大學社團相識，到一起走過七年，到 2025 年的某個夏天，他在我們第一次約會的小店求婚…"
            maxLength={500}
          />
        </div>

        <div>
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-semibold">段落（章節）</h3>
            <button
              type="button"
              onClick={addChapter}
              className="text-sm text-rouge hover:text-rouge-deep"
            >
              + 新增段落
            </button>
          </div>

          {form.chapters.length === 0 ? (
            <div className="text-center py-10 text-ink-soft text-sm">
              還沒有任何段落。點上方「新增段落」開始撰寫。
            </div>
          ) : (
            <ul className="space-y-4">
              {form.chapters.map((c, i) => (
                <li
                  key={c.id}
                  className="rounded-lg border border-line-soft p-4 bg-paper-deep/20 space-y-3"
                >
                  <div className="flex items-center justify-between text-xs text-ink-soft">
                    <span>第 {i + 1} 段</span>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => move(c.id, -1)}
                        disabled={i === 0}
                        className="hover:text-rouge disabled:opacity-30"
                        aria-label="上移"
                      >
                        ↑
                      </button>
                      <button
                        type="button"
                        onClick={() => move(c.id, 1)}
                        disabled={i === form.chapters.length - 1}
                        className="hover:text-rouge disabled:opacity-30"
                        aria-label="下移"
                      >
                        ↓
                      </button>
                      <button
                        type="button"
                        onClick={() => removeChapter(c.id)}
                        className="hover:text-rouge"
                        aria-label="刪除"
                      >
                        ✕
                      </button>
                    </div>
                  </div>

                  <Input
                    placeholder="標題（如：「初次見面」「他求婚的那天」…）"
                    value={c.title}
                    onChange={(e) =>
                      updateChapter(c.id, { title: e.target.value })
                    }
                  />
                  <Textarea
                    placeholder="這一段想說的故事…（可以多行）"
                    value={c.body}
                    onChange={(e) =>
                      updateChapter(c.id, { body: e.target.value })
                    }
                    rows={5}
                  />
                  <Input
                    type="url"
                    placeholder="照片網址（選填）"
                    value={c.photoUrl ?? ""}
                    onChange={(e) =>
                      updateChapter(c.id, {
                        photoUrl: e.target.value || undefined,
                      })
                    }
                  />
                  {c.photoUrl && (
                    /* eslint-disable-next-line @next/next/no-img-element */
                    <img
                      src={c.photoUrl}
                      alt=""
                      className="w-full max-h-48 object-cover rounded-md border border-line-soft"
                    />
                  )}
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}

