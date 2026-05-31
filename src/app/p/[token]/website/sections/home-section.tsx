"use client";

import { useCallback, useMemo, useState } from "react";
import { Input, Label, Textarea } from "@/components/ui/input";
import { PublishToggle } from "../publish-toggle";
import { updatePageContentAction } from "../actions";
import { useAutoSave } from "@/lib/use-autosave";
import { useRegisterAutoSave } from "../autosave-context";
import { SectionStatusPill } from "../save-status-bar";
import type { HomeContent } from "@/lib/website";

type HomeForm = {
  title: string;
  intro: string;
  ctaText: string;
  showCountdown: boolean;
};

export function HomeSection({
  token,
  page,
  previewUrl,
}: {
  token: string;
  page?: { id: string; title: string; content: unknown; isPublic: boolean };
  previewUrl: string;
}) {
  const initialFromServer: HomeContent =
    (page?.content && typeof page.content === "object"
      ? (page.content as HomeContent)
      : null) ?? {};

  const initial = useMemo<HomeForm>(
    () => ({
      title: page?.title ?? "首頁",
      intro: initialFromServer.intro ?? "",
      ctaText: initialFromServer.ctaText ?? "查看婚禮資訊",
      showCountdown: initialFromServer.showCountdown ?? true,
    }),
    // page is stable for the editor's lifetime (server data flows in once)
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );

  const [form, setForm] = useState<HomeForm>(initial);

  const save = useCallback(
    async (data: HomeForm) => {
      await updatePageContentAction(
        token,
        "home",
        {
          title: data.title,
          content: {
            intro: data.intro,
            ctaText: data.ctaText,
            showCountdown: data.showCountdown,
          } satisfies HomeContent,
        },
        { skipRevalidate: true },
      );
    },
    [token],
  );

  const auto = useAutoSave({ data: form, initial, save });
  useRegisterAutoSave("home", "首頁", auto);

  return (
    <div className="space-y-5">
      <SectionHeader
        title="首頁（Hero）"
        description="賓客一打開婚禮網站第一眼看到的畫面。我們會自動顯示新人名字、婚禮日期、倒數計時和兩個主要按鈕。"
        token={token}
        pageKey="home"
        isPublic={page?.isPublic ?? true}
        previewUrl={previewUrl}
        statusPill={
          <SectionStatusPill status={auto.status} isDirty={auto.isDirty} />
        }
      />

      <div className="card-soft p-6 space-y-5">
        <div>
          <Label htmlFor="home-title">頁面標題（瀏覽器分頁文字）</Label>
          <Input
            id="home-title"
            value={form.title}
            onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
            maxLength={60}
          />
        </div>

        <div>
          <Label htmlFor="home-intro">歡迎語（顯示在大標下方）</Label>
          <Textarea
            id="home-intro"
            value={form.intro}
            onChange={(e) => setForm((f) => ({ ...f, intro: e.target.value }))}
            rows={3}
            placeholder="例：謝謝你來看我們的婚禮網站。所有資訊都在這裡，請慢慢看，準時赴宴 ❤"
            maxLength={300}
          />
          <p className="text-xs text-ink-soft mt-1">
            空白也可以，留白會有自己的美感。
          </p>
        </div>

        <div>
          <Label htmlFor="home-cta">主要按鈕文字</Label>
          <Input
            id="home-cta"
            value={form.ctaText}
            onChange={(e) => setForm((f) => ({ ...f, ctaText: e.target.value }))}
            maxLength={20}
            placeholder="查看婚禮資訊"
          />
          <p className="text-xs text-ink-soft mt-1">
            這顆按鈕會把賓客捲動到「婚禮資訊」段落。
          </p>
        </div>

        <div className="flex items-center gap-3 pt-2 border-t border-line-soft">
          <input
            type="checkbox"
            id="home-countdown"
            checked={form.showCountdown}
            onChange={(e) =>
              setForm((f) => ({ ...f, showCountdown: e.target.checked }))
            }
            className="w-4 h-4 accent-rouge"
          />
          <Label htmlFor="home-countdown" className="mb-0">
            顯示婚禮日倒數計時
          </Label>
        </div>
      </div>
    </div>
  );
}

/* Reusable section header — used by every page editor */
export function SectionHeader({
  title,
  description,
  token,
  pageKey,
  isPublic,
  previewUrl,
  statusPill,
}: {
  title: string;
  description: string;
  token: string;
  pageKey: string;
  isPublic: boolean;
  previewUrl: string;
  statusPill?: React.ReactNode;
}) {
  return (
    <div className="card-flat p-5 flex items-start justify-between gap-4 flex-wrap">
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-3 flex-wrap mb-1">
          <h2 className="font-serif text-xl">{title}</h2>
          {statusPill}
        </div>
        <p className="text-sm text-ink-soft">{description}</p>
      </div>
      <div className="flex items-center gap-2 flex-shrink-0">
        <a
          href={previewUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="text-xs text-ink-soft hover:text-rouge"
        >
          預覽 ↗
        </a>
        <PublishToggle
          token={token}
          pageKey={pageKey as never}
          isPublic={isPublic}
        />
      </div>
    </div>
  );
}

