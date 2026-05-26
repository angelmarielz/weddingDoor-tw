"use client";

import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { lookupRsvpAction } from "@/app/p/[token]/website/guestbook-actions";

interface Match {
  name: string;
  relation: string | null;
  family: string | null;
  rsvpToken: string;
}

export function PublicRsvpLookup({
  slug,
  accent,
  intro,
  closingNote,
}: {
  slug: string;
  accent: string;
  intro?: string;
  closingNote?: string;
}) {
  const [query, setQuery] = useState("");
  const [pending, start] = useTransition();
  const [result, setResult] = useState<Match[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!query.trim()) return;
    setError(null);
    setResult(null);
    start(async () => {
      const res = await lookupRsvpAction(slug, query);
      if (res.ok) setResult(res.matches);
      else setError(res.error);
    });
  }

  return (
    <div className="max-w-xl mx-auto">
      {intro && (
        <p className="text-center text-ink-soft leading-relaxed mb-6 whitespace-pre-line">
          {intro}
        </p>
      )}

      <form onSubmit={onSubmit} className="flex gap-2 mb-6">
        <Input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="輸入您的姓名（如：陳爸）"
          required
          maxLength={40}
        />
        <Button type="submit" disabled={pending}>
          {pending ? "搜尋中…" : "搜尋"}
        </Button>
      </form>

      {error && (
        <div className="text-center text-sm text-rouge mb-4">{error}</div>
      )}

      {result && (
        <div className="space-y-3">
          {result.length === 0 ? (
            <div
              className="text-center p-6 rounded-lg border"
              style={{ borderColor: `${accent}33`, background: `${accent}08` }}
            >
              <p className="text-ink leading-relaxed">
                找不到「{query}」這位賓客。
              </p>
              <p className="text-ink-soft text-sm mt-2">
                可能名單上的稱呼略有不同，請試試其他寫法（中英文皆可）
                ，或直接聯絡新人取得專屬連結。
              </p>
            </div>
          ) : (
            <>
              <p className="text-center text-xs text-ink-soft">
                找到 {result.length} 位賓客：
              </p>
              {result.map((m) => (
                <a
                  key={m.rsvpToken}
                  href={`/r/${m.rsvpToken}`}
                  className="block rounded-lg border p-4 bg-white hover:shadow-[var(--shadow-soft)] transition-shadow"
                  style={{ borderColor: `${accent}40` }}
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="font-semibold text-ink">{m.name}</div>
                      <div className="text-xs text-ink-soft">
                        {[m.relation, m.family].filter(Boolean).join(" · ") ||
                          "—"}
                      </div>
                    </div>
                    <span style={{ color: accent }} aria-hidden>
                      →
                    </span>
                  </div>
                </a>
              ))}
            </>
          )}
        </div>
      )}

      {closingNote && (
        <p className="text-center text-ink-soft text-sm mt-8 whitespace-pre-line">
          {closingNote}
        </p>
      )}
    </div>
  );
}
