"use client";

import { useEffect, useState, useTransition } from "react";
import QRCode from "qrcode";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import {
  regenerateGuestUploadTokenAction,
  toggleGuestUploadAction,
} from "./guest-upload-actions";

export function GuestUploadShare({
  token,
  initialEnabled,
  initialUploadToken,
}: {
  token: string;
  initialEnabled: boolean;
  initialUploadToken: string | null;
}) {
  const [enabled, setEnabled] = useState(initialEnabled);
  const [uploadToken, setUploadToken] = useState(initialUploadToken ?? "");
  const [pending, start] = useTransition();
  const [qr, setQr] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const url =
    typeof window !== "undefined" && uploadToken
      ? `${window.location.origin}/upload/${uploadToken}`
      : "";

  useEffect(() => {
    if (!url) {
      setQr(null);
      return;
    }
    QRCode.toDataURL(url, { width: 200, margin: 1 }).then(setQr).catch(() => {});
  }, [url]);

  function toggle() {
    start(async () => {
      const res = await toggleGuestUploadAction(token, !enabled);
      setEnabled(!enabled);
      if (res.uploadToken) setUploadToken(res.uploadToken);
    });
  }

  function regenerate() {
    if (!confirm("重新產生上傳連結？舊連結會立即失效。")) return;
    start(async () => {
      const res = await regenerateGuestUploadTokenAction(token);
      setUploadToken(res.uploadToken);
    });
  }

  function copy() {
    if (!url) return;
    navigator.clipboard.writeText(url).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  }

  return (
    <div className="card-soft p-5 space-y-4 border-rouge/20">
      <div className="flex items-start justify-between gap-3 flex-wrap">
        <div>
          <h3 className="font-semibold flex items-center gap-2">
            賓客上傳連結
            <span
              className={cn(
                "pill text-[10px]",
                enabled ? "pill-jade" : "pill-muted",
              )}
            >
              {enabled ? "已開啟" : "已關閉"}
            </span>
          </h3>
          <p className="text-xs text-ink-soft mt-1 leading-relaxed max-w-md">
            開啟後會產生一個專屬上傳連結 / QR Code，可印在桌牌或丟到 LINE 群組。
            賓客點進去上傳的照片會先進入「私密」狀態，等你審核後再公開。
          </p>
        </div>
        <Button
          type="button"
          size="sm"
          variant={enabled ? "outline" : "primary"}
          onClick={toggle}
          disabled={pending}
        >
          {pending ? "處理中…" : enabled ? "關閉上傳" : "開啟上傳"}
        </Button>
      </div>

      {enabled && uploadToken && (
        <div className="flex flex-col sm:flex-row gap-5 pt-4 border-t border-line-soft">
          {qr ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={qr}
              alt="上傳連結 QR Code"
              width={160}
              height={160}
              className="rounded-md border border-line bg-white"
            />
          ) : (
            <div className="w-[160px] h-[160px] bg-paper-deep animate-pulse rounded-md" />
          )}
          <div className="flex-1 min-w-0 space-y-3">
            <div>
              <p className="text-xs text-ink-soft mb-1.5">上傳網址</p>
              <div className="flex gap-2">
                <input
                  readOnly
                  value={url}
                  onFocus={(e) => e.currentTarget.select()}
                  className="flex-1 min-w-0 px-3 py-2 rounded-md border border-line bg-white text-xs font-mono"
                />
                <Button type="button" size="sm" variant="outline" onClick={copy}>
                  {copied ? "已複製 ✓" : "複製"}
                </Button>
              </div>
            </div>
            <p className="text-xs text-ink-soft">
              用法：印在桌牌（QR）、貼到 LINE 群組、附在喜帖。
            </p>
            <div className="flex flex-wrap gap-2 items-center">
              <a
                href={`/wall/${uploadToken}`}
                target="_blank"
                rel="noopener noreferrer"
                className="pill pill-plum hover:opacity-80 text-[11px]"
                title="在會場大螢幕 / 投影上開啟，賓客上傳的照片即時顯示"
              >
                📺 開啟即時照片牆
              </a>
              <button
                type="button"
                onClick={regenerate}
                disabled={pending}
                className="text-xs text-ink-soft hover:text-rouge"
              >
                重新產生連結（舊連結失效）
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
