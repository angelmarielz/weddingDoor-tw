"use client";

import { useMemo, useState, useTransition } from "react";
import type { EventType, Photo } from "@prisma/client";
import { Button } from "@/components/ui/button";
import { Input, Label, Select, Textarea } from "@/components/ui/input";
import { cn, formatDateTW } from "@/lib/utils";
import {
  addPhotoAction,
  addPhotosBatchAction,
  deletePhotoAction,
  togglePhotoPublicAction,
  updatePhotoAction,
} from "./actions";

const EVENT_LABEL: Record<string, string> = {
  PROPOSAL: "提親",
  ENGAGEMENT: "訂婚",
  WEDDING: "結婚",
  TEA: "茶會",
  REHEARSAL: "彩排",
  RETURN: "歸寧",
  OTHER: "其他",
};

type Filter = "ALL" | "PUBLIC" | "PRIVATE" | EventType;

export function PhotoGallery({
  token,
  photos,
}: {
  token: string;
  photos: Photo[];
}) {
  const [filter, setFilter] = useState<Filter>("ALL");
  const [adding, setAdding] = useState(false);
  const [batchOpen, setBatchOpen] = useState(false);

  const filtered = useMemo(() => {
    if (filter === "ALL") return photos;
    if (filter === "PUBLIC") return photos.filter((p) => p.isPublic);
    if (filter === "PRIVATE") return photos.filter((p) => !p.isPublic);
    return photos.filter((p) => p.eventType === filter);
  }, [photos, filter]);

  return (
    <div className="space-y-5">
      {/* Toolbar */}
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <div className="flex gap-1 overflow-x-auto card-flat p-1.5">
          {(
            [
              ["ALL", `全部 (${photos.length})`],
              ["PUBLIC", `公開 (${photos.filter((p) => p.isPublic).length})`],
              ["PRIVATE", `私密 (${photos.filter((p) => !p.isPublic).length})`],
              ["WEDDING", "結婚"],
              ["ENGAGEMENT", "訂婚"],
              ["TEA", "茶會"],
              ["OTHER", "其他"],
            ] as [Filter, string][]
          ).map(([k, label]) => (
            <button
              key={k}
              type="button"
              onClick={() => setFilter(k)}
              className={cn(
                "px-3 py-1.5 rounded-md text-sm font-medium whitespace-nowrap transition-colors",
                filter === k
                  ? "bg-rouge text-white"
                  : "text-ink-soft hover:text-ink hover:bg-paper-deep",
              )}
            >
              {label}
            </button>
          ))}
        </div>
        <div className="flex gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => {
              setBatchOpen((v) => !v);
              setAdding(false);
            }}
          >
            批次貼網址
          </Button>
          <Button
            type="button"
            size="sm"
            onClick={() => {
              setAdding((v) => !v);
              setBatchOpen(false);
            }}
          >
            + 加入單張
          </Button>
        </div>
      </div>

      {adding && (
        <AddSingleForm token={token} onDone={() => setAdding(false)} />
      )}
      {batchOpen && (
        <AddBatchForm token={token} onDone={() => setBatchOpen(false)} />
      )}

      {/* Grid */}
      {filtered.length === 0 ? (
        <div className="card-soft p-12 text-center text-ink-soft">
          {photos.length === 0
            ? "還沒有任何照片。上方按鈕可以加入第一張。"
            : "這個篩選條件下沒有照片。"}
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          {filtered.map((p) => (
            <PhotoCard key={p.id} token={token} photo={p} />
          ))}
        </div>
      )}
    </div>
  );
}

function AddSingleForm({
  token,
  onDone,
}: {
  token: string;
  onDone: () => void;
}) {
  const [pending, start] = useTransition();
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        const form = e.currentTarget;
        const fd = new FormData(form);
        start(async () => {
          await addPhotoAction(token, fd);
          form.reset();
          onDone();
        });
      }}
      className="card-soft p-5 space-y-3"
    >
      <div className="grid sm:grid-cols-2 gap-3">
        <div className="sm:col-span-2">
          <Label htmlFor="ph-url">照片網址（https://…）</Label>
          <Input id="ph-url" name="url" type="url" required />
        </div>
        <div className="sm:col-span-2">
          <Label htmlFor="ph-cap">圖片說明（選填）</Label>
          <Input id="ph-cap" name="caption" maxLength={200} />
        </div>
        <div>
          <Label htmlFor="ph-event">所屬活動</Label>
          <Select id="ph-event" name="eventType" defaultValue="">
            <option value="">— 不指定 —</option>
            <option value="ENGAGEMENT">訂婚</option>
            <option value="WEDDING">結婚</option>
            <option value="TEA">茶會</option>
            <option value="RETURN">歸寧</option>
            <option value="OTHER">其他</option>
          </Select>
        </div>
        <div className="flex items-center gap-2 pt-6">
          <input
            type="checkbox"
            id="ph-pub"
            name="isPublic"
            className="w-4 h-4 accent-rouge"
          />
          <Label htmlFor="ph-pub" className="mb-0">
            公開於婚禮網站
          </Label>
        </div>
      </div>
      <div className="flex justify-end gap-2">
        <Button type="button" variant="ghost" size="sm" onClick={onDone}>
          取消
        </Button>
        <Button type="submit" size="sm" disabled={pending}>
          {pending ? "加入中…" : "加入照片"}
        </Button>
      </div>
    </form>
  );
}

