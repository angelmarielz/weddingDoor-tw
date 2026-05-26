"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Label, Select } from "@/components/ui/input";
import { cn } from "@/lib/utils";

interface FileTask {
  id: string;
  file: File;
  status: "pending" | "uploading" | "done" | "error";
  progress: number;
  error?: string;
}

const ACCEPT = "image/jpeg,image/png,image/webp,image/gif,image/heic,image/heif";

interface UploadZoneProps {
  token: string;
  storageMode: "r2" | "local";
  maxSizeMB: number;
}

export function UploadZone({ token, storageMode, maxSizeMB }: UploadZoneProps) {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [tasks, setTasks] = useState<FileTask[]>([]);
  const [dragOver, setDragOver] = useState(false);
  const [eventType, setEventType] = useState("");
  const [isPublic, setIsPublic] = useState(false);

  function addFiles(list: FileList | File[]) {
    const newTasks: FileTask[] = [];
    for (const f of Array.from(list)) {
      if (!f.type.startsWith("image/")) continue;
      newTasks.push({
        id: Math.random().toString(36).slice(2, 10),
        file: f,
        status: "pending",
        progress: 0,
      });
    }
    if (newTasks.length === 0) return;
    setTasks((prev) => [...prev, ...newTasks]);
    for (const t of newTasks) void uploadOne(t);
  }

  async function uploadOne(task: FileTask) {
    setTasks((ts) =>
      ts.map((t) => (t.id === task.id ? { ...t, status: "uploading" } : t)),
    );

    const fd = new FormData();
    fd.append("file", task.file);
    if (eventType) fd.append("eventType", eventType);
    fd.append("isPublic", isPublic ? "true" : "false");

    try {
      await new Promise<void>((resolve, reject) => {
        const xhr = new XMLHttpRequest();
        xhr.open("POST", `/api/p/${token}/upload`);
        xhr.upload.onprogress = (e) => {
          if (e.lengthComputable) {
            const pct = Math.round((e.loaded / e.total) * 100);
            setTasks((ts) =>
              ts.map((t) =>
                t.id === task.id ? { ...t, progress: pct } : t,
              ),
            );
          }
        };
        xhr.onload = () => {
          if (xhr.status >= 200 && xhr.status < 300) {
            setTasks((ts) =>
              ts.map((t) =>
                t.id === task.id
                  ? { ...t, status: "done", progress: 100 }
                  : t,
              ),
            );
            resolve();
          } else {
            let msg = "上傳失敗";
            try {
              const j = JSON.parse(xhr.responseText);
              if (j.error === "file_too_large") {
                msg = `檔案超過 ${maxSizeMB}MB`;
              } else if (j.error === "unsupported_mime") {
                msg = `不支援的檔案類型：${j.got ?? ""}`;
              } else if (j.error) {
                msg = j.error;
              }
            } catch {
              /* ignore */
            }
            setTasks((ts) =>
              ts.map((t) =>
                t.id === task.id
                  ? { ...t, status: "error", error: msg }
                  : t,
              ),
            );
            reject(new Error(msg));
          }
        };
        xhr.onerror = () => {
          setTasks((ts) =>
            ts.map((t) =>
              t.id === task.id
                ? { ...t, status: "error", error: "網路錯誤" }
                : t,
            ),
          );
          reject(new Error("network"));
        };
        xhr.send(fd);
      });
      router.refresh();
    } catch {
      /* state already updated */
    }
  }

  function onDrop(e: React.DragEvent) {
    e.preventDefault();
    setDragOver(false);
    if (e.dataTransfer?.files) addFiles(e.dataTransfer.files);
  }

  const completed = tasks.filter((t) => t.status === "done").length;
  const failed = tasks.filter((t) => t.status === "error").length;
  const uploading = tasks.filter((t) => t.status === "uploading").length;

  return (
    <div className="card-soft p-5 space-y-4">
      <div className="flex items-start justify-between gap-3 flex-wrap">
        <div>
          <h3 className="font-semibold">上傳照片</h3>
          <p className="text-xs text-ink-soft mt-1">
            支援 JPG / PNG / WEBP / GIF / HEIC，單檔最大 {maxSizeMB} MB。
            目前儲存於：
            <span
              className={cn(
                "pill ml-1.5 text-[10px]",
                storageMode === "r2" ? "pill-jade" : "pill-muted",
              )}
            >
              {storageMode === "r2" ? "Cloudflare R2" : "本機 /uploads/"}
            </span>
          </p>
        </div>
        <div className="flex gap-3 items-end flex-wrap">
          <div>
            <Label htmlFor="up-event" className="text-xs">套用至</Label>
            <Select
              id="up-event"
              value={eventType}
              onChange={(e) => setEventType(e.target.value)}
              className="!text-sm"
            >
              <option value="">不指定</option>
              <option value="ENGAGEMENT">訂婚</option>
              <option value="WEDDING">結婚</option>
              <option value="TEA">茶會</option>
              <option value="RETURN">歸寧</option>
              <option value="OTHER">其他</option>
            </Select>
          </div>
          <label className="flex items-center gap-2 pb-2 text-sm">
            <input
              type="checkbox"
              checked={isPublic}
              onChange={(e) => setIsPublic(e.target.checked)}
              className="w-4 h-4 accent-rouge"
            />
            公開
          </label>
        </div>
      </div>

      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragOver(true);
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={onDrop}
        onClick={() => inputRef.current?.click()}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            inputRef.current?.click();
          }
        }}
        className={cn(
          "border-2 border-dashed rounded-xl px-6 py-10 sm:py-12 text-center cursor-pointer transition-colors",
          dragOver
            ? "border-rouge bg-rouge-tint/50"
            : "border-line hover:border-rouge/50 hover:bg-paper-deep/30",
        )}
      >
        <input
          ref={inputRef}
          type="file"
          accept={ACCEPT}
          multiple
          className="sr-only"
          onChange={(e) => e.target.files && addFiles(e.target.files)}
        />
        <div className="text-4xl mb-2" aria-hidden>
          ☁
        </div>
        <p className="text-ink font-medium">
          拖曳照片到這裡，或點擊選擇檔案
        </p>
        <p className="text-xs text-ink-soft mt-1">
          可一次選多張；上傳會在背景進行
        </p>
      </div>

      {tasks.length > 0 && (
        <div>
          <div className="flex items-center justify-between mb-3">
            <p className="text-sm text-ink-soft">
              共 {tasks.length} 個檔案
              {uploading > 0 && ` · 上傳中 ${uploading}`}
              {completed > 0 && ` · 完成 ${completed}`}
              {failed > 0 && ` · 失敗 ${failed}`}
            </p>
            {tasks.every((t) => t.status === "done" || t.status === "error") && (
              <button
                type="button"
                onClick={() => setTasks([])}
                className="text-xs text-ink-soft hover:text-rouge"
              >
                清除清單
              </button>
            )}
          </div>
          <ul className="space-y-2">
            {tasks.map((t) => (
              <li
                key={t.id}
                className="flex items-center gap-3 p-3 rounded-lg border border-line-soft bg-paper-deep/20"
              >
                <span
                  className={cn(
                    "inline-flex items-center justify-center w-7 h-7 rounded-full text-xs flex-shrink-0",
                    t.status === "done"
                      ? "bg-jade-soft text-jade"
                      : t.status === "error"
                        ? "bg-rouge-soft text-rouge-deep"
                        : "bg-paper-deep text-ink-soft",
                  )}
                  aria-hidden
                >
                  {t.status === "done"
                    ? "✓"
                    : t.status === "error"
                      ? "✕"
                      : "…"}
                </span>
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-medium truncate">
                    {t.file.name}
                  </div>
                  {t.status === "uploading" && (
                    <div className="mt-1.5 h-1 rounded-full bg-paper-deep overflow-hidden">
                      <div
                        className="h-full bg-rouge transition-all"
                        style={{ width: `${t.progress}%` }}
                      />
                    </div>
                  )}
                  {t.error && (
                    <div className="text-xs text-rouge mt-1">{t.error}</div>
                  )}
                </div>
                <div className="text-xs text-ink-mute tabular-nums flex-shrink-0">
                  {t.status === "uploading"
                    ? `${t.progress}%`
                    : prettySize(t.file.size)}
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

function prettySize(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}
