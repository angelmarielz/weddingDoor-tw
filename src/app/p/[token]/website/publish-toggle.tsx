"use client";

import { useState, useTransition } from "react";
import { cn } from "@/lib/utils";
import { togglePagePublishAction } from "./actions";
import type { PageKey } from "@/lib/website";

export function PublishToggle({
  token,
  pageKey,
  isPublic: initialPublic,
}: {
  token: string;
  pageKey: PageKey;
  isPublic: boolean;
}) {
  const [pending, start] = useTransition();
  const [isPublic, setIsPublic] = useState(initialPublic);

  function toggle() {
    const next = !isPublic;
    setIsPublic(next); // optimistic
    start(async () => {
      try {
        await togglePagePublishAction(token, pageKey, next);
      } catch {
        setIsPublic(!next); // rollback
      }
    });
  }

  return (
    <button
      type="button"
      onClick={toggle}
      disabled={pending}
      className={cn(
        "inline-flex items-center gap-2 px-3 py-1.5 rounded-md border text-xs font-medium transition-colors",
        isPublic
          ? "border-jade/40 bg-jade-soft text-jade hover:bg-jade/15"
          : "border-line bg-paper-deep text-ink-soft hover:border-ink-soft",
      )}
      aria-label={isPublic ? "目前已發佈，點擊取消發佈" : "目前未發佈，點擊發佈"}
    >
      <span
        className={cn(
          "inline-block w-1.5 h-1.5 rounded-full",
          isPublic ? "bg-jade" : "bg-ink-mute",
        )}
      />
      {isPublic ? "已發佈" : "未發佈"}
    </button>
  );
}
