"use client";

import { useState, useTransition } from "react";
import type { Dietary, Rsvp } from "@prisma/client";
import { Button } from "@/components/ui/button";
import { Input, Label, Select, Textarea } from "@/components/ui/input";
import { cn, formatDateTW } from "@/lib/utils";
import { submitRsvpAction } from "./actions";

type EventInfo = {
  date: Date | null;
  time: string | null;
  venue: string | null;
  address: string | null;
};

type Initial = {
  attendEngagement: Rsvp;
  attendWedding: Rsvp;
  plusOne: boolean;
  plusOneName: string;
  withChildren: boolean;
  childCount: number;
  dietary: Dietary;
  allergies: string;
  notes: string;
};

const DIET_OPTIONS: { v: Dietary; label: string }[] = [
  { v: "STANDARD", label: "葷食（不忌口）" },
  { v: "VEGETARIAN", label: "全素" },
  { v: "LACTO_OVO_VEG", label: "蛋奶素" },
  { v: "PESCATARIAN", label: "海鮮素" },
  { v: "HALAL", label: "清真" },
  { v: "CHILD_MEAL", label: "兒童餐" },
  { v: "OTHER", label: "其他（請於備註說明）" },
];

export function RsvpForm({
  token,
  initial,
  events,
}: {
  token: string;
  initial: Initial;
  events: {
    engagement?: EventInfo;
    wedding?: EventInfo;
  };
}) {
  const [pending, start] = useTransition();
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [attendEng, setAttendEng] = useState<Rsvp>(initial.attendEngagement);
  const [attendWed, setAttendWed] = useState<Rsvp>(initial.attendWedding);
  const [plusOne, setPlusOne] = useState(initial.plusOne);
  const [withChildren, setWithChildren] = useState(initial.withChildren);

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    const fd = new FormData(e.currentTarget);
    start(async () => {
      const res = await submitRsvpAction(token, fd);
      if (res.ok) setDone(true);
      else setError("送出失敗，請稍後再試。");
    });
  }

  return (
    <form onSubmit={onSubmit} className="space-y-6">
      {events.engagement && (
        <EventRsvpBlock
          title="訂婚"
          info={events.engagement}
          name="attendEngagement"
          value={attendEng}
          onChange={setAttendEng}
        />
      )}

      {events.wedding && (
        <EventRsvpBlock
          title="結婚 / 喜宴"
          info={events.wedding}
          name="attendWedding"
          value={attendWed}
          onChange={setAttendWed}
        />
      )}

      {(attendEng === "YES" || attendWed === "YES") && (
        <div className="border-t border-line-soft pt-5">
          <h3 className="font-semibold mb-4">出席細節</h3>

          <div className="grid sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2 flex items-center gap-3">
              <input
                type="checkbox"
                id="plusOne"
                name="plusOne"
                checked={plusOne}
                onChange={(e) => setPlusOne(e.target.checked)}
                className="w-4 h-4 accent-rouge"
              />
              <Label htmlFor="plusOne" className="mb-0">
                我會帶伴侶 / 朋友一同出席
              </Label>
            </div>
            {plusOne && (
              <div className="sm:col-span-2">
                <Label htmlFor="plusOneName">同行者姓名</Label>
                <Input
                  id="plusOneName"
                  name="plusOneName"
                  defaultValue={initial.plusOneName}
                />
              </div>
            )}

            <div className="sm:col-span-2 flex items-center gap-3">
              <input
                type="checkbox"
                id="withChildren"
                name="withChildren"
                checked={withChildren}
                onChange={(e) => setWithChildren(e.target.checked)}
                className="w-4 h-4 accent-rouge"
              />
              <Label htmlFor="withChildren" className="mb-0">
                我會攜帶兒童
              </Label>
              {withChildren && (
                <Input
                  name="childCount"
                  type="number"
                  min={0}
                  max={10}
                  defaultValue={initial.childCount || 1}
                  className="!w-20 ml-2"
                />
              )}
            </div>

            <div className="sm:col-span-2">
              <Label htmlFor="dietary">飲食偏好</Label>
              <Select
                id="dietary"
                name="dietary"
                defaultValue={initial.dietary}
              >
                {DIET_OPTIONS.map((d) => (
                  <option key={d.v} value={d.v}>
                    {d.label}
                  </option>
                ))}
              </Select>
            </div>

            <div className="sm:col-span-2">
              <Label htmlFor="allergies">過敏 / 忌口（選填）</Label>
              <Input
                id="allergies"
                name="allergies"
                placeholder="例：海鮮、堅果、不吃牛"
                defaultValue={initial.allergies}
              />
            </div>

            <div className="sm:col-span-2">
              <Label htmlFor="notes">想對新人說的話（選填）</Label>
              <Textarea
                id="notes"
                name="notes"
                defaultValue={initial.notes}
                rows={3}
                placeholder="例：祝百年好合！我會準時到場。"
              />
            </div>
          </div>
        </div>
      )}

      {done && (
        <div className="p-4 rounded-lg bg-jade-soft/60 border border-jade/30 text-jade text-sm font-medium text-center">
          ✓ 回覆已送出，新人會收到通知。謝謝你！
        </div>
      )}
      {error && (
        <div className="p-3 rounded-md bg-rouge-tint border border-rouge/30 text-rouge text-sm text-center">
          {error}
        </div>
      )}

      <Button type="submit" size="lg" className="w-full" disabled={pending}>
        {pending ? "送出中…" : done ? "更新回覆" : "送出回覆"}
      </Button>
    </form>
  );
}

