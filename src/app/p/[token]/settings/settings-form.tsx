"use client";

import { useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/input";
import { updateSettingsAction } from "./actions";

export function SettingsForm({
  token,
  initial,
}: {
  token: string;
  initial: { partnerAName: string; partnerBName: string; region: string };
}) {
  const [pending, start] = useTransition();

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    start(async () => {
      await updateSettingsAction(token, fd);
    });
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4 card-soft p-6">
      <div className="grid sm:grid-cols-2 gap-4">
        <div>
          <Label htmlFor="s-a">新娘 / 其中一位姓名</Label>
          <Input
            id="s-a"
            name="partnerAName"
            defaultValue={initial.partnerAName}
            maxLength={60}
          />
        </div>
        <div>
          <Label htmlFor="s-b">新郎 / 另一位姓名</Label>
          <Input
            id="s-b"
            name="partnerBName"
            defaultValue={initial.partnerBName}
            maxLength={60}
          />
        </div>
      </div>
      <div>
        <Label htmlFor="s-r">主要籌備地區</Label>
        <Input
          id="s-r"
          name="region"
          defaultValue={initial.region}
          placeholder="例：台北市"
          maxLength={20}
        />
      </div>
      <div className="flex justify-end">
        <Button type="submit" disabled={pending}>
          {pending ? "儲存中…" : "儲存變更"}
        </Button>
      </div>
    </form>
  );
}
