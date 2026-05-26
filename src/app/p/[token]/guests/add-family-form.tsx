"use client";

import { useTransition, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input, Label, Select } from "@/components/ui/input";
import { addFamilyAction } from "./actions";

export function AddFamilyForm({ token }: { token: string }) {
  const [pending, start] = useTransition();
  const [open, setOpen] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    start(async () => {
      await addFamilyAction(token, fd);
      (e.target as HTMLFormElement).reset();
    });
  }

  return (
    <div className="card-soft p-5">
      <button
        type="button"
        className="w-full flex items-center justify-between text-left"
        onClick={() => setOpen((v) => !v)}
      >
        <h3 className="font-semibold">新增家族</h3>
        <span className="text-rouge text-sm">{open ? "收合 −" : "展開 +"}</span>
      </button>
      <p className="text-xs text-ink-soft mt-1">
        把同一家、同公司、同學校的賓客先建一個家族，後面排桌會很省事。
      </p>

      {open && (
        <form onSubmit={onSubmit} className="mt-4 space-y-3">
          <div>
            <Label htmlFor="family-name">家族名稱</Label>
            <Input
              id="family-name"
              name="name"
              placeholder="例：新郎大伯家、新娘同事、A 公司同事"
              required
            />
          </div>
          <div>
            <Label htmlFor="family-side">屬於哪一方</Label>
            <Select id="family-side" name="side" defaultValue="NEUTRAL">
              <option value="BRIDE">女方</option>
              <option value="GROOM">男方</option>
              <option value="NEUTRAL">共同</option>
            </Select>
          </div>
          <Button type="submit" size="sm" disabled={pending}>
            {pending ? "新增中…" : "新增家族"}
          </Button>
        </form>
      )}
    </div>
  );
}
