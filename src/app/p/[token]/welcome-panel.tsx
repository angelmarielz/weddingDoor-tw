"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";

export function WelcomePanel({
  editToken,
  viewToken,
}: {
  editToken: string;
  viewToken: string;
}) {
  const [copied, setCopied] = useState<"edit" | "view" | null>(null);

  const origin =
    typeof window === "undefined" ? "" : window.location.origin;
  const editUrl = `${origin}/p/${editToken}`;
  const viewUrl = `${origin}/p/v/${viewToken}`;

  async function copy(text: string, which: "edit" | "view") {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(which);
      setTimeout(() => setCopied(null), 2000);
    } catch {
      /* ignore */
    }
  }

  return (
    <div className="card-soft p-6 border-rouge/30 bg-rouge/[0.04]">
      <p className="text-rouge text-xs tracking-widest mb-2">建立完成 · 請務必收藏連結</p>
      <h2 className="font-serif text-2xl mb-2">恭喜！這是你們的專屬空間</h2>
      <p className="text-ink-soft text-sm mb-6 leading-relaxed">
        下方兩個連結就是你進入這個婚禮專案的「鑰匙」。
        我們不會用 Email 或密碼登入，所以請務必把連結存到 LINE 收藏、瀏覽器書籤、或備忘錄。
      </p>

      <div className="space-y-4">
        <LinkRow
          label="編輯連結（給你和另一半 / 父母）"
          url={editUrl}
          copied={copied === "edit"}
          onCopy={() => copy(editUrl, "edit")}
          tone="primary"
        />
        <LinkRow
          label="瀏覽連結（給賓客或工作人員）"
          url={viewUrl}
          copied={copied === "view"}
          onCopy={() => copy(viewUrl, "view")}
          tone="secondary"
        />
      </div>
    </div>
  );
}

function LinkRow({
  label,
  url,
  copied,
  onCopy,
  tone,
}: {
  label: string;
  url: string;
  copied: boolean;
  onCopy: () => void;
  tone: "primary" | "secondary";
}) {
  return (
    <div>
      <div className="text-xs text-ink-soft mb-1.5">{label}</div>
      <div className="flex gap-2">
        <input
          readOnly
          value={url}
          onFocus={(e) => e.currentTarget.select()}
          className="flex-1 px-3 py-2 rounded-md border border-line bg-white text-ink text-sm font-mono"
        />
        <Button
          type="button"
          variant={tone === "primary" ? "primary" : "outline"}
          size="sm"
          onClick={onCopy}
        >
          {copied ? "已複製 ✓" : "複製"}
        </Button>
      </div>
    </div>
  );
}
