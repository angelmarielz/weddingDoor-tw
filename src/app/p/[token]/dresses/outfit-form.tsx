"use client";

import { useState, useTransition, type FormEvent } from "react";
import type { DressOutfit, DressOccasion, DressStatus } from "@prisma/client";
import { Button } from "@/components/ui/button";
import { DRESS_ARCHETYPES } from "@/lib/dress-styles";
import { OCCASION_META, STATUS_META } from "./dresses-types";
import { addDressAction, updateDressAction } from "./actions";

const OCCASIONS: DressOccasion[] = [
  "ENGAGEMENT",
  "TEA_CEREMONY",
  "CEREMONY_MAIN",
  "RECEPTION_SECOND",
  "RECEPTION_THIRD",
  "SEND_OFF",
  "RETURN_VISIT",
  "OTHER",
];

const STATUSES: DressStatus[] = [
  "WISHLIST",
  "TRIED_ON",
  "BOOKED",
  "PAID",
  "PICKED_UP",
  "RETURNED",
];

const SILHOUETTE_HINTS = [
  "A-line",
  "魚尾 / Mermaid",
  "Ball gown 蓬裙",
  "Empire",
  "Sheath 直筒",
  "旗袍",
  "龍鳳褂",
];

const FABRIC_HINTS = [
  "蕾絲 (Lace)",
  "緞面 (Satin)",
  "雪紡 (Chiffon)",
  "歐根紗 (Organza)",
  "提花 (Jacquard)",
  "薄紗 (Tulle)",
];

