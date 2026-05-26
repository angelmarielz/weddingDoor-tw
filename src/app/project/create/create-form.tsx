"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input, Label, Select } from "@/components/ui/input";

const REGIONS = [
  "台北市", "新北市", "桃園市", "新竹縣市", "苗栗縣", "台中市",
  "彰化縣", "南投縣", "雲林縣", "嘉義縣市", "台南市", "高雄市",
  "屏東縣", "宜蘭縣", "花蓮縣", "台東縣", "澎湖縣", "金門縣", "連江縣",
  "海外 / 其他",
];

export function CreateProjectForm() {
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);

    const fd = new FormData(e.currentTarget);
    const payload = {
      partnerAName: String(fd.get("partnerAName") ?? "").trim(),
      partnerBName: String(fd.get("partnerBName") ?? "").trim(),
      ownerName: String(fd.get("ownerName") ?? "").trim(),
      region: String(fd.get("region") ?? "").trim(),
    };

    try {
      const res = await fetch("/api/projects", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setError(
          typeof data?.error === "string"
            ? `建立失敗：${data.error}`
            : "建立失敗，請稍後再試。",
        );
        setSubmitting(false);
        return;
      }
      const data = (await res.json()) as { editToken: string };
      router.push(`/p/${data.editToken}?welcome=1`);
    } catch {
      setError("網路連線失敗，請稍後再試。");
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-5">
      <div className="grid sm:grid-cols-2 gap-4">
        <div>
          <Label htmlFor="partnerAName">新娘姓名（或其中一位）</Label>
          <Input
            id="partnerAName"
            name="partnerAName"
            placeholder="例：陳雅婷"
            maxLength={60}
          />
        </div>
        <div>
          <Label htmlFor="partnerBName">新郎姓名（或另一位）</Label>
          <Input
            id="partnerBName"
            name="partnerBName"
            placeholder="例：林明洋"
            maxLength={60}
          />
        </div>
      </div>

      <div>
        <Label htmlFor="ownerName">你怎麼稱呼自己？（顯示在協作紀錄中）</Label>
        <Input
          id="ownerName"
          name="ownerName"
          placeholder="例：新娘、媽媽、新祕…"
          maxLength={40}
        />
      </div>

      <div>
        <Label htmlFor="region">主要籌備地區（可之後再改）</Label>
        <Select id="region" name="region" defaultValue="">
          <option value="">— 暫時不選 —</option>
          {REGIONS.map((r) => (
            <option key={r} value={r}>
              {r}
            </option>
          ))}
        </Select>
      </div>

      {error && (
        <div className="p-3 rounded-md bg-rouge/10 border border-rouge/30 text-rouge text-sm">
          {error}
        </div>
      )}

      <div className="pt-2 flex items-center justify-between gap-4 flex-wrap">
        <p className="text-xs text-ink-soft">
          沒填的欄位都可以之後再補，不會擋住你開始使用。
        </p>
        <Button size="lg" type="submit" className="min-w-[160px]">
          {submitting ? "建立中…" : "建立婚禮空間"}
        </Button>
      </div>
    </form>
  );
}
