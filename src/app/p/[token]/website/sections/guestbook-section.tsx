"use client";

import { useCallback, useMemo, useState, useTransition } from "react";
import type { GuestbookEntry } from "@prisma/client";
import { Textarea, Label } from "@/components/ui/input";
import { cn, formatDateTW } from "@/lib/utils";
import { SectionHeader } from "./home-section";
import { updatePageContentAction } from "../actions";
import {
  deleteGuestbookEntryAction,
  toggleGuestbookApprovalAction,
} from "../guestbook-actions";
import { useAutoSave } from "@/lib/use-autosave";
import { useRegisterAutoSave } from "../autosave-context";
import { SectionStatusPill } from "../save-status-bar";
import type { GuestbookContent } from "@/lib/website";

type Page = { id: string; title: string; content: unknown; isPublic: boolean };
type GuestbookForm = { intro: string };

export function GuestbookSection({
  token,
  page,
  entries,
  previewUrl,
}: {
  token: string;
  page?: Page;
  entries: GuestbookEntry[];
  previewUrl: string;
}) {
  const initialContent: GuestbookContent =
    (page?.content && typeof page.content === "object"
      ? (page.content as GuestbookContent)
      : null) ?? {};

  const initial = useMemo<GuestbookForm>(
    () => ({ intro: initialContent.intro ?? "" }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );

  const [form, setForm] = useState<GuestbookForm>(initial);

  const save = useCallback(
    async (data: GuestbookForm) => {
      await updatePageContentAction(
        token,
        "guestbook",
        {
          title: page?.title ?? "留言板",
          content: { intro: data.intro } as unknown as Parameters<
            typeof updatePageContentAction
          >[2]["content"],
        },
        { skipRevalidate: true },
      );
    },
    [token, page?.title],
  );

  const auto = useAutoSave({ data: form, initial, save });
  useRegisterAutoSave("guestbook", "留言板", auto);

  const approvedCount = entries.filter((e) => e.isApproved).length;
  const hiddenCount = entries.length - approvedCount;

  return (
    <div className="space-y-5">
      <SectionHeader
        title="留言板"
        description="賓客可以在公開網站留下祝福。所有留言預設立即顯示，你可以隨時隱藏或刪除不適當的內容。"
        token={token}
        pageKey="guestbook"
        isPublic={page?.isPublic ?? true}
        previewUrl={`${previewUrl}#guestbook`}
        statusPill={
          <SectionStatusPill status={auto.status} isDirty={auto.isDirty} />
        }
      />

      <div className="card-soft p-6 space-y-5">
        <div>
          <Label htmlFor="gb-intro">留言區開場語（選填）</Label>
          <Textarea
            id="gb-intro"
            value={form.intro}
            onChange={(e) => setForm({ intro: e.target.value })}
            rows={2}
            placeholder="例：謝謝你來看我們的婚禮網站，留下幾句話讓我們更有信心走向人生新階段。"
            maxLength={300}
          />
        </div>
      </div>

      <div>
        <h3 className="font-semibold mb-3">
          所有留言 ({entries.length}
          {hiddenCount > 0 && (
            <span className="text-ink-soft font-normal text-sm">
              ，已隱藏 {hiddenCount}
            </span>
          )}
          )
        </h3>

        {entries.length === 0 ? (
          <div className="card-soft p-10 text-center text-ink-soft">
            還沒有任何留言。等到網站發佈後，賓客造訪 #guestbook 段落就能留下祝福。
          </div>
        ) : (
          <ul className="space-y-3">
            {entries.map((e) => (
              <EntryRow key={e.id} token={token} entry={e} />
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

function EntryRow({
  token,
  entry,
}: {
  token: string;
  entry: GuestbookEntry;
}) {
  const [pending, start] = useTransition();

  function toggleApproval() {
    start(async () => {
      await toggleGuestbookApprovalAction(token, entry.id, !entry.isApproved);
    });
  }

  function remove() {
    if (!confirm(`刪除 ${entry.name} 的留言？`)) return;
    start(async () => {
      await deleteGuestbookEntryAction(token, entry.id);
    });
  }

  return (
    <li
      className={cn(
        "card-soft p-4",
        !entry.isApproved && "opacity-60 border-dashed",
        pending && "opacity-50",
      )}
    >
      <div className="flex items-start justify-between gap-3 mb-2">
        <div>
          <div className="font-semibold">{entry.name}</div>
          <div className="text-xs text-ink-soft">
            {formatDateTW(entry.createdAt)}
            {!entry.isApproved && (
              <span className="ml-2 pill pill-muted text-[10px]">已隱藏</span>
            )}
          </div>
        </div>
        <div className="flex items-center gap-3 text-xs">
          <button
            type="button"
            onClick={toggleApproval}
            className="text-ink-soft hover:text-rouge"
          >
            {entry.isApproved ? "隱藏" : "顯示"}
          </button>
          <button
            type="button"
            onClick={remove}
            className="text-ink-soft hover:text-rouge"
          >
            刪除
          </button>
        </div>
      </div>
      <p className="text-ink leading-relaxed whitespace-pre-line text-sm">
        {entry.message}
      </p>
    </li>
  );
}