export function OutfitForm({
  token,
  outfit,
  defaultOccasion,
  onClose,
}: {
  token: string;
  outfit?: DressOutfit;
  defaultOccasion?: DressOccasion;
  onClose: () => void;
}) {
  const isEdit = !!outfit;
  const [pending, start] = useTransition();
  const [error, setError] = useState<string | null>(null);

  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    setError(null);
    start(async () => {
      try {
        if (isEdit && outfit) {
          await updateDressAction(token, outfit.id, fd);
        } else {
          await addDressAction(token, fd);
        }
        onClose();
      } catch (err) {
        setError(err instanceof Error ? err.message : "儲存失敗");
      }
    });
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-ink/40 backdrop-blur-sm p-0 sm:p-4 overflow-y-auto"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="bg-paper w-full sm:max-w-2xl rounded-t-2xl sm:rounded-2xl shadow-2xl max-h-[95vh] overflow-y-auto">
        <header className="sticky top-0 bg-paper border-b border-line-soft px-5 sm:px-6 py-3.5 flex items-center justify-between z-10">
          <h2 className="font-serif text-lg">
            {isEdit ? "編輯禮服" : "新增禮服"}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="text-ink-soft hover:text-rouge text-sm"
            aria-label="關閉"
          >
            ✕
          </button>
        </header>

        <form onSubmit={submit} className="p-5 sm:p-6 space-y-5">
          <Field label="場合" required>
            <select
              name="occasion"
              defaultValue={outfit?.occasion ?? defaultOccasion ?? "CEREMONY_MAIN"}
              required
              className="w-full px-3 py-2 bg-paper-deep/30 border border-line rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-plum-soft focus:border-plum"
            >
              {OCCASIONS.map((occ) => (
                <option key={occ} value={occ}>
                  {OCCASION_META[occ].icon} {OCCASION_META[occ].label}
                </option>
              ))}
            </select>
          </Field>

          <Field label="名稱 / 簡稱" hint="例：白色公主婚紗、紅色魚尾敬酒服">
            <input
              type="text"
              name="label"
              defaultValue={outfit?.label ?? ""}
              maxLength={100}
              placeholder="留空也可以"
              className="w-full px-3 py-2 bg-paper-deep/30 border border-line rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-plum-soft focus:border-plum"
            />
          </Field>

          <div className="grid sm:grid-cols-2 gap-4">
            <Field label="風格">
              <select
                name="styleKey"
                defaultValue={outfit?.styleKey ?? ""}
                className="w-full px-3 py-2 bg-paper-deep/30 border border-line rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-plum-soft focus:border-plum"
              >
                <option value="">— 未指定 —</option>
                {Object.values(DRESS_ARCHETYPES).map((a) => (
                  <option key={a.key} value={a.key}>
                    {a.emoji} {a.title}
                  </option>
                ))}
              </select>
            </Field>

            <Field label="顏色">
              <input
                type="text"
                name="color"
                defaultValue={outfit?.color ?? ""}
                maxLength={40}
                placeholder="例：象牙白 / 香檳金 / 中國紅"
                className="w-full px-3 py-2 bg-paper-deep/30 border border-line rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-plum-soft focus:border-plum"
              />
            </Field>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <Field label="版型">
              <input
                type="text"
                name="silhouette"
                defaultValue={outfit?.silhouette ?? ""}
                maxLength={60}
                list="silhouette-hints"
                placeholder="例：A-line / 魚尾"
                className="w-full px-3 py-2 bg-paper-deep/30 border border-line rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-plum-soft focus:border-plum"
              />
              <datalist id="silhouette-hints">
                {SILHOUETTE_HINTS.map((s) => (
                  <option key={s} value={s} />
                ))}
              </datalist>
            </Field>

            <Field label="材質">
              <input
                type="text"
                name="fabric"
                defaultValue={outfit?.fabric ?? ""}
                maxLength={60}
                list="fabric-hints"
                placeholder="例：蕾絲、緞面"
                className="w-full px-3 py-2 bg-paper-deep/30 border border-line rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-plum-soft focus:border-plum"
              />
              <datalist id="fabric-hints">
                {FABRIC_HINTS.map((s) => (
                  <option key={s} value={s} />
                ))}
              </datalist>
            </Field>
          </div>

          <Field label="店家" hint="婚紗店、設計師名稱、租借通路">
            <input
              type="text"
              name="vendor"
              defaultValue={outfit?.vendor ?? ""}
              maxLength={120}
              placeholder="例：蘇菲雅婚紗 信義店"
              className="w-full px-3 py-2 bg-paper-deep/30 border border-line rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-plum-soft focus:border-plum"
            />
          </Field>

          <div className="grid sm:grid-cols-3 gap-4">
            <Field label="租或買">
              <select
                name="isRental"
                defaultValue={
                  outfit ? (outfit.isRental ? "true" : "false") : "true"
                }
                className="w-full px-3 py-2 bg-paper-deep/30 border border-line rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-plum-soft focus:border-plum"
              >
                <option value="true">租借</option>
                <option value="false">買斷</option>
              </select>
            </Field>

            <div className="sm:col-span-2">
              <Field label="價格 (NT$)" hint="租金或買斷價">
                <input
                  type="number"
                  name="priceTwd"
                  defaultValue={outfit?.priceTwd ?? ""}
                  min={0}
                  step={100}
                  placeholder="0"
                  className="w-full px-3 py-2 bg-paper-deep/30 border border-line rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-plum-soft focus:border-plum tabular-nums"
                />
              </Field>
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <Field label="取件日">
              <input
                type="date"
                name="pickupDate"
                defaultValue={
                  outfit?.pickupDate
                    ? new Date(outfit.pickupDate).toISOString().slice(0, 10)
                    : ""
                }
                className="w-full px-3 py-2 bg-paper-deep/30 border border-line rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-plum-soft focus:border-plum"
              />
            </Field>
            <Field label="歸還日">
              <input
                type="date"
                name="returnDate"
                defaultValue={
                  outfit?.returnDate
                    ? new Date(outfit.returnDate).toISOString().slice(0, 10)
                    : ""
                }
                className="w-full px-3 py-2 bg-paper-deep/30 border border-line rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-plum-soft focus:border-plum"
              />
            </Field>
          </div>

          <Field label="狀態">
            <select
              name="status"
              defaultValue={outfit?.status ?? "WISHLIST"}
              className="w-full px-3 py-2 bg-paper-deep/30 border border-line rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-plum-soft focus:border-plum"
            >
              {STATUSES.map((st) => (
                <option key={st} value={st}>
                  {STATUS_META[st].emoji} {STATUS_META[st].label}
                </option>
              ))}
            </select>
          </Field>

          <Field
            label="照片連結"
            hint="可以貼試穿照、雜誌參考圖、官網連結。之後也可以上傳到「相簿」用那邊的網址。"
          >
            <input
              type="url"
              name="photoUrl"
              defaultValue={outfit?.photoUrl ?? ""}
              maxLength={500}
              placeholder="https://…"
              className="w-full px-3 py-2 bg-paper-deep/30 border border-line rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-plum-soft focus:border-plum"
            />
          </Field>

          <Field label="備註">
            <textarea
              name="notes"
              defaultValue={outfit?.notes ?? ""}
              rows={3}
              maxLength={500}
              placeholder="例：頭紗款式、配件搭配、修改地方"
              className="w-full px-3 py-2 bg-paper-deep/30 border border-line rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-plum-soft focus:border-plum resize-none"
            />
          </Field>

          {error && (
            <p className="text-sm text-rouge bg-rouge/10 border border-rouge/30 rounded px-3 py-2">
              {error}
            </p>
          )}

          <div className="flex justify-end gap-2 pt-2 border-t border-line-soft">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={onClose}
              disabled={pending}
            >
              取消
            </Button>
            <Button type="submit" size="sm" disabled={pending}>
              {pending ? "儲存中…" : isEdit ? "儲存" : "新增"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}

function Field({
  label,
  hint,
  required,
  children,
}: {
  label: string;
  hint?: string;
  required?: boolean;
  children: React.ReactNode;
}) {
  return (
    <label className="block">
      <span className="text-[11.5px] uppercase tracking-wider text-ink-mute block mb-1.5">
        {label}
        {required && <span className="text-rouge ml-1">*</span>}
      </span>
      {children}
      {hint && (
        <span className="block mt-1 text-[11px] text-ink-mute leading-snug">
          {hint}
        </span>
      )}
    </label>
  );
}
