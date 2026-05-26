"use client";

import { useTransition, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/input";
import { addCategoryAction } from "./actions";

export function AddCategoryForm({ token }: { token: string }) {
  const [pending, start] = useTransition();
  const [open, setOpen] = useState(false);

  return (
    <div className="card-soft p-5">
      <button
        type="button"
        className="w-full flex items-center justify-between text-left"
        onClick={() => setOpen((v) => !v)}
      >
        <h3 className="font-semibold">新增預算分類</h3>
        <span className="text-rouge text-sm">{open ? "收合 −" : "展開 +"}</span>
      </button>
      {open && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            const form = e.currentTarget;
            const fd = new FormData(form);
            start(async () => {
              await addCategoryAction(token, fd);
              form.reset();
            });
          }}
          className="mt-4 flex gap-2 items-end"
        >
          <div className="flex-1">
            <Label htmlFor="c-name">分類名稱</Label>
            <Input
              id="c-name"
              name="name"
              placeholder="例：婚禮顧問"
              required
              maxLength={40}
            />
          </div>
          <Button type="submit" size="sm" disabled={pending}>
            {pending ? "新增中…" : "新增"}
          </Button>
        </form>
      )}
    </div>
  );
}
