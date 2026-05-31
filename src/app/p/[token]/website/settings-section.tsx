"use client";

import { useCallback, useMemo, useState, useSyncExternalStore } from "react";
import { Input, Label } from "@/components/ui/input";
import { PRESET_THEMES, THEME_STYLES, type ThemeStyle } from "@/lib/website";
import { cn } from "@/lib/utils";
import { updateWebsiteSettingsAction } from "./actions";
import { useAutoSave } from "@/lib/use-autosave";
import { useRegisterAutoSave } from "./autosave-context";
import { SectionStatusPill } from "./save-status-bar";

type SettingsForm = {
  slug: string;
  themeColor: string;
  themeStyle: ThemeStyle;
  coverPhoto: string;
};

// useSyncExternalStore helpers for window.location.origin. The store
// "never changes" within a session, so subscribe is a noop.
const subscribeNoop = () => () => {};
const getOriginClient = () => window.location.origin;
const getOriginServer = () => "";

export function SettingsSection({
  token,
  slug,
  themeColor,
  themeStyle,
  coverPhoto,
  partnerAName,
  partnerBName,
  publicBaseUrl,
}: {
  token: string;
  slug: string;
  themeColor: string;
  themeStyle: string;
  coverPhoto: string;
  partnerAName: string;
  partnerBName: string;
  publicBaseUrl: string;
}) {
  const initial = useMemo<SettingsForm>(
    () => ({
      slug,
      themeColor,
      themeStyle: ((themeStyle as ThemeStyle) || "classic") as ThemeStyle,
      coverPhoto,
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );

  const [form, setForm] = useState<SettingsForm>(initial);

  const slugValid = /^[a-z0-9][a-z0-9-]{1,38}[a-z0-9]$/.test(form.slug);

  const save = useCallback(
    async (data: SettingsForm) => {
      const fd = new FormData();
      fd.set("slug", data.slug);
      fd.set("themeColor", data.themeColor);
      fd.set("themeStyle", data.themeStyle);
      fd.set("coverPhoto", data.coverPhoto);
      await updateWebsiteSettingsAction(token, fd, { skipRevalidate: true });
    },
    [token],
  );

  const auto = useAutoSave({
    data: form,
    initial,
    save,
    enabled: slugValid,
  });
  useRegisterAutoSave("settings", "設定", auto);

  // window.location.origin can't be read during SSR. useSyncExternalStore
  // is the React 19 / strict-effects friendly pattern: getServerSnapshot
  // returns "" so server HTML matches the first client render, then the
  // browser snapshot kicks in synchronously during hydration without
  // tripping the `react-hooks/set-state-in-effect` rule or causing a
  // hydration mismatch.
  const origin = useSyncExternalStore(
    subscribeNoop,
    getOriginClient,
    getOriginServer,
  );

  const coupleLabel =
    [partnerAName, partnerBName].filter(Boolean).join(" & ") || "新人";

  return (
    <div className="space-y-6">
      {/* Live preview band */}
      <div
        className="rounded-2xl overflow-hidden border border-line shadow-[var(--shadow-soft)]"
        style={{ borderColor: form.themeColor + "40" }}
      >
        <div
          className="relative aspect-[16/7] flex items-center justify-center"
          style={{
            background: form.coverPhoto
              ? `linear-gradient(180deg, ${form.themeColor}10 0%, ${form.themeColor}30 100%), url("${form.coverPhoto}") center / cover no-repeat`
              : `linear-gradient(135deg, ${form.themeColor}20 0%, ${form.themeColor}40 100%)`,
          }}
        >
          <div className="text-center">
            <div
              className={cn(
                "text-3xl sm:text-4xl mb-2",
                form.themeStyle === "modern"
                  ? "font-sans font-light"
                  : "font-serif",
              )}
              style={{ color: form.themeColor }}
            >
              {coupleLabel}
            </div>
            <div className="text-xs uppercase tracking-widest text-ink-soft">
              即時預覽　·　主題：
              {form.themeStyle === "classic"
                ? "經典"
                : form.themeStyle === "modern"
                  ? "簡約"
                  : "花園"}
            </div>
          </div>
        </div>
      </div>

      <div className="card-soft p-6 space-y-6">
        <div className="flex items-center justify-between gap-3 flex-wrap">
          <h2 className="font-serif text-xl">基本設定</h2>
          <SectionStatusPill status={auto.status} isDirty={auto.isDirty} />
        </div>

        {/* Slug */}
        <div>
          <Label htmlFor="slug-input">公開網址（slug）</Label>
          <div className="flex items-center gap-1 mt-1">
            <span className="px-3 py-2 rounded-l-md border border-r-0 border-line bg-paper-deep text-ink-soft text-sm font-mono whitespace-nowrap">
              /w/
            </span>
            <Input
              id="slug-input"
              name="slug"
              value={form.slug}
              onChange={(e) =>
                setForm((f) => ({ ...f, slug: e.target.value.toLowerCase() }))
              }
              className="rounded-l-none"
              pattern="[a-z0-9][a-z0-9\-]{1,38}[a-z0-9]"
              minLength={3}
              maxLength={40}
              required
            />
          </div>
          <p className="text-xs mt-1.5">
            {slugValid ? (
              <span className="text-ink-soft">
                可使用。完整網址：
                <span className="text-rouge ml-1 font-mono">
                  {origin}
                  /w/{form.slug}
                </span>
              </span>
            ) : (
              <span className="text-rouge">
                只能使用英文小寫、數字、連字號，首尾必須是英文或數字，3–40 字（網址無效時不會自動儲存）。
              </span>
            )}
          </p>
        </div>

        {/* Theme style */}
        <div>
          <Label>排版主題</Label>
          <div className="grid sm:grid-cols-3 gap-3 mt-2">
            {THEME_STYLES.map((t) => (
              <button
                key={t.name}
                type="button"
                onClick={() => setForm((f) => ({ ...f, themeStyle: t.name }))}
                className={cn(
                  "text-left p-4 rounded-lg border-2 transition-all",
                  form.themeStyle === t.name
                    ? "border-rouge bg-rouge-tint/40"
                    : "border-line bg-white hover:border-rouge/40",
                )}
              >
                <ThemePreview name={t.name} color={form.themeColor} />
                <div className="mt-2 flex items-center gap-2">
                  <span className="font-semibold text-[15px]">{t.label}</span>
                  {form.themeStyle === t.name && (
                    <span className="pill pill-rouge text-[10px]">已選</span>
                  )}
                </div>
                <p className="text-xs text-ink-soft mt-1 leading-relaxed">
                  {t.description}
                </p>
              </button>
            ))}
          </div>
        </div>

        {/* Theme color */}
        <div>
          <Label>主題色</Label>
          <div className="grid grid-cols-5 sm:grid-cols-10 gap-2 mt-1">
            {PRESET_THEMES.map((t) => (
              <button
                key={t.name}
                type="button"
                onClick={() => setForm((f) => ({ ...f, themeColor: t.color }))}
                className={cn(
                  "relative aspect-square rounded-full border-2 transition-all",
                  form.themeColor === t.color
                    ? "border-ink scale-110"
                    : "border-line hover:scale-105",
                )}
                style={{ background: t.color }}
                title={t.label}
                aria-label={t.label}
              >
                {form.themeColor === t.color && (
                  <span className="absolute inset-0 flex items-center justify-center text-white text-sm">
                    ✓
                  </span>
                )}
              </button>
            ))}
          </div>
          <div className="mt-2 flex items-center gap-2">
            <input
              type="color"
              value={form.themeColor}
              onChange={(e) =>
                setForm((f) => ({ ...f, themeColor: e.target.value }))
              }
              className="w-10 h-10 rounded border border-line"
            />
            <span className="text-xs text-ink-soft font-mono">
              {form.themeColor}
            </span>
          </div>
        </div>

        {/* Cover photo */}
        <div>
          <Label htmlFor="cover-input">封面照網址（選填）</Label>
          <Input
            id="cover-input"
            name="coverPhoto"
            type="url"
            value={form.coverPhoto}
            onChange={(e) =>
              setForm((f) => ({ ...f, coverPhoto: e.target.value }))
            }
            placeholder="https://example.com/your-photo.jpg"
          />
          <p className="text-xs text-ink-soft mt-1.5">
            建議使用婚紗照的橫向版本。直接貼網址，未來會支援上傳。
          </p>
        </div>
      </div>
    </div>
  );
}

function ThemePreview({
  name,
  color,
}: {
  name: ThemeStyle;
  color: string;
}) {
  if (name === "modern") {
    return (
      <div className="aspect-[16/9] rounded bg-white border border-line-soft p-3 flex flex-col justify-end">
        <div className="text-[8px] uppercase tracking-[0.3em] text-ink-soft">
          A & B
        </div>
        <div className="font-sans font-light text-[13px]" style={{ color }}>
          We are married
        </div>
        <div className="h-px bg-ink/15 mt-1.5" />
      </div>
    );
  }
  if (name === "garden") {
    return (
      <div
        className="aspect-[16/9] rounded p-3 flex flex-col items-center justify-center text-center"
        style={{
          background:
            "radial-gradient(at 0% 0%, rgba(74,141,114,0.18), transparent 60%), radial-gradient(at 100% 100%, rgba(180,143,74,0.12), transparent 60%), #fdfaf3",
        }}
      >
        <div className="text-[10px]" style={{ color }}>
          ♡
        </div>
        <div className="font-serif text-[12px]" style={{ color }}>
          A & B
        </div>
        <div className="text-[8px] mt-0.5" style={{ color }}>
          ♡ wedding day ♡
        </div>
      </div>
    );
  }
  // classic
  return (
    <div
      className="aspect-[16/9] rounded p-3 flex flex-col items-center justify-center text-center"
      style={{ background: "#fbf8f4", border: "1px solid #ebe3d6" }}
    >
      <div className="text-[14px] leading-none" style={{ color }}>
        囍
      </div>
      <div className="font-serif text-[12px] mt-1" style={{ color }}>
        A & B
      </div>
      <div className="text-[7px] uppercase tracking-[0.3em] text-ink-soft">
        wedding
      </div>
    </div>
  );
}