function AddBatchForm({
  token,
  onDone,
}: {
  token: string;
  onDone: () => void;
}) {
  const [pending, start] = useTransition();
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        const form = e.currentTarget;
        const fd = new FormData(form);
        start(async () => {
          await addPhotosBatchAction(token, fd);
          form.reset();
          onDone();
        });
      }}
      className="card-soft p-5 space-y-3"
    >
      <div>
        <Label htmlFor="ph-urls">一行貼一個網址</Label>
        <Textarea
          id="ph-urls"
          name="urls"
          rows={8}
          placeholder={`https://example.com/photo-1.jpg\nhttps://example.com/photo-2.jpg\nhttps://example.com/photo-3.jpg`}
          className="font-mono text-xs"
        />
        <p className="text-xs text-ink-soft mt-1">
          會自動忽略不是 http(s) 開頭的行。
        </p>
      </div>
      <div className="grid sm:grid-cols-2 gap-3">
        <div>
          <Label htmlFor="b-event">所屬活動（全部套用）</Label>
          <Select id="b-event" name="eventType" defaultValue="">
            <option value="">— 不指定 —</option>
            <option value="ENGAGEMENT">訂婚</option>
            <option value="WEDDING">結婚</option>
            <option value="TEA">茶會</option>
            <option value="RETURN">歸寧</option>
            <option value="OTHER">其他</option>
          </Select>
        </div>
        <div className="flex items-center gap-2 pt-6">
          <input
            type="checkbox"
            id="b-pub"
            name="isPublic"
            className="w-4 h-4 accent-rouge"
          />
          <Label htmlFor="b-pub" className="mb-0">
            全部公開於婚禮網站
          </Label>
        </div>
      </div>
      <div className="flex justify-end gap-2">
        <Button type="button" variant="ghost" size="sm" onClick={onDone}>
          取消
        </Button>
        <Button type="submit" size="sm" disabled={pending}>
          {pending ? "處理中…" : "批次加入"}
        </Button>
      </div>
    </form>
  );
}

function PhotoCard({ token, photo }: { token: string; photo: Photo }) {
  const [pending, start] = useTransition();
  const [editing, setEditing] = useState(false);
  const [caption, setCaption] = useState(photo.caption ?? "");

  function togglePublic() {
    start(async () => {
      await togglePhotoPublicAction(token, photo.id, !photo.isPublic);
    });
  }

  function saveCaption() {
    if (caption === (photo.caption ?? "")) {
      setEditing(false);
      return;
    }
    start(async () => {
      const fd = new FormData();
      fd.set("caption", caption);
      await updatePhotoAction(token, photo.id, fd);
      setEditing(false);
    });
  }

  function remove() {
    if (!confirm("確定要刪除這張照片？")) return;
    start(async () => {
      await deletePhotoAction(token, photo.id);
    });
  }

  return (
    <div
      className={cn(
        "card-soft overflow-hidden group",
        pending && "opacity-60",
      )}
    >
      <div className="relative aspect-square bg-paper-deep">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={photo.url}
          alt={photo.caption ?? ""}
          className="w-full h-full object-cover"
          loading="lazy"
        />
        <button
          type="button"
          onClick={togglePublic}
          className={cn(
            "absolute top-2 right-2 pill text-[10px] !px-2 !py-1 transition-opacity",
            photo.isPublic ? "pill-jade" : "pill-muted",
          )}
          title={photo.isPublic ? "已公開於婚禮網站" : "目前未公開（私密）"}
        >
          {photo.isPublic ? "● 公開" : "○ 私密"}
        </button>
        {photo.eventType && (
          <span className="absolute top-2 left-2 pill pill-rouge text-[10px] !px-2 !py-1">
            {EVENT_LABEL[photo.eventType] ?? photo.eventType}
          </span>
        )}
      </div>
      <div className="p-3 space-y-2">
        {editing ? (
          <Input
            value={caption}
            onChange={(e) => setCaption(e.target.value)}
            onBlur={saveCaption}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                saveCaption();
              } else if (e.key === "Escape") {
                setCaption(photo.caption ?? "");
                setEditing(false);
              }
            }}
            autoFocus
            placeholder="說明…"
            className="!text-sm"
          />
        ) : (
          <button
            type="button"
            onClick={() => setEditing(true)}
            className="text-left w-full text-sm text-ink-soft hover:text-ink min-h-[1.5em]"
          >
            {photo.caption || (
              <span className="text-ink-mute italic">點此加說明</span>
            )}
          </button>
        )}
        <div className="flex items-center justify-between text-[11px] text-ink-mute">
          <span>{formatDateTW(photo.createdAt)}</span>
          <button
            type="button"
            onClick={remove}
            className="hover:text-rouge"
            aria-label="刪除"
          >
            刪除
          </button>
        </div>
      </div>
    </div>
  );
}
