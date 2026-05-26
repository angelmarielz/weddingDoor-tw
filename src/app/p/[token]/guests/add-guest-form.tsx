"use client";

import { useTransition, useState } from "react";
import type { Family } from "@prisma/client";
import { Button } from "@/components/ui/button";
import { Input, Label, Select } from "@/components/ui/input";
import { addGuestAction } from "./actions";
import { DIETARY_LABEL, RSVP_LABEL, SIDE_LABEL } from "./labels";

export function AddGuestForm({
  token,
  families,
}: {
  token: string;
  families: Family[];
}) {
  const [pending, start] = useTransition();
  const [open, setOpen] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const fd = new FormData(form);
    start(async () => {
      await addGuestAction(token, fd);
      form.reset();
    });
  }

  return (
    <div className="card-soft p-5">
      <button
        type="button"
        className="w-full flex items-center justify-between text-left"
        onClick={() => setOpen((v) => !v)}
      >
        <h3 className="font-semibold">新增賓客</h3>
        <span className="text-rouge text-sm">{open ? "收合 −" : "展開 +"}</span>
      </button>
      <p className="text-xs text-ink-soft mt-1">
        姓名必填；其他欄位可以之後再補。
      </p>

      {open && (
        <form onSubmit={onSubmit} className="mt-4 grid grid-cols-2 gap-3">
          <div className="col-span-2 sm:col-span-1">
            <Label htmlFor="g-name">姓名 *</Label>
            <Input id="g-name" name="name" required maxLength={60} />
          </div>
          <div className="col-span-2 sm:col-span-1">
            <Label htmlFor="g-nameEn">英文名（選填）</Label>
            <Input id="g-nameEn" name="nameEn" maxLength={60} />
          </div>

          <div className="col-span-2 sm:col-span-1">
            <Label htmlFor="g-side">立場</Label>
            <Select id="g-side" name="side" defaultValue="NEUTRAL">
              {(["BRIDE", "GROOM", "NEUTRAL"] as const).map((v) => (
                <option key={v} value={v}>
                  {SIDE_LABEL[v]}
                </option>
              ))}
            </Select>
          </div>
          <div className="col-span-2 sm:col-span-1">
            <Label htmlFor="g-family">家族</Label>
            <Select id="g-family" name="familyId" defaultValue="">
              <option value="">— 無 —</option>
              {families.map((f) => (
                <option key={f.id} value={f.id}>
                  [{SIDE_LABEL[f.side]}] {f.name}
                </option>
              ))}
            </Select>
          </div>

          <div className="col-span-2">
            <Label htmlFor="g-relation">關係 / 稱謂</Label>
            <Input
              id="g-relation"
              name="relation"
              placeholder="例：媽媽的同事、表妹、大學同學"
            />
          </div>

          <div className="col-span-2 sm:col-span-1">
            <Label htmlFor="g-phone">電話</Label>
            <Input id="g-phone" name="phone" placeholder="09xx-xxx-xxx" />
          </div>
          <div className="col-span-2 sm:col-span-1">
            <Label htmlFor="g-email">Email</Label>
            <Input id="g-email" name="email" type="email" />
          </div>

          <div className="col-span-2 sm:col-span-1">
            <Label htmlFor="g-rsvpEng">訂婚出席</Label>
            <Select id="g-rsvpEng" name="rsvpEngagement" defaultValue="PENDING">
              {(["PENDING", "YES", "NO", "MAYBE", "NOT_INVITED"] as const).map(
                (v) => (
                  <option key={v} value={v}>
                    {RSVP_LABEL[v]}
                  </option>
                ),
              )}
            </Select>
          </div>
          <div className="col-span-2 sm:col-span-1">
            <Label htmlFor="g-rsvpWed">結婚出席</Label>
            <Select id="g-rsvpWed" name="rsvpWedding" defaultValue="PENDING">
              {(["PENDING", "YES", "NO", "MAYBE", "NOT_INVITED"] as const).map(
                (v) => (
                  <option key={v} value={v}>
                    {RSVP_LABEL[v]}
                  </option>
                ),
              )}
            </Select>
          </div>

          <div className="col-span-2 sm:col-span-1">
            <Label htmlFor="g-diet">飲食</Label>
            <Select id="g-diet" name="dietary" defaultValue="STANDARD">
              {(Object.keys(DIETARY_LABEL) as Array<keyof typeof DIETARY_LABEL>).map(
                (v) => (
                  <option key={v} value={v}>
                    {DIETARY_LABEL[v]}
                  </option>
                ),
              )}
            </Select>
          </div>
          <div className="col-span-2 sm:col-span-1">
            <Label htmlFor="g-table">預設桌次（選填）</Label>
            <Input id="g-table" name="preferredTable" placeholder="例：第 5 桌" />
          </div>

          <div className="col-span-2 sm:col-span-1 flex items-center gap-2 pt-6">
            <input type="checkbox" id="g-plusOne" name="plusOne" className="w-4 h-4" />
            <Label htmlFor="g-plusOne" className="mb-0">攜伴</Label>
          </div>
          <div className="col-span-2 sm:col-span-1 flex items-center gap-2 pt-6">
            <input type="checkbox" id="g-children" name="withChildren" className="w-4 h-4" />
            <Label htmlFor="g-children" className="mb-0">攜帶兒童</Label>
            <Input
              type="number"
              name="childCount"
              defaultValue="0"
              min={0}
              max={10}
              className="!w-20 ml-2"
            />
          </div>

          <div className="col-span-2 sm:col-span-1">
            <Label htmlFor="g-gift">預估禮金 (TWD)</Label>
            <Input
              id="g-gift"
              name="giftExpected"
              type="number"
              min={0}
              step={100}
            />
          </div>
          <div className="col-span-2 sm:col-span-1">
            <Label htmlFor="g-allergies">過敏 / 備註</Label>
            <Input id="g-allergies" name="allergies" />
          </div>

          <div className="col-span-2 flex justify-end">
            <Button type="submit" size="sm" disabled={pending}>
              {pending ? "新增中…" : "新增賓客"}
            </Button>
          </div>
        </form>
      )}
    </div>
  );
}
