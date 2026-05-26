"use client";

import { useEffect, useState } from "react";
import QRCode from "qrcode";
import { Button } from "@/components/ui/button";

export function SharePanel({
  editToken,
  viewToken,
}: {
  editToken: string;
  viewToken: string;
}) {
  const [origin, setOrigin] = useState("");
  const [editQr, setEditQr] = useState<string | null>(null);
  const [viewQr, setViewQr] = useState<string | null>(null);
  const [copied, setCopied] = useState<"edit" | "view" | null>(null);

  useEffect(() => {
    if (typeof window !== "undefined") {
      setOrigin(window.location.origin);
    }
  }, []);

  useEffect(() => {
    if (!origin) return;
    QRCode.toDataURL(`${origin}/p/${editToken}`, {
      width: 200,
      margin: 1,
    }).then(setEditQr);
    QRCode.toDataURL(`${origin}/p/v/${viewToken}`, {
      width: 200,
      margin: 1,
    }).then(setViewQr);
  }, [origin, editToken, viewToken]);

  const editUrl = `${origin}/p/${editToken}`;
  const viewUrl = `${origin}/p/v/${viewToken}`;

  function copy(url: string, which: "edit" | "view") {
    navigator.clipboard.writeText(url).then(() => {
      setCopied(which);
      setTimeout(() => setCopied(null), 2000);
    });
  }

  return (
    <div className="grid md:grid-cols-2 gap-4">
      <ShareCard
        title="編輯連結（給新人 / 父母）"
        description="拿到的人可以修改名單、預算、桌位圖等一切資料。"
        url={editUrl}
        qr={editQr}
        tone="primary"
        copied={copied === "edit"}
        onCopy={() => copy(editUrl, "edit")}
      />
      <ShareCard
        title="瀏覽連結（給賓客 / 工作人員）"
        description="只能查看，不能修改。可以分享給長輩看流程、給攝影師看名單。"
        url={viewUrl}
        qr={viewQr}
        tone="outline"
        copied={copied === "view"}
        onCopy={() => copy(viewUrl, "view")}
      />
    </div>
  );
}

function ShareCard({
  title,
  description,
  url,
  qr,
  tone,
  copied,
  onCopy,
}: {
  title: string;
  description: string;
  url: string;
  qr: string | null;
  tone: "primary" | "outline";
  copied: boolean;
  onCopy: () => void;
}) {
  return (
    <div className="card-soft p-5 space-y-3">
      <h3 className="font-semibold">{title}</h3>
      <p className="text-xs text-ink-soft">{description}</p>

      {qr ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={qr}
          alt="QR Code"
          width={200}
          height={200}
          className="bg-white rounded-md border border-line"
        />
      ) : (
        <div className="w-[200px] h-[200px] bg-paper-deep animate-pulse rounded-md" />
      )}

      <div className="flex gap-2">
        <input
          readOnly
          value={url}
          onFocus={(e) => e.currentTarget.select()}
          className="flex-1 px-3 py-2 rounded-md border border-line bg-white text-xs font-mono"
        />
        <Button type="button" variant={tone} size="sm" onClick={onCopy}>
          {copied ? "已複製 ✓" : "複製"}
        </Button>
      </div>
    </div>
  );
}
