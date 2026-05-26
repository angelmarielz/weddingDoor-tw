"use client";

import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Input, Label, Textarea } from "@/components/ui/input";
import { PublishToggle } from "../publish-toggle";
import { updatePageContentAction } from "../actions";
import type { HomeContent } from "@/lib/website";

export function HomeSection({
  token,
  page,
  previewUrl,
}: {
  token: string;
  page?: { id: string; title: string; content: unknown; isPublic: boolean };
  previewUrl: string;
}) {
  const [pending, start] = useTransition();
  const [saved, setSaved] = useState(false);

  const initial: HomeContent =
    (page?.content && typeof page.content === "object"
      ? (page.content as HomeContent)
      : null) ?? {
      intro: "",
      ctaText: "查看婚禮資訊",
      showCountdown: true,
    };

  const [intro, setIntro] = useState(initial.intro ?? "");
  const [ctaText, setCtaText] = useState(initial.ctaText ?? "查看婚禮資訊");
  const [showCountdown, setShowCountdown] = useState(initial.showCountdown ?? true);
  const [title, setTitle] = useState(page?.title ?? "首頁");

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSaved(false);
    start(async () => {
      await updatePageContentAction(token, "home", {
        title,
        content: {
          intro,
          ctaText,
          showCountdown,
        } satisfies HomeContent,
      });
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    });
  }

  return (
    <div className="space-y-5">
      <SectionHeader
        title="首頁（Hero）"
        description="賓客一打開婚禮網站第一眼看到的畫面。我們會自動顯示新人名字、婚禮日期、倒數計時和兩個主要按鈕。"
        token={token}
        pageKey="home"
        isPublic={page?.isPublic ?? true}
        previewUrl={previewUrl}
      />

      <form onSubmit={onSubmit} className="card-soft p-6 space-y-5">
        <div>
          <Label htmlFor="home-title">頁面標題（瀏覽器分頁文字）</Label>
          <Input
            id="home-title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            maxLength={60}
          />
        </div>

        <div>
          <Label htmlFor="home-intro">歡迎語（顯示在大標下方）</Label>
          <Textarea
            id="home-intro"
            value={intro}
            onChange={(e) => setIntro(e.target.value)}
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
            value={ctaText}
            onChange={(e) => setCtaText(e.target.value)}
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
            checked={showCountdown}
            onChange={(e) => setShowCountdown(e.target.checked)}
            className="w-4 h-4 accent-rouge"
          />
          <Label htmlFor="home-countdown" className="mb-0">
            顯示婚禮日倒數計時
          </Label>
        </div>

        <div className="flex items-center justify-between pt-2">
          <p className="text-xs text-ink-soft">
            {saved && <span className="text-jade">✓ 已儲存</span>}
          </p>
          <Button type="submit" disabled={pending}>
            {pending ? "儲存中…" : "儲存首頁設定"}
          </Button>
        </div>
      </form>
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
}: {
  title: string;
  description: string;
  token: string;
  pageKey: string;
  isPublic: boolean;
  previewUrl: string;
}) {
  return (
    <div className="card-flat p-5 flex items-start justify-between gap-4 flex-wrap">
      <div className="min-w-0 flex-1">
        <h2 className="font-serif text-xl mb-1">{title}</h2>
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
