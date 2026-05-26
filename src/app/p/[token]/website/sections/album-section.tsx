"use client";

import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Input, Label, Textarea } from "@/components/ui/input";
import { SectionHeader } from "./home-section";
import { updatePageContentAction } from "../actions";
import type { AlbumContent, AlbumPhoto } from "@/lib/website";

type Page = { id: string; title: string; content: unknown; isPublic: boolean };

function newId() {
  return Math.random().toString(36).slice(2, 10);
}

export function AlbumSection({
  token,
  page,
  previewUrl,
}: {
  token: string;
  page?: Page;
  previewUrl: string;
}) {
  const initial: AlbumContent =
    (page?.content && typeof page.content === "object"
      ? (page.content as AlbumContent)
      : null) ?? {};

  const [intro, setIntro] = useState(initial.intro ?? "");
  const [photos, setPhotos] = useState<AlbumPhoto[]>(initial.photos ?? []);
  const [newUrl, setNewUrl] = useState("");
  const [newCaption, setNewCaption] = useState("");
  const [pending, start] = useTransition();
  const [saved, setSaved] = useState(false);

  function addPhoto() {
    const url = newUrl.trim();
    if (!url) return;
    setPhotos([...photos, { id: newId(), url, caption: newCaption.trim() || undefined }]);
    setNewUrl("");
    setNewCaption("");
  }

  function removePhoto(id: string) {
    setPhotos((ps) => ps.filter((p) => p.id !== id));
  }

  function updateCaption(id: string, caption: string) {
    setPhotos((ps) => ps.map((p) => (p.id === id ? { ...p, caption } : p)));
  }

  function move(id: string, dir: -1 | 1) {
    setPhotos((ps) => {
      const i = ps.findIndex((p) => p.id === id);
      if (i < 0) return ps;
      const j = i + dir;
      if (j < 0 || j >= ps.length) return ps;
      const next = ps.slice();
      [next[i], next[j]] = [next[j], next[i]];
      return next;
    });
  }

  function save() {
    setSaved(false);
    start(async () => {
      await updatePageContentAction(token, "album", {
        title: page?.title ?? "相簿",
        content: { intro, photos } as unknown as Parameters<
          typeof updatePageContentAction
        >[2]["content"],
      });
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    });
  }

  return (
    <div className="space-y-5">
      <SectionHeader
        title="相簿"
        description="把婚紗照、求婚當天、訂婚活動的照片放上來。先支援用照片網址（例：Imgur / Google Photos / 雲端公開連結），未來會推出上傳。"
        token={token}
        pageKey="album"
        isPublic={page?.isPublic ?? true}
        previewUrl={`${previewUrl}#album`}
      />

      <div className="card-soft p-6 space-y-5">
        <div>
          <Label htmlFor="album-intro">開場語（選填）</Label>
          <Textarea
            id="album-intro"
            value={intro}
            onChange={(e) => setIntro(e.target.value)}
            rows={2}
            placeholder="例：婚紗照拍攝於 2025 年秋天，謝謝攝影師讓我們留下這些回憶。"
            maxLength={300}
          />
        </div>

        <div className="border-t border-line-soft pt-5">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-semibold">照片（{photos.length} 張）</h3>
          </div>

          <div className="grid sm:grid-cols-[2fr,1fr,auto] gap-2 mb-4 p-3 bg-paper-deep/30 rounded-lg">
            <Input
              type="url"
              placeholder="照片網址（https://...）"
              value={newUrl}
              onChange={(e) => setNewUrl(e.target.value)}
            />
            <Input
              placeholder="圖片說明（選填）"
              value={newCaption}
              onChange={(e) => setNewCaption(e.target.value)}
            />
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={addPhoto}
              disabled={!newUrl.trim()}
            >
              + 加入
            </Button>
          </div>

          {photos.length === 0 ? (
            <p className="text-center py-8 text-ink-soft text-sm">
              還沒有照片。從上方加入第一張。
            </p>
          ) : (
            <ul className="grid sm:grid-cols-2 gap-4">
              {photos.map((p, i) => (
                <li
                  key={p.id}
                  className="rounded-lg border border-line-soft overflow-hidden bg-white"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={p.url}
                    alt={p.caption ?? `photo ${i + 1}`}
                    className="w-full aspect-[4/3] object-cover bg-paper-deep"
                  />
                  <div className="p-3 space-y-2">
                    <Input
                      placeholder="圖片說明"
                      value={p.caption ?? ""}
                      onChange={(e) => updateCaption(p.id, e.target.value)}
                    />
                    <div className="flex items-center justify-between text-xs">
                      <div className="flex gap-2 text-ink-soft">
                        <button
                          type="button"
                          onClick={() => move(p.id, -1)}
                          disabled={i === 0}
                          className="hover:text-rouge disabled:opacity-30"
                          aria-label="上移"
                        >
                          ↑
                        </button>
                        <button
                          type="button"
                          onClick={() => move(p.id, 1)}
                          disabled={i === photos.length - 1}
                          className="hover:text-rouge disabled:opacity-30"
                          aria-label="下移"
                        >
                          ↓
                        </button>
                      </div>
                      <button
                        type="button"
                        onClick={() => removePhoto(p.id)}
                        className="text-ink-soft hover:text-rouge"
                        aria-label="移除"
                      >
                        移除
                      </button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="flex items-center justify-between pt-3 border-t border-line-soft">
          <p className="text-xs text-ink-soft">
            {saved && <span className="text-jade">✓ 已儲存</span>}
          </p>
          <Button type="button" onClick={save} disabled={pending}>
            {pending ? "儲存中…" : "儲存相簿"}
          </Button>
        </div>
      </div>
    </div>
  );
}
