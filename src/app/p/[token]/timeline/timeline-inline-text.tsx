"use client";

import { useState } from "react";

import { cn } from "@/lib/utils";

export function InlineText({
  value,
  placeholder,
  className,
  inputClassName,
  onSave,
  multiline = false,
  prefix,
  suffix,
  required = false,
  numeric = false,
}: {
  value: string;
  placeholder: string;
  className?: string;
  inputClassName?: string;
  onSave: (next: string | null) => void;
  multiline?: boolean;
  prefix?: string;
  suffix?: string;
  required?: boolean;
  numeric?: boolean;
}) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(value);

  function commit() {
    setEditing(false);
    const trimmed = draft.trim();
    if (required && !trimmed) {
      setDraft(value);
      return;
    }
    if (trimmed === value) return;
    onSave(trimmed || null);
  }
  function cancel() {
    setEditing(false);
    setDraft(value);
  }

  if (editing) {
    const props = {
      autoFocus: true,
      value: draft,
      onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
        setDraft(e.target.value),
      onBlur: commit,
      onKeyDown: (
        e: React.KeyboardEvent<HTMLInputElement | HTMLTextAreaElement>,
      ) => {
        if (e.key === "Enter" && !multiline) {
          e.preventDefault();
          commit();
        }
        if (e.key === "Escape") {
          e.preventDefault();
          cancel();
        }
      },
      className: cn(
        "bg-paper-deep/40 border border-line rounded px-1.5 py-0.5 outline-none focus:border-rouge",
        inputClassName ?? "w-full",
      ),
      placeholder,
      ...(numeric && { type: "number", min: 0 }),
    };
    return multiline ? (
      <textarea rows={2} {...(props as object)} />
    ) : (
      <input {...(props as object)} />
    );
  }

  const hasValue = value != null && value !== "";
  return (
    <span
      onClick={() => {
        setDraft(value);
        setEditing(true);
      }}
      className={cn(
        "cursor-text rounded hover:bg-paper-deep/30 transition-colors",
        !hasValue && "text-ink-mute italic",
        className,
      )}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === "Enter") {
          setDraft(value);
          setEditing(true);
        }
      }}
    >
      {hasValue ? (
        <>
          {prefix}
          {value}
          {suffix}
        </>
      ) : (
        placeholder
      )}
    </span>
  );
}
