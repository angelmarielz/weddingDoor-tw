"use client";

import { useRef, useState } from "react";
import { cn } from "@/lib/utils";

interface FileTask {
  id: string;
  file: File;
  status: "pending" | "uploading" | "done" | "error";
  progress: number;
  error?: string;
}

const ACCEPT = "image/jpeg,image/png,image/webp,image/gif,image/heic,image/heif";

export function GuestUploadClient({
  uploadToken,
  accent,
}: {
  uploadToken: string;
  accent: string;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [tasks, setTasks] = useState<FileTask[]>([]);
  const [dragOver, setDragOver] = useState(false);
  const [guestName, setGuestName] = useState("");

  function addFiles(list: FileList | File[]) {
    if (!guestName.trim()) {
      alert("請先填寫你的名字，方便新人知道是誰的祝福 🙏");
      return;
    }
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
    fd.append("guestName", guestName);

    try {
      await new Promise<void>((resolve, reject) => {
        const xhr = new XMLHttpRequest();
        xhr.open("POST", `/api/upload/${uploadToken}`);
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
              if (j.error === "file_too_large") msg = "檔案太大";
              else if (j.error === "unsupported_mime") msg = "不支援的檔案類型";
              else if (j.error === "upload_disabled")
                msg = "新人目前關閉了上傳功能";
              else if (j.error) msg = j.error;
            } catch {
              /* ignore */
            }
            setTasks((ts) =>
              ts.map((t) =>
                t.id === task.id ? { ...t, status: "error", error: msg } : t,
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

  return (
    <div className="bg-white rounded-2xl shadow-[var(--shadow-soft)] p-5 sm:p-7 space-y-5">
      <div>
        <label
          htmlFor="g-name"
          className="block text-sm font-medium text-ink mb-1.5"
        >
          你的稱呼 <span className="text-rouge">*</span>
        </label>
        <input
          id="g-name"
          value={guestName}
          onChange={(e) => setGuestName(e.target.value)}
          placeholder="例：阿姨、大學同學小婷"
          maxLength={40}
          className="w-full px-3 py-2 rounded-md border border-line bg-white text-ink focus:outline-none focus:ring-2 focus:border-rouge"
        />
        <p className="text-xs text-ink-soft mt-1.5">
          讓新人之後對帳照片時知道是誰拍的
        </p>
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
          "border-2 border-dashed rounded-xl px-6 py-12 text-center cursor-pointer transition-colors",
          dragOver
            ? "bg-paper-deep/60"
            : "bg-paper-deep/20 hover:bg-paper-deep/40",
        )}
        style={{
          borderColor: dragOver ? accent : `${accent}55`,
        }}
      >
        <input
          ref={inputRef}
          type="file"
          accept={ACCEPT}
          multiple
          className="sr-only"
          onChange={(e) => e.target.files && addFiles(e.target.files)}
        />
        <div className="text-4xl mb-3" aria-hidden>
          📸
        </div>
        <p className="text-ink font-medium">拍到的照片，往這裡拖過來</p>
        <p className="text-xs text-ink-soft mt-1">
          或點擊選擇檔案（可一次選多張）
        </p>
      </div>

      {tasks.length > 0 && (
        <div className="space-y-2">
          <p className="text-sm text-ink-soft">
            共 {tasks.length} 張・已完成 {completed}
          </p>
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
                  {t.status === "done" ? "✓" : t.status === "error" ? "✕" : "…"}
                </span>
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-medium truncate">{t.file.name}</div>
                  {t.status === "uploading" && (
                    <div className="mt-1.5 h-1 rounded-full bg-paper-deep overflow-hidden">
                      <div
                        className="h-full transition-all"
                        style={{ width: `${t.progress}%`, background: accent }}
                      />
                    </div>
                  )}
                  {t.error && (
                    <div className="text-xs text-rouge mt-1">{t.error}</div>
                  )}
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}

      {completed > 0 && (
        <div
          className="text-center text-sm p-3 rounded-md"
          style={{ background: `${accent}10`, color: accent }}
        >
          🎉 謝謝你！已成功上傳 {completed} 張照片，新人會收到通知。
        </div>
      )}
    </div>
  );
}
