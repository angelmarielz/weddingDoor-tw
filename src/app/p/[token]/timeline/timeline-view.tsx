"use client";

import { useState, useTransition } from "react";
import type { TimelineEvent } from "@prisma/client";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import {
  addTimelineAction,
  deleteTimelineAction,
  updateTimelineAction,
} from "./actions";

export function TimelineView({
  token,
  events,
}: {
  token: string;
  events: TimelineEvent[];
}) {
  const [adding, setAdding] = useState(false);

  return (
    <div className="space-y-3">
      {events.map((ev, i) => (
        <Row
          key={ev.id}
          token={token}
          event={ev}
          isLast={i === events.length - 1}
        />
      ))}

      {adding ? (
        <AddForm token={token} onDone={() => setAdding(false)} />
      ) : (
        <button
          type="button"
          onClick={() => setAdding(true)}
          className="w-full card-soft p-4 text-sm text-rouge hover:bg-paper-deep/30 transition-colors"
        >
          + 新增時程段落
        </button>
      )}

      <div className="pt-6 flex justify-end">
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => window.print()}
        >
          列印當日流程
        </Button>
      </div>
    </div>
  );
}

function Row({
  token,
  event,
  isLast,
}: {
  token: string;
  event: TimelineEvent;
  isLast: boolean;
}) {
  const [editing, setEditing] = useState(false);
  const [pending, start] = useTransition();

  function remove() {
    if (!confirm(`刪除「${event.title}」？`)) return;
    start(async () => {
      await deleteTimelineAction(token, event.id);
    });
  }

  if (editing) {
    return (
      <EditForm
        token={token}
        event={event}
        onDone={() => setEditing(false)}
      />
    );
  }

  return (
    <div className={cn("flex gap-4 group", pending && "opacity-60")}>
      <div className="flex flex-col items-center">
        <div className="w-16 sm:w-20 text-right pr-2 pt-3">
          <div className="font-semibold tabular-nums text-rouge">
            {event.time || "—"}
          </div>
          {event.durationMin != null && (
            <div className="text-xs text-ink-soft">{event.durationMin} 分</div>
          )}
        </div>
        <div className="relative flex flex-col items-center flex-1">
          <div className="w-3 h-3 rounded-full bg-rouge mt-4" />
          {!isLast && (
            <div className="w-px flex-1 bg-line min-h-[2rem] my-1" />
          )}
        </div>
      </div>

      <div className="flex-1 card-soft p-4">
        <div className="flex items-start justify-between gap-2">
          <h3 className="font-semibold">{event.title}</h3>
          <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
            <button
              type="button"
              onClick={() => setEditing(true)}
              className="text-xs text-ink-soft hover:text-rouge"
            >
              編輯
            </button>
            <button
              type="button"
              onClick={remove}
              className="text-xs text-ink-soft hover:text-rouge"
            >
              刪除
            </button>
          </div>
        </div>
        {event.description && (
          <p className="text-sm text-ink-soft mt-1">{event.description}</p>
        )}
        {event.location && (
          <p className="text-xs text-ink-soft mt-1">📍 {event.location}</p>
        )}
      </div>
    </div>
  );
}

function AddForm({
  token,
  onDone,
}: {
  token: string;
  onDone: () => void;
}) {
  const [pending, start] = useTransition();
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        const form = e.currentTarget;
        const fd = new FormData(form);
        start(async () => {
          await addTimelineAction(token, "DAY_OF", fd);
          form.reset();
          onDone();
        });
      }}
      className="card-soft p-4 space-y-3"
    >
      <div className="grid grid-cols-3 gap-3">
        <div>
          <Label htmlFor="t-time">時間</Label>
          <Input id="t-time" name="time" placeholder="13:20" />
        </div>
        <div>
          <Label htmlFor="t-dur">時長 (分)</Label>
          <Input id="t-dur" name="durationMin" type="number" min={0} />
        </div>
        <div className="col-span-3 sm:col-span-1">
          <Label htmlFor="t-loc">地點</Label>
          <Input id="t-loc" name="location" placeholder="會館宴會廳" />
        </div>
      </div>
      <div>
        <Label htmlFor="t-title">段落名稱 *</Label>
        <Input id="t-title" name="title" required />
      </div>
      <div>
        <Label htmlFor="t-desc">備註</Label>
        <Input id="t-desc" name="description" placeholder="負責人、注意事項…" />
      </div>
      <div className="flex justify-end gap-2">
        <Button type="button" variant="ghost" size="sm" onClick={onDone}>
          取消
        </Button>
        <Button type="submit" size="sm" disabled={pending}>
          {pending ? "新增中…" : "新增段落"}
        </Button>
      </div>
    </form>
  );
}

function EditForm({
  token,
  event,
  onDone,
}: {
  token: string;
  event: TimelineEvent;
  onDone: () => void;
}) {
  const [pending, start] = useTransition();
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        const fd = new FormData(e.currentTarget);
        start(async () => {
          await updateTimelineAction(token, event.id, fd);
          onDone();
        });
      }}
      className="card-soft p-4 space-y-3 border-rouge/40"
    >
      <div className="grid grid-cols-3 gap-3">
        <div>
          <Label htmlFor={`e-time-${event.id}`}>時間</Label>
          <Input
            id={`e-time-${event.id}`}
            name="time"
            defaultValue={event.time ?? ""}
          />
        </div>
        <div>
          <Label htmlFor={`e-dur-${event.id}`}>時長</Label>
          <Input
            id={`e-dur-${event.id}`}
            name="durationMin"
            type="number"
            min={0}
            defaultValue={event.durationMin ?? ""}
          />
        </div>
        <div className="col-span-3 sm:col-span-1">
          <Label htmlFor={`e-loc-${event.id}`}>地點</Label>
          <Input
            id={`e-loc-${event.id}`}
            name="location"
            defaultValue={event.location ?? ""}
          />
        </div>
      </div>
      <div>
        <Label htmlFor={`e-title-${event.id}`}>段落名稱</Label>
        <Input
          id={`e-title-${event.id}`}
          name="title"
          required
          defaultValue={event.title}
        />
      </div>
      <div>
        <Label htmlFor={`e-desc-${event.id}`}>備註</Label>
        <Input
          id={`e-desc-${event.id}`}
          name="description"
          defaultValue={event.description ?? ""}
        />
      </div>
      <div className="flex justify-end gap-2">
        <Button type="button" variant="ghost" size="sm" onClick={onDone}>
          取消
        </Button>
        <Button type="submit" size="sm" disabled={pending}>
          {pending ? "儲存中…" : "儲存"}
        </Button>
      </div>
    </form>
  );
}
