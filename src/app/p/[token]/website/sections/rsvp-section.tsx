"use client";

import { useCallback, useMemo, useState } from "react";
import { Label, Textarea } from "@/components/ui/input";
import { SectionHeader } from "./home-section";
import { updatePageContentAction } from "../actions";
import { useAutoSave } from "@/lib/use-autosave";
import { useRegisterAutoSave } from "../autosave-context";
import { SectionStatusPill } from "../save-status-bar";
import type { RsvpContent } from "@/lib/website";

type Page = { id: string; title: string; content: unknown; isPublic: boolean };
type RsvpForm = { intro: string; closingNote: string };

export function RsvpSection({
  token,
  page,
  previewUrl,
  guestCount,
}: {
  token: string;
  page?: Page;
  previewUrl: string;
  guestCount: number;
}) {
  const initialContent: RsvpContent =
    (page?.content && typeof page.content === "object"
      ? (page.content as RsvpContent)
      : null) ?? {};

  const initial = useMemo<RsvpForm>(
    () => ({
      intro: initialContent.intro ?? "",
      closingNote: initialContent.closingNote ?? "",
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );

  const [form, setForm] = useState<RsvpForm>(initial);

  const save = useCallback(
    async (data: RsvpForm) => {
      await updatePageContentAction(
        token,
        "rsvp",
        {
          title: page?.title ?? "線上回函",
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
  useRegisterAutoSave("rsvp", "線上回函", auto);

  return (
    <div className="space-y-5">
      <SectionHeader
        title="線上回函"
        description="賓客在公開網站可以輸入自己的姓名找到專屬回函連結。下面可以編輯介紹文字與結尾語。"
        token={token}
        pageKey="rsvp"
        isPublic={page?.isPublic ?? true}
        previewUrl={`${previewUrl}#rsvp`}
        statusPill={
          <SectionStatusPill status={auto.status} isDirty={auto.isDirty} />
        }
      />

      <div className="card-soft p-6 space-y-5">
        <div className="rounded-lg bg-paper-deep/40 p-4 text-sm">
          <p className="font-semibold mb-1">運作方式</p>
          <p className="text-ink-soft leading-relaxed">
            賓客造訪公開網站時，會看到一個搜尋框，輸入自己的姓名即可找到專屬的回函連結。
            目前你已建立 <strong className="text-ink">{guestCount}</strong> 位有
            RSVP token 的賓客；若名單中找不到，賓客會被引導聯絡新人。
          </p>
        </div>

        <div>
          <Label htmlFor="rsvp-intro">介紹文字（顯示在搜尋框上方）</Label>
          <Textarea
            id="rsvp-intro"
            value={form.intro}
            onChange={(e) => setForm((f) => ({ ...f, intro: e.target.value }))}
            rows={3}
            placeholder="例：請輸入您的姓名，我們會為您準備專屬回函。"
            maxLength={300}
          />
        </div>

        <div>
          <Label htmlFor="rsvp-closing">結尾語（顯示在搜尋框下方）</Label>
          <Textarea
            id="rsvp-closing"
            value={form.closingNote}
            onChange={(e) =>
              setForm((f) => ({ ...f, closingNote: e.target.value }))
            }
            rows={3}
            placeholder="例：請於 2026/3/15 前回覆，方便我們確認桌數與菜單。如有問題請聯絡新郎 09xx-xxx-xxx。"
            maxLength={400}
          />
        </div>
      </div>
    </div>
  );
}

