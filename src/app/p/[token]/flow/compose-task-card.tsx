"use client";

import { useState } from "react";
import { createFlowTaskAction } from "./actions";
import { TASK_CATEGORIES } from "./flow-canvas-utils";

/**
 * 流程圖右上的「新增任務」彈出卡片。
 * 表單提交後呼叫 createFlowTaskAction；建立成功後保持表單開啟，方便連續新增。
 */
export function ComposeTaskCard({
  token,
  onClose,
}: {
  token: string;
  onClose: () => void;
}) {
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("其他");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const t = title.trim();
    if (!t) {
      setError("給任務取個名字。");
      return;
    }
    setError(null);
    setPending(true);
    const res = await createFlowTaskAction(token, t, category);
    setPending(false);
    if (res.ok) {
      setTitle("");
      // Keep the form open in case the user wants to add more
    } else {
      setError(res.error ?? "建立失敗");
    }
  }

  return (
    <div className="absolute top-14 right-3 z-20 w-[min(20rem,90vw)] bg-paper border-2 border-rouge/30 ring-2 ring-rouge-soft/40 rounded-2xl p-4 shadow-2xl">
      <div className="flex items-center justify-between mb-3">
        <h3 className="font-medium text-sm">新增任務</h3>
        <button
          type="button"
          onClick={onClose}
          className="text-ink-soft hover:text-rouge text-xs"
          aria-label="關閉"
        >
          ✕
        </button>
      </div>
      <form onSubmit={submit} className="space-y-3">
        <div>
          <label className="text-[10.5px] uppercase tracking-wider text-ink-mute block mb-1">
            任務名稱
          </label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            autoFocus
            placeholder="例：訂下午茶試喝"
            maxLength={120}
            className="w-full px-3 py-2 text-sm bg-paper-deep/30 border border-line-soft rounded-lg focus:outline-none focus:ring-2 focus:ring-rouge-soft focus:border-rouge"
          />
        </div>
        <div>
          <label className="text-[10.5px] uppercase tracking-wider text-ink-mute block mb-1">
            分類
          </label>
          <div className="flex flex-wrap gap-1.5">
            {TASK_CATEGORIES.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setCategory(c)}
                className={`text-[11px] px-2 py-1 rounded-full border transition-colors ${
                  category === c
                    ? "bg-rouge text-white border-rouge"
                    : "bg-white border-line-soft text-ink-soft hover:border-rouge/30"
                }`}
              >
                {c}
              </button>
            ))}
          </div>
        </div>
        {error && (
          <div className="text-xs text-rouge-deep bg-rouge/10 border border-rouge/30 rounded px-2 py-1">
            {error}
          </div>
        )}
        <div className="flex justify-between items-center pt-1">
          <span className="text-[10.5px] text-ink-mute">
            建立後會自動加到清單
          </span>
          <button
            type="submit"
            disabled={pending}
            className="text-[12px] px-3 py-1.5 rounded-full bg-rouge text-white hover:bg-rouge-deep disabled:opacity-50 transition-colors"
          >
            {pending ? "建立中…" : "✦ 建立"}
          </button>
        </div>
      </form>
    </div>
  );
}
