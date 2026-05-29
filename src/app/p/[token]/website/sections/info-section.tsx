"use client";

import { useCallback, useMemo, useState, useTransition } from "react";
import type { EventType, WeddingEvent } from "@prisma/client";
import { Button } from "@/components/ui/button";
import { Input, Label, Textarea } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { SectionHeader } from "./home-section";
import { updatePageContentAction } from "../actions";
import {
  addWeddingEventAction,
  deleteWeddingEventAction,
  updateWeddingEventAction,
} from "../event-actions";
import { useAutoSave } from "@/lib/use-autosave";
import { useRegisterAutoSave } from "../autosave-context";
import { SectionStatusPill } from "../save-status-bar";
import type { InfoContent } from "@/lib/website";

type Page = { id: string; title: string; content: unknown; isPublic: boolean };
type InfoForm = { intro: string };

const EVENT_LABEL: Record<EventType, string> = {
  PROPOSAL: "提親",
  ENGAGEMENT: "訂婚",
  WEDDING: "結婚 / 喜宴",
  TEA: "茶會",
  REHEARSAL: "彩排 / 試菜",
  RETURN: "歸寧",
  OTHER: "其他活動",
};

export function InfoSection({
  token,
  page,
  events,
  previewUrl,
}: {
  token: string;
  page?: Page;
  events: WeddingEvent[];
  previewUrl: string;
}) {
  const initialContent: InfoContent =
    (page?.content && typeof page.content === "object"
      ? (page.content as InfoContent)
      : null) ?? {};

  const initial = useMemo<InfoForm>(
    () => ({ intro: initialContent.intro ?? "" }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );

  const [form, setForm] = useState<InfoForm>(initial);

  const save = useCallback(
    async (data: InfoForm) => {
      await updatePageContentAction(
        token,
        "info",
        {
          title: page?.title ?? "婚禮資訊",
          content: { intro: data.intro } satisfies InfoContent,
        },
        { skipRevalidate: true },
      );
    },
    [token, page?.title],
  );

  const auto = useAutoSave({ data: form, initial, save });
  useRegisterAutoSave("info", "婚禮資訊", auto);

  return (
    <div className="space-y-5">
      <SectionHeader
        title="婚禮資訊"
        description="編輯每個活動的時間、地點、場地、Dress Code、特殊注意事項。賓客點開公開網站就看到。"
        token={token}
        pageKey="info"
        isPublic={page?.isPublic ?? true}
        previewUrl={`${previewUrl}#info`}
        statusPill={
          <SectionStatusPill status={auto.status} isDirty={auto.isDirty} />
        }
      />

      <div className="card-soft p-6 space-y-4">
        <h3 className="font-semibold">段落開場語（選填）</h3>
        <Textarea
          value={form.intro}
          onChange={(e) => setForm({ intro: e.target.value })}
          rows={2}
          placeholder="例：我們將於 2026 年春天舉行訂婚與結婚兩場活動，誠摯邀請您一同參與。"
          maxLength={300}
        />
      </div>

      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-semibold">活動清單</h3>
          <AddEventButton token={token} />
        </div>

        {events.length === 0 ? (
          <div className="card-soft p-10 text-center text-ink-soft">
            還沒有任何活動。新建專案時會自動加入「訂婚」「結婚」兩場，可以從上方新增其他場次。
          </div>
        ) : (
          events.map((ev) => (
            <EventCard key={ev.id} token={token} event={ev} />
          ))
        )}
      </div>
    </div>
  );
}

function AddEventButton({ token }: { token: string }) {
  const [open, setOpen] = useState(false);
  const [pending, start] = useTransition();

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="text-sm text-rouge hover:text-rouge-deep"
      >
        + 新增活動
      </button>
    );
  }

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        const form = e.currentTarget;
        const fd = new FormData(form);
        start(async () => {
          await addWeddingEventAction(token, fd);
          form.reset();
          setOpen(false);
        });
      }}
      className="flex items-center gap-2"
    >
      <select
        name="type"
        defaultValue="OTHER"
        className="text-sm px-2 py-1 rounded border border-line bg-white"
      >
        {(Object.keys(EVENT_LABEL) as EventType[]).map((k) => (
          <option key={k} value={k}>
            {EVENT_LABEL[k]}
          </option>
        ))}
      </select>
      <input
        type="text"
        name="title"
        placeholder="標題（選填）"
        className="text-sm px-2 py-1 rounded border border-line bg-white w-32"
      />
      <Button type="submit" size="sm" disabled={pending}>
        新增
      </Button>
      <button
        type="button"
        onClick={() => setOpen(false)}
        className="text-xs text-ink-soft hover:text-rouge"
      >
        取消
      </button>
    </form>
  );
}

