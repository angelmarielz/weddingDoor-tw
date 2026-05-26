"use client";

import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Input, Label, Textarea } from "@/components/ui/input";
import { SectionHeader } from "./home-section";
import { updatePageContentAction } from "../actions";
import type { LocationContent } from "@/lib/website";

type Page = { id: string; title: string; content: unknown; isPublic: boolean };

export function LocationSection({
  token,
  page,
  previewUrl,
}: {
  token: string;
  page?: Page;
  previewUrl: string;
}) {
  const initial: LocationContent =
    (page?.content && typeof page.content === "object"
      ? (page.content as LocationContent)
      : null) ?? {};

  const [mapEmbedUrl, setMapEmbedUrl] = useState(initial.mapEmbedUrl ?? "");
  const [parking, setParking] = useState(initial.parking ?? "");
  const [transit, setTransit] = useState(initial.transit ?? "");
  const [customNotes, setCustomNotes] = useState(initial.customNotes ?? "");
  const [pending, start] = useTransition();
  const [saved, setSaved] = useState(false);

  function save() {
    setSaved(false);
    start(async () => {
      await updatePageContentAction(token, "location", {
        title: page?.title ?? "地點與交通",
        content: {
          mapEmbedUrl,
          parking,
          transit,
          customNotes,
        } as unknown as Parameters<typeof updatePageContentAction>[2]["content"],
      });
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    });
  }

  return (
    <div className="space-y-5">
      <SectionHeader
        title="地點與交通"
        description="不少賓客會問怎麼去、怎麼停車、有沒有捷運。一次寫清楚，就不用每位都單獨回 LINE。"
        token={token}
        pageKey="location"
        isPublic={page?.isPublic ?? true}
        previewUrl={`${previewUrl}#location`}
      />

      <div className="card-soft p-6 space-y-5">
        <div>
          <Label htmlFor="loc-map">Google Maps 嵌入 URL（選填）</Label>
          <Input
            id="loc-map"
            type="url"
            value={mapEmbedUrl}
            onChange={(e) => setMapEmbedUrl(e.target.value)}
            placeholder="https://www.google.com/maps/embed?pb=..."
          />
          <p className="text-xs text-ink-soft mt-1.5">
            到 Google Maps → 搜尋場地 → 分享 → 嵌入地圖 → 複製
            <code className="px-1.5 py-0.5 bg-paper-deep rounded text-[11px] mx-1">src</code>
            裡的網址。如果留空，會自動顯示文字版地址。
          </p>
        </div>

        <div>
          <Label htmlFor="loc-parking">停車資訊</Label>
          <Textarea
            id="loc-parking"
            value={parking}
            onChange={(e) => setParking(e.target.value)}
            rows={3}
            placeholder="例：會館 B1 停車場可停 200 輛，前 3 小時免費（婚宴賓客）。
附近也有信義威秀停車場（50 元/小時）。"
            maxLength={500}
          />
        </div>

        <div>
          <Label htmlFor="loc-transit">大眾運輸</Label>
          <Textarea
            id="loc-transit"
            value={transit}
            onChange={(e) => setTransit(e.target.value)}
            rows={3}
            placeholder="例：捷運板南線「市政府站」3 號出口，步行 5 分鐘。
公車信義幹線、藍 5、信義新幹線於「市政府站」下車。"
            maxLength={500}
          />
        </div>

        <div>
          <Label htmlFor="loc-notes">其他注意事項</Label>
          <Textarea
            id="loc-notes"
            value={customNotes}
            onChange={(e) => setCustomNotes(e.target.value)}
            rows={3}
            placeholder="例：建議於開席前 15 分鐘到達。若需協助接送，請聯絡新郎 09xx-xxx-xxx。"
            maxLength={500}
          />
        </div>

        <div className="flex items-center justify-between pt-3 border-t border-line-soft">
          <p className="text-xs text-ink-soft">
            {saved && <span className="text-jade">✓ 已儲存</span>}
          </p>
          <Button type="button" onClick={save} disabled={pending}>
            {pending ? "儲存中…" : "儲存地點資訊"}
          </Button>
        </div>
      </div>
    </div>
  );
}
