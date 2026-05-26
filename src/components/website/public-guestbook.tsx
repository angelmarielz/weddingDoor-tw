"use client";

import { useState, useTransition } from "react";
import type { GuestbookEntry } from "@prisma/client";
import { Button } from "@/components/ui/button";
import { Input, Textarea } from "@/components/ui/input";
import { formatDateTW } from "@/lib/utils";
import { postGuestbookEntryAction } from "@/app/p/[token]/website/guestbook-actions";

export function PublicGuestbook({
  slug,
  accent,
  intro,
  entries,
}: {
  slug: string;
  accent: string;
  intro?: string;
  entries: GuestbookEntry[];
}) {
  const [pending, start] = useTransition();
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    const form = e.currentTarget;
    const fd = new FormData(form);
    start(async () => {
      const res = await postGuestbookEntryAction(slug, fd);
      if (res.ok) {
        form.reset();
        setDone(true);
        setTimeout(() => setDone(false), 4000);
      } else {
        setError(res.error ?? "送出失敗，請稍後再試。");
      }
    });
  }

  return (
    <div className="max-w-3xl mx-auto">
      {intro && (
        <p className="text-center text-ink-soft leading-relaxed mb-8 whitespace-pre-line">
          {intro}
        </p>
      )}

      {/* Submission form */}
      <form
        onSubmit={onSubmit}
        className="mb-12 rounded-2xl border p-6 bg-white shadow-[var(--shadow-soft)]"
        style={{ borderColor: `${accent}33` }}
      >
        <h3
          className="text-xs uppercase tracking-[0.3em] mb-4"
          style={{ color: accent }}
        >
          留下祝福
        </h3>
        <div className="space-y-3">
          <Input
            name="name"
            placeholder="您的稱呼（給新人辨識用）"
            required
            maxLength={60}
          />
          <Textarea
            name="message"
            placeholder="想對新人說的話…"
            rows={4}
            required
            maxLength={1000}
          />
          {error && (
            <p className="text-rouge text-sm" role="alert">
              {error}
            </p>
          )}
          {done && (
            <p className="text-jade text-sm">
              ✓ 留言已送出，謝謝你的祝福！
            </p>
          )}
          <div className="flex justify-end">
            <Button
              type="submit"
              disabled={pending}
              size="sm"
              className="!text-white"
            >
              {pending ? "送出中…" : "送出留言"}
            </Button>
          </div>
        </div>
      </form>

      {/* Display approved entries */}
      {entries.length === 0 ? (
        <p className="text-center text-ink-mute text-sm">
          還沒有留言。當第一個說點什麼吧 ❤
        </p>
      ) : (
        <ul className="space-y-4">
          {entries.map((e) => (
            <li
              key={e.id}
              className="rounded-xl bg-white border p-5 shadow-[var(--shadow-soft)]"
              style={{ borderColor: `${accent}22` }}
            >
              <div className="flex items-baseline justify-between mb-2 gap-3">
                <span className="font-semibold text-ink">{e.name}</span>
                <span className="text-xs text-ink-mute">
                  {formatDateTW(e.createdAt)}
                </span>
              </div>
              <p className="text-ink leading-relaxed whitespace-pre-line">
                {e.message}
              </p>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