function EventCard({
  token,
  event,
}: {
  token: string;
  event: WeddingEvent;
}) {
  const [editing, setEditing] = useState(false);
  const [pending, start] = useTransition();

  function remove() {
    if (!confirm(`確定要刪除「${EVENT_LABEL[event.type]}」？`)) return;
    start(async () => {
      await deleteWeddingEventAction(token, event.id);
    });
  }

  const hasContent =
    event.date || event.startTime || event.venueName || event.notes;

  return (
    <div
      className={cn(
        "card-soft p-5",
        pending && "opacity-60",
      )}
    >
      <div className="flex items-start justify-between gap-2 mb-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="pill pill-rouge">{EVENT_LABEL[event.type]}</span>
            {event.title && (
              <span className="font-semibold">{event.title}</span>
            )}
          </div>
          {!hasContent && (
            <p className="text-xs text-ink-soft">尚未填寫詳情</p>
          )}
        </div>
        <div className="flex gap-2 text-xs">
          {!editing && (
            <>
              <button
                type="button"
                onClick={() => setEditing(true)}
                className="text-ink-soft hover:text-rouge"
              >
                編輯
              </button>
              <button
                type="button"
                onClick={remove}
                className="text-ink-soft hover:text-rouge"
              >
                刪除
              </button>
            </>
          )}
        </div>
      </div>

      {editing ? (
        <EditEventForm
          token={token}
          event={event}
          onDone={() => setEditing(false)}
        />
      ) : (
        <EventReadView event={event} />
      )}
    </div>
  );
}

function EventReadView({ event }: { event: WeddingEvent }) {
  return (
    <dl className="grid sm:grid-cols-2 gap-x-6 gap-y-2 text-sm">
      <Field label="日期" value={event.date ? new Date(event.date).toLocaleDateString("zh-TW") : "—"} />
      <Field label="時間" value={event.startTime ? `${event.startTime}${event.endTime ? ` ~ ${event.endTime}` : ""}` : "—"} />
      <Field label="場地" value={event.venueName} />
      <Field label="地址" value={event.venueAddress} />
      <Field label="服裝" value={event.dressCode} />
      <Field label="備註" value={event.notes} full />
    </dl>
  );
}

function Field({
  label,
  value,
  full,
}: {
  label: string;
  value?: string | null;
  full?: boolean;
}) {
  return (
    <div className={full ? "sm:col-span-2" : ""}>
      <dt className="text-xs text-ink-soft">{label}</dt>
      <dd className="text-ink mt-0.5">{value || "—"}</dd>
    </div>
  );
}

function EditEventForm({
  token,
  event,
  onDone,
}: {
  token: string;
  event: WeddingEvent;
  onDone: () => void;
}) {
  const [pending, start] = useTransition();

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        const fd = new FormData(e.currentTarget);
        start(async () => {
          await updateWeddingEventAction(token, event.id, fd);
          onDone();
        });
      }}
      className="grid sm:grid-cols-2 gap-3"
    >
      <div className="sm:col-span-2">
        <Label htmlFor={`title-${event.id}`}>顯示標題</Label>
        <Input
          id={`title-${event.id}`}
          name="title"
          defaultValue={event.title ?? ""}
          placeholder={EVENT_LABEL[event.type]}
        />
      </div>
      <div>
        <Label htmlFor={`date-${event.id}`}>日期</Label>
        <Input
          id={`date-${event.id}`}
          name="date"
          type="date"
          defaultValue={
            event.date
              ? new Date(event.date).toISOString().slice(0, 10)
              : ""
          }
        />
      </div>
      <div>
        <Label htmlFor={`start-${event.id}`}>開始時間</Label>
        <Input
          id={`start-${event.id}`}
          name="startTime"
          placeholder="12:00"
          defaultValue={event.startTime ?? ""}
        />
      </div>
      <div className="sm:col-span-2">
        <Label htmlFor={`venue-${event.id}`}>場地名稱</Label>
        <Input
          id={`venue-${event.id}`}
          name="venueName"
          defaultValue={event.venueName ?? ""}
          placeholder="例：君悅大飯店 凱悅廳"
        />
      </div>
      <div className="sm:col-span-2">
        <Label htmlFor={`addr-${event.id}`}>地址</Label>
        <Input
          id={`addr-${event.id}`}
          name="venueAddress"
          defaultValue={event.venueAddress ?? ""}
          placeholder="台北市信義區松壽路 2 號"
        />
      </div>
      <div className="sm:col-span-2">
        <Label htmlFor={`map-${event.id}`}>地圖連結（Google Maps URL，選填）</Label>
        <Input
          id={`map-${event.id}`}
          name="venueMapUrl"
          type="url"
          defaultValue={event.venueMapUrl ?? ""}
          placeholder="https://maps.app.goo.gl/..."
        />
      </div>
      <div className="sm:col-span-2">
        <Label htmlFor={`dress-${event.id}`}>Dress Code</Label>
        <Input
          id={`dress-${event.id}`}
          name="dressCode"
          defaultValue={event.dressCode ?? ""}
          placeholder="例：正式服裝（女士可著旗袍 / 禮服）"
        />
      </div>
      <div className="sm:col-span-2">
        <Label htmlFor={`notes-${event.id}`}>備註</Label>
        <Textarea
          id={`notes-${event.id}`}
          name="notes"
          defaultValue={event.notes ?? ""}
          rows={3}
          placeholder="特別注意事項：請早 15 分鐘到、現場停車免費、二樓宴會廳…"
        />
      </div>
      <div className="sm:col-span-2 flex justify-end gap-2">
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
