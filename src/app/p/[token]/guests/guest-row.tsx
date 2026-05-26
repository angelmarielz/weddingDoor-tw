"use client";

import { useTransition, useState } from "react";
import type { Family, Guest } from "@prisma/client";
import { Select } from "@/components/ui/input";
import { formatTWD, cn } from "@/lib/utils";
import {
  deleteGuestAction,
  updateGuestAction,
} from "./actions";
import { DIETARY_LABEL, RSVP_BADGE, RSVP_LABEL, SIDE_LABEL } from "./labels";

type GuestWithFamily = Guest & { family: Family | null };

export function GuestRow({
  token,
  guest,
  families,
}: {
  token: string;
  guest: GuestWithFamily;
  families: Family[];
}) {
  const [pending, start] = useTransition();
  const [editing, setEditing] = useState(false);

  function quickUpdate(field: string, value: string) {
    start(async () => {
      const fd = new FormData();
      fd.set(field, value);
      await updateGuestAction(token, guest.id, fd);
    });
  }

  function onRemove() {
    if (!confirm(`確定要刪除「${guest.name}」嗎？`)) return;
    start(async () => {
      await deleteGuestAction(token, guest.id);
    });
  }

  return (
    <tr className={cn(pending && "opacity-60")}>
      <td className="px-3 py-2 align-top">
        <div className="font-medium">{guest.name}</div>
        {guest.nameEn && (
          <div className="text-xs text-ink-soft">{guest.nameEn}</div>
        )}
        {guest.relation && (
          <div className="text-xs text-ink-soft mt-0.5">{guest.relation}</div>
        )}
      </td>

      <td className="px-3 py-2 align-top">
        <div className="flex gap-1 items-center">
          <span className="text-xs px-1.5 py-0.5 rounded bg-paper-deep">
            {SIDE_LABEL[guest.side]}
          </span>
          {guest.family && (
            <span className="text-xs text-ink-soft truncate max-w-[10rem]">
              {guest.family.name}
            </span>
          )}
        </div>
        {guest.preferredTable && (
          <div className="text-xs text-ink-soft mt-1">
            桌：{guest.preferredTable}
          </div>
        )}
      </td>

      <td className="px-3 py-2 align-top">
        <RsvpSelect
          value={guest.rsvpEngagement}
          onChange={(v) => quickUpdate("rsvpEngagement", v)}
        />
      </td>
      <td className="px-3 py-2 align-top">
        <RsvpSelect
          value={guest.rsvpWedding}
          onChange={(v) => quickUpdate("rsvpWedding", v)}
        />
      </td>

      <td className="px-3 py-2 align-top">
        <span
          className={cn(
            "text-xs px-2 py-0.5 rounded",
            guest.dietary === "STANDARD"
              ? "bg-paper-deep text-ink-soft"
              : "bg-jade/15 text-jade",
          )}
        >
          {DIETARY_LABEL[guest.dietary]}
        </span>
        {guest.allergies && (
          <div className="text-xs text-rouge mt-1">過敏：{guest.allergies}</div>
        )}
      </td>

      <td className="px-3 py-2 align-top text-xs">
        {guest.plusOne ? (
          <div>+ 伴 {guest.plusOneName ? `(${guest.plusOneName})` : ""}</div>
        ) : (
          <div className="text-ink-soft">—</div>
        )}
        {guest.withChildren && guest.childCount > 0 && (
          <div>童 × {guest.childCount}</div>
        )}
      </td>

      <td className="px-3 py-2 align-top text-right tabular-nums whitespace-nowrap">
        <div className="text-xs text-ink-soft">
          預 {formatTWD(guest.giftExpected ?? 0)}
        </div>
        <div className="font-medium">
          {formatTWD(guest.giftReceived ?? 0)}
        </div>
      </td>

      <td className="px-3 py-2 align-top text-right">
        {guest.rsvpToken && (
          <button
            type="button"
            className="text-xs text-ink-mute hover:text-rouge p-1 mr-1"
            onClick={() => {
              const url = `${window.location.origin}/r/${guest.rsvpToken}`;
              navigator.clipboard.writeText(url).then(() => {
                alert(`已複製 ${guest.name} 的回函連結：\n${url}`);
              });
            }}
            aria-label={`複製 ${guest.name} 的 RSVP 連結`}
            title="複製回函連結"
          >
            🔗
          </button>
        )}
        <button
          type="button"
          className="text-xs text-ink-soft hover:text-rouge p-1"
          onClick={onRemove}
          aria-label={`刪除 ${guest.name}`}
        >
          ✕
        </button>
      </td>
    </tr>
  );
}

function RsvpSelect({
  value,
  onChange,
}: {
  value: keyof typeof RSVP_LABEL;
  onChange: (v: keyof typeof RSVP_LABEL) => void;
}) {
  return (
    <select
      value={value}
      onChange={(e) => onChange(e.target.value as keyof typeof RSVP_LABEL)}
      className={cn(
        "text-xs px-1.5 py-0.5 rounded border-0 focus:outline-none focus:ring-1 focus:ring-rouge/40",
        RSVP_BADGE[value],
      )}
    >
      {(["PENDING", "YES", "NO", "MAYBE", "NOT_INVITED"] as const).map((v) => (
        <option key={v} value={v}>
          {RSVP_LABEL[v]}
        </option>
      ))}
    </select>
  );
}