function EventRsvpBlock({
  title,
  info,
  name,
  value,
  onChange,
}: {
  title: string;
  info: EventInfo;
  name: string;
  value: Rsvp;
  onChange: (v: Rsvp) => void;
}) {
  return (
    <div className="rounded-lg border border-line bg-paper/40 p-4">
      <div className="mb-3">
        <h3 className="font-serif text-xl mb-1">{title}</h3>
        <div className="text-sm text-ink-soft space-y-0.5">
          {info.date && (
            <div>
              📅 {formatDateTW(info.date)}
              {info.time && ` ・ ${info.time}`}
            </div>
          )}
          {info.venue && (
            <div>📍 {info.venue}{info.address && ` ・ ${info.address}`}</div>
          )}
          {!info.date && !info.venue && (
            <div className="text-ink-mute">時間地點詳情請洽新人</div>
          )}
        </div>
      </div>

      <input type="hidden" name={name} value={value} />
      <div className="grid grid-cols-3 gap-2">
        <RsvpChoice
          active={value === "YES"}
          tone="jade"
          onClick={() => onChange("YES")}
        >
          ✓ 會出席
        </RsvpChoice>
        <RsvpChoice
          active={value === "MAYBE"}
          tone="gold"
          onClick={() => onChange("MAYBE")}
        >
          ? 還不確定
        </RsvpChoice>
        <RsvpChoice
          active={value === "NO"}
          tone="rouge"
          onClick={() => onChange("NO")}
        >
          ✕ 不克出席
        </RsvpChoice>
      </div>
    </div>
  );
}

function RsvpChoice({
  active,
  tone,
  onClick,
  children,
}: {
  active: boolean;
  tone: "jade" | "gold" | "rouge";
  onClick: () => void;
  children: React.ReactNode;
}) {
  const activeCls =
    tone === "jade"
      ? "bg-jade text-white border-jade"
      : tone === "gold"
        ? "bg-gold text-white border-gold"
        : "bg-rouge text-white border-rouge";
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "px-3 py-2.5 rounded-md border text-sm font-medium transition-all",
        active
          ? activeCls
          : "bg-white border-line text-ink-soft hover:border-rouge hover:text-rouge",
      )}
    >
      {children}
    </button>
  );
}
