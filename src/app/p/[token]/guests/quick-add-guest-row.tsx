"use client";

import { useRef, useState, useTransition } from "react";
import type { Family } from "@prisma/client";
import { addGuestAction } from "./actions";
import { SIDE_LABEL } from "./labels";

/** 賓客名單表格末端的 inline 快速新增列。 */
export function QuickAddGuestRow({
  token,
  families,
  cols,
}: {
  token: string;
  families: Family[];
  cols: number;
}) {
  const [open, setOpen] = useState(false);
  const [pending, start] = useTransition();
  const nameRef = useRef<HTMLInputElement>(null);

  function submit(form: HTMLFormElement) {
    const fd = new FormData(form);
    if (!String(fd.get("name") ?? "").trim()) {
      setOpen(false);
      return;
    }
    start(async () => {
      await addGuestAction(token, fd);
      form.reset();
      nameRef.current?.focus();
    });
  }

  if (!open) {
    return (
      <tr className="hover:bg-paper-deep/30 transition-colors">
        <td colSpan={cols} className="px-3 py-2.5">
          <button
            type="button"
            onClick={() => {
              setOpen(true);
              setTimeout(() => nameRef.current?.focus(), 0);
            }}
            className="w-full flex items-center gap-2 text-xs text-ink-mute hover:text-rouge transition-colors group/add"
          >
            <span className="w-5 h-5 rounded-full border-2 border-dashed border-line group-hover/add:border-rouge flex items-center justify-center text-rouge">
              +
            </span>
            <span>新增賓客（可只填姓名）</span>
          </button>
        </td>
      </tr>
    );
  }

  return (
    <tr className="bg-rouge-tint/30">
      <td colSpan={cols} className="px-3 py-3">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            submit(e.currentTarget);
          }}
          onKeyDown={(e) => {
            if (e.key === "Escape") {
              e.preventDefault();
              setOpen(false);
            }
          }}
          className="grid grid-cols-12 gap-2 items-center"
        >
          <span
            className="col-span-1 sm:col-span-[unset] w-5 h-5 rounded-full border-2 border-dashed border-rouge flex-shrink-0"
            aria-hidden
          />
          <input
            ref={nameRef}
            name="name"
            placeholder="姓名（Enter 送出）"
            required
            autoComplete="off"
            className="col-span-5 sm:col-span-3 bg-white border border-line rounded px-2 py-1.5 text-sm outline-none focus:border-rouge"
          />
          <select
            name="side"
            defaultValue="NEUTRAL"
            className="col-span-3 sm:col-span-2 bg-white border border-line rounded px-2 py-1.5 text-sm outline-none focus:border-rouge"
            title="立場"
          >
            <option value="BRIDE">{SIDE_LABEL.BRIDE}</option>
            <option value="GROOM">{SIDE_LABEL.GROOM}</option>
            <option value="NEUTRAL">{SIDE_LABEL.NEUTRAL}</option>
          </select>
          <select
            name="familyId"
            defaultValue=""
            className="col-span-3 sm:col-span-3 bg-white border border-line rounded px-2 py-1.5 text-sm outline-none focus:border-rouge"
            title="家族"
          >
            <option value="">— 無家族 —</option>
            {families.map((f) => (
              <option key={f.id} value={f.id}>
                [{SIDE_LABEL[f.side]}] {f.name}
              </option>
            ))}
          </select>
          <input
            name="relation"
            placeholder="關係（如：表妹）"
            className="col-span-6 sm:col-span-2 bg-white border border-line rounded px-2 py-1.5 text-sm outline-none focus:border-rouge"
          />
          <input
            name="giftExpected"
            type="number"
            min={0}
            step={100}
            placeholder="預估禮金"
            className="col-span-6 sm:col-span-2 bg-white border border-line rounded px-2 py-1.5 text-sm tabular-nums outline-none focus:border-rouge"
          />
          <div className="col-span-12 flex items-center gap-3 justify-end pt-1">
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="text-xs text-ink-soft hover:text-rouge"
            >
              取消
            </button>
            <button
              type="submit"
              disabled={pending}
              className="text-xs text-rouge hover:underline disabled:opacity-50"
            >
              {pending ? "新增中…" : "新增（再按 Enter 可連續新增）"}
            </button>
          </div>
        </form>
      </td>
    </tr>
  );
}
