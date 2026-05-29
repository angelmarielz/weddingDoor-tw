"use client";

import { useMemo, useState } from "react";
import type { DressOutfit, DressOccasion, DressStatus } from "@prisma/client";
import { Button } from "@/components/ui/button";
import { cn, formatDateTW, formatTWD } from "@/lib/utils";
import { DRESS_ARCHETYPES } from "@/lib/dress-styles";
import {
  OCCASION_META,
  STATUS_META,
  styleKeyLabel,
} from "./dresses-types";
import { OutfitForm } from "./outfit-form";
import {
  deleteDressAction,
  setDressStatusAction,
} from "./actions";

const OCCASION_ORDER: DressOccasion[] = [
  "ENGAGEMENT",
  "TEA_CEREMONY",
  "CEREMONY_MAIN",
  "RECEPTION_SECOND",
  "RECEPTION_THIRD",
  "SEND_OFF",
  "RETURN_VISIT",
  "OTHER",
];

const STATUS_ORDER: DressStatus[] = [
  "WISHLIST",
  "TRIED_ON",
  "BOOKED",
  "PAID",
  "PICKED_UP",
  "RETURNED",
];

type EditTarget = { mode: "create"; defaultOccasion?: DressOccasion } | { mode: "edit"; outfit: DressOutfit } | null;

export function DressesView({
  token,
  outfits,
}: {
  token: string;
  outfits: DressOutfit[];
}) {
  const [edit, setEdit] = useState<EditTarget>(null);

  const grouped = useMemo(() => {
    const map = new Map<DressOccasion, DressOutfit[]>();
    for (const o of outfits) {
      const list = map.get(o.occasion) ?? [];
      list.push(o);
      map.set(o.occasion, list);
    }
    return OCCASION_ORDER.map((occ) => ({
      occasion: occ,
      meta: OCCASION_META[occ],
      items: map.get(occ) ?? [],
    })).filter((g) => g.items.length > 0);
  }, [outfits]);

  const hasAny = outfits.length > 0;

  return (
    <div className="space-y-6">
      {/* Toolbar */}
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <div className="flex flex-wrap gap-1.5">
          {OCCASION_ORDER.map((occ) => {
            const meta = OCCASION_META[occ];
            return (
              <button
                key={occ}
                type="button"
                onClick={() => setEdit({ mode: "create", defaultOccasion: occ })}
                className="text-[12px] px-2.5 py-1.5 rounded-full bg-paper-deep/40 border border-line-soft hover:border-plum hover:text-plum-deep transition-colors"
                title={`新增${meta.label}`}
              >
                + {meta.icon} {meta.label}
              </button>
            );
          })}
        </div>
        <Button
          type="button"
          size="sm"
          onClick={() => setEdit({ mode: "create" })}
        >
          + 新增禮服
        </Button>
      </div>

      {!hasAny && (
        <div className="card-soft p-10 text-center">
          <div className="text-5xl mb-4 opacity-70" aria-hidden>
            👗
          </div>
          <h2 className="font-serif text-xl mb-2">尚未新增任何禮服</h2>
          <p className="text-ink-soft text-sm leading-relaxed max-w-md mx-auto">
            從上面按「+ 主婚紗」「+ 二進」⋯ 開始記錄。
            建議在試穿時就把照片、價格、店家、取件日記下來，避免到了婚禮前才發現漏訂。
          </p>
        </div>
      )}

      {hasAny && (
        <div className="space-y-7">
          {grouped.map(({ occasion, meta, items }) => (
            <section key={occasion}>
              <header className="flex items-baseline justify-between gap-2 mb-3">
                <h2 className="font-serif text-xl text-ink flex items-center gap-2">
                  <span aria-hidden>{meta.icon}</span>
                  <span>{meta.label}</span>
                  <span className="text-xs text-ink-soft font-normal">
                    ({items.length})
                  </span>
                </h2>
                <p className="text-[11.5px] text-ink-mute">{meta.sub}</p>
              </header>
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {items.map((o) => (
                  <OutfitCard
                    key={o.id}
                    token={token}
                    outfit={o}
                    onEdit={() => setEdit({ mode: "edit", outfit: o })}
                  />
                ))}
              </div>
            </section>
          ))}
        </div>
      )}

      {edit && (
        <OutfitForm
          token={token}
          outfit={edit.mode === "edit" ? edit.outfit : undefined}
          defaultOccasion={
            edit.mode === "create" ? edit.defaultOccasion : undefined
          }
          onClose={() => setEdit(null)}
        />
      )}
    </div>
  );
}

