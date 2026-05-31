"use client";

import { useCallback, useMemo, useState } from "react";
import { Input, Label, Textarea } from "@/components/ui/input";
import { SectionHeader } from "./home-section";
import { updatePageContentAction } from "../actions";
import { useAutoSave } from "@/lib/use-autosave";
import { useRegisterAutoSave } from "../autosave-context";
import { SectionStatusPill } from "../save-status-bar";
import type { LocationContent } from "@/lib/website";

type Page = { id: string; title: string; content: unknown; isPublic: boolean };

type LocationForm = {
  mapEmbedUrl: string;
  parking: string;
  transit: string;
  customNotes: string;
};

export function LocationSection({
  token,
  page,
  previewUrl,
}: {
  token: string;
  page?: Page;
  previewUrl: string;
}) {
  const initialContent: LocationContent =
    (page?.content && typeof page.content === "object"
      ? (page.content as LocationContent)
      : null) ?? {};

  const initial = useMemo<LocationForm>(
    () => ({
      mapEmbedUrl: initialContent.mapEmbedUrl ?? "",
      parking: initialContent.parking ?? "",
      transit: initialContent.transit ?? "",
      customNotes: initialContent.customNotes ?? "",
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );

  const [form, setForm] = useState<LocationForm>(initial);

  const save = useCallback(
    async (data: LocationForm) => {
      await updatePageContentAction(
        token,
        "location",
        {
          title: page?.title ?? "地點與交通",
          content: data as unknown as Parameters<
            typeof updatePageContentAction
          >[2]["content"],
        },
        { skipRevalidate: true },
      );
    },
    [token, page?.title],
  );

  const auto = useAutoSave({ data: form, initial, save });
  useRegisterAutoSave("location", "地點與交通", auto);

  return (
    <div className="space-y-5">
      <SectionHeader
        title="地點與交通"
        description="不少賓客會問怎麼去、怎麼停車、有沒有捷運。一次寫清楚，就不用每位都單獨回 LINE。"
        token={token}
        pageKey="location"
        isPublic={page?.isPublic ?? true}
        previewUrl={`${previewUrl}#location`}
        statusPill={
          <SectionStatusPill status={auto.status} isDirty={auto.isDirty} />
        }
      />

      <div className="card-soft p-6 space-y-5">
        <div>
          <Label htmlFor="loc-map">Google Maps 嵌入 URL（選填）</Label>
          <Input
            id="loc-map"
            type="url"
            value={form.mapEmbedUrl}
            onChange={(e) =>
              setForm((f) => ({ ...f, mapEmbedUrl: e.target.value }))
            }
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
            value={form.parking}
            onChange={(e) => setForm((f) => ({ ...f, parking: e.target.value }))}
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
            value={form.transit}
            onChange={(e) => setForm((f) => ({ ...f, transit: e.target.value }))}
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
            value={form.customNotes}
            onChange={(e) =>
              setForm((f) => ({ ...f, customNotes: e.target.value }))
            }
            rows={3}
            placeholder="例：建議於開席前 15 分鐘到達。若需協助接送，請聯絡新郎 09xx-xxx-xxx。"
            maxLength={500}
          />
        </div>
      </div>
    </div>
  );
}

