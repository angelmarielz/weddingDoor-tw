"use client";

import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/input";
import { addChecklistAction } from "./actions";

export function AddChecklistForm({ token }: { token: string }) {
  const [pending, start] = useTransition();
  const [open, setOpen] = useState(false);

  return (
    <div className="card-soft p-5">
      <button
        type="button"
        className="w-full flex items-center justify-between text-left"
        onClick={() => setOpen((v) => !v)}
      >
        <h3 className="font-semibold">新增任務</h3>
        <span className="text-rouge text-sm">{open ? "收合 −" : "展開 +"}</span>
      </button>
      {open && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            const form = e.currentTarget;
            const fd = new FormData(form);
            start(async () => {
              await addChecklistAction(token, fd);
              form.reset();
            });
          }}
          className="mt-4 grid sm:grid-cols-2 gap-3"
        >
          <div className="sm:col-span-2">
            <Label htmlFor="cl-title">任務名稱 *</Label>
            <Input id="cl-title" name="title" required maxLength={120} />
          </div>
          <div>
            <Label htmlFor="cl-cat">分類</Label>
            <Input id="cl-cat" name="category" placeholder="例：場地、婚紗、禮俗" />
          </div>
          <div>
            <Label htmlFor="cl-due">截止日</Label>
            <Input id="cl-due" name="dueDate" type="date" />
          </div>
          <div className="sm:col-span-2">
            <Label htmlFor="cl-desc">備註</Label>
            <Input id="cl-desc" name="description" />
          </div>
          <div className="sm:col-span-2 flex justify-end">
            <Button type="submit" size="sm" disabled={pending}>
              {pending ? "新增中…" : "新增任務"}
            </Button>
          </div>
        </form>
      )}
    </div>
  );
}