function OutfitCard({
  token,
  outfit,
  onEdit,
}: {
  token: string;
  outfit: DressOutfit;
  onEdit: () => void;
}) {
  const status = STATUS_META[outfit.status];
  const styleLabel = styleKeyLabel(outfit.styleKey);
  const arch = outfit.styleKey
    ? DRESS_ARCHETYPES[outfit.styleKey as keyof typeof DRESS_ARCHETYPES]
    : null;

  async function bumpStatus() {
    const idx = STATUS_ORDER.indexOf(outfit.status);
    if (idx < 0 || idx === STATUS_ORDER.length - 1) return;
    const next = STATUS_ORDER[idx + 1];
    await setDressStatusAction(token, outfit.id, next);
  }

  async function remove() {
    if (!confirm(`刪除「${outfit.label ?? "這件禮服"}」？`)) return;
    await deleteDressAction(token, outfit.id);
  }

  return (
    <article className="card-soft p-0 overflow-hidden flex flex-col">
      {/* Photo */}
      <div
        className={cn(
          "relative aspect-[4/5] bg-paper-deep/30 flex items-center justify-center",
        )}
      >
        {outfit.photoUrl ? (
          /* eslint-disable-next-line @next/next/no-img-element */
          <img
            src={outfit.photoUrl}
            alt={outfit.label ?? "禮服"}
            className="w-full h-full object-cover"
            loading="lazy"
          />
        ) : (
          <div className="text-center text-ink-mute">
            <div className="text-5xl mb-2 opacity-50" aria-hidden>
              {arch?.emoji ?? "👗"}
            </div>
            <div className="text-[11px]">尚未上傳照片</div>
          </div>
        )}
        <span
          className={cn(
            "absolute top-2 left-2 text-[10.5px] px-2 py-1 rounded-full border",
            status.chip,
          )}
        >
          {status.emoji} {status.label}
        </span>
      </div>

      {/* Body */}
      <div className="p-4 flex-1 flex flex-col">
        <div className="flex items-start justify-between gap-2 mb-2">
          <h3 className="font-serif text-lg text-ink leading-tight">
            {outfit.label ?? "（未命名）"}
          </h3>
          <div className="flex gap-1 -mr-1">
            <button
              type="button"
              onClick={onEdit}
              className="text-[11px] text-ink-soft hover:text-rouge p-1"
              aria-label="編輯"
              title="編輯"
            >
              ✎
            </button>
            <button
              type="button"
              onClick={remove}
              className="text-[11px] text-ink-soft hover:text-rouge p-1"
              aria-label="刪除"
              title="刪除"
            >
              ✕
            </button>
          </div>
        </div>

        <dl className="space-y-1 text-[12.5px] flex-1">
          {styleLabel && (
            <div className="flex gap-2">
              <dt className="text-ink-mute w-12 flex-shrink-0">風格</dt>
              <dd className="text-ink-soft">{styleLabel}</dd>
            </div>
          )}
          {outfit.color && (
            <div className="flex gap-2">
              <dt className="text-ink-mute w-12 flex-shrink-0">顏色</dt>
              <dd className="text-ink-soft">{outfit.color}</dd>
            </div>
          )}
          {outfit.silhouette && (
            <div className="flex gap-2">
              <dt className="text-ink-mute w-12 flex-shrink-0">版型</dt>
              <dd className="text-ink-soft">{outfit.silhouette}</dd>
            </div>
          )}
          {outfit.vendor && (
            <div className="flex gap-2">
              <dt className="text-ink-mute w-12 flex-shrink-0">店家</dt>
              <dd className="text-ink-soft">{outfit.vendor}</dd>
            </div>
          )}
          {outfit.priceTwd !== null && (
            <div className="flex gap-2">
              <dt className="text-ink-mute w-12 flex-shrink-0">
                {outfit.isRental ? "租金" : "買斷"}
              </dt>
              <dd className="text-ink font-medium tabular-nums">
                {formatTWD(outfit.priceTwd)}
              </dd>
            </div>
          )}
          {outfit.pickupDate && (
            <div className="flex gap-2">
              <dt className="text-ink-mute w-12 flex-shrink-0">取件</dt>
              <dd className="text-ink-soft">{formatDateTW(outfit.pickupDate)}</dd>
            </div>
          )}
          {outfit.returnDate && (
            <div className="flex gap-2">
              <dt className="text-ink-mute w-12 flex-shrink-0">歸還</dt>
              <dd className="text-ink-soft">{formatDateTW(outfit.returnDate)}</dd>
            </div>
          )}
        </dl>

        {outfit.notes && (
          <p className="mt-2 pt-2 border-t border-line-soft text-[11.5px] text-ink-soft italic leading-relaxed">
            {outfit.notes}
          </p>
        )}

        {/* Quick status bump */}
        {STATUS_ORDER.indexOf(outfit.status) <
          STATUS_ORDER.length - 1 && (
          <button
            type="button"
            onClick={bumpStatus}
            className="mt-3 text-[11.5px] text-plum-deep hover:underline text-left"
          >
            → 標記為「
            {STATUS_META[STATUS_ORDER[STATUS_ORDER.indexOf(outfit.status) + 1]].label}
            」
          </button>
        )}
      </div>
    </article>
  );
}
