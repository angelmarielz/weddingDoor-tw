"use client";

import { useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface ImportResult {
  inserted: number;
  skipped: number;
  errors: string[];
}

export function CsvButtons({ token }: { token: string }) {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [pending, start] = useTransition();
  const [result, setResult] = useState<ImportResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  function pickFile() {
    inputRef.current?.click();
  }

  function onFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setError(null);
    setResult(null);
    const fd = new FormData();
    fd.append("file", file);
    start(async () => {
      try {
        const res = await fetch(`/api/p/${token}/guests/csv`, {
          method: "POST",
          body: fd,
        });
        if (!res.ok) {
          const j = await res.json().catch(() => ({}));
          setError(`匯入失敗：${j.error ?? res.statusText}`);
          return;
        }
        const r = (await res.json()) as ImportResult;
        setResult(r);
        router.refresh();
      } catch (err) {
        setError(`匯入失敗：${err instanceof Error ? err.message : "未知"}`);
      } finally {
        if (inputRef.current) inputRef.current.value = "";
      }
    });
  }

  return (
    <div className="space-y-2">
      <div className="flex gap-2">
        <input
          ref={inputRef}
          type="file"
          accept=".csv,text/csv"
          className="sr-only"
          onChange={onFile}
        />
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={pickFile}
          disabled={pending}
        >
          {pending ? "匯入中…" : "匯入 CSV"}
        </Button>
        <a
          href={`/api/p/${token}/guests/csv`}
          className="inline-flex items-center px-3.5 py-1.5 rounded-md border border-line bg-white text-sm font-medium hover:border-rouge hover:text-rouge transition-colors"
          download
        >
          匯出 CSV
        </a>
      </div>

      {result && (
        <div
          className={cn(
            "p-3 rounded-md border text-xs",
            result.errors.length > 0
              ? "bg-gold-soft/40 border-gold/30 text-ink"
              : "bg-jade-soft/40 border-jade/30 text-ink",
          )}
        >
          <p>
            匯入完成：
            <strong>新增 {result.inserted} 位</strong>
            {result.skipped > 0 && ` ・ 略過 ${result.skipped} 列`}
            {result.errors.length > 0 && ` ・ 錯誤 ${result.errors.length} 列`}
          </p>
          {result.errors.length > 0 && (
            <ul className="mt-1.5 list-disc pl-5 text-ink-soft">
              {result.errors.slice(0, 5).map((e, i) => (
                <li key={i}>{e}</li>
              ))}
              {result.errors.length > 5 && (
                <li>…還有 {result.errors.length - 5} 個錯誤</li>
              )}
            </ul>
          )}
        </div>
      )}
      {error && (
        <div className="p-3 rounded-md bg-rouge-tint border border-rouge/30 text-rouge text-xs">
          {error}
        </div>
      )}
    </div>
  );
}
