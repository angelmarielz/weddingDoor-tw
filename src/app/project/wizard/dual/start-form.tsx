"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { createDualSessionAction } from "./actions";

export function StartForm() {
  const router = useRouter();
  const [inviterName, setInviterName] = useState("");
  const [partnerName, setPartnerName] = useState("");
  const [pending, start] = useTransition();
  const [error, setError] = useState<string | null>(null);

  function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    start(async () => {
      const res = await createDualSessionAction(
        inviterName,
        partnerName.trim() || null,
      );
      if (!res.ok) {
        setError(res.error);
        return;
      }
      // Send the inviter to their wizard view (role A).
      // The "share with partner" link is shown there.
      router.push(`/project/wizard/dual/${res.sessionId}?role=A`);
    });
  }

  return (
    <form onSubmit={submit} className="space-y-5">
      <div>
        <label
          htmlFor="inviter-name"
          className="block text-[11.5px] uppercase tracking-wider text-ink-mute mb-1.5"
        >
          你的名字
        </label>
        <input
          id="inviter-name"
          type="text"
          value={inviterName}
          onChange={(e) => setInviterName(e.target.value)}
          placeholder="例：婷婷"
          maxLength={40}
          required
          autoComplete="off"
          className="w-full px-3 py-2.5 bg-paper-deep/30 border border-line rounded-lg focus:outline-none focus:ring-2 focus:ring-rouge-soft focus:border-rouge text-[15px]"
        />
      </div>

      <div>
        <label
          htmlFor="partner-name"
          className="block text-[11.5px] uppercase tracking-wider text-ink-mute mb-1.5"
        >
          對方的名字 <span className="text-ink-mute">（可選）</span>
        </label>
        <input
          id="partner-name"
          type="text"
          value={partnerName}
          onChange={(e) => setPartnerName(e.target.value)}
          placeholder="例：俊宏"
          maxLength={40}
          autoComplete="off"
          className="w-full px-3 py-2.5 bg-paper-deep/30 border border-line rounded-lg focus:outline-none focus:ring-2 focus:ring-rouge-soft focus:border-rouge text-[15px]"
        />
        <p className="mt-1.5 text-[11.5px] text-ink-mute">
          填了的話，對方點開連結時會看到自己的名字當作打招呼。
        </p>
      </div>

      {error && (
        <p className="text-sm text-rouge bg-rouge/10 border border-rouge/30 rounded px-3 py-2">
          {error}
        </p>
      )}

      <Button type="submit" size="lg" disabled={pending} className="w-full">
        {pending ? "建立中…" : "開始雙人測驗 →"}
      </Button>

      <p className="text-[12px] text-center text-ink-mute">
        不需要註冊。session 連結即是憑證 — 妥善保管。
      </p>
    </form>
  );
}
