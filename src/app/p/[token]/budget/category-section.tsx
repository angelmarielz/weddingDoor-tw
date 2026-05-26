"use client";

import { useState, useTransition } from "react";
import type { BudgetCategory, BudgetItem } from "@prisma/client";
import { Button } from "@/components/ui/button";
import { Input, Label, Select } from "@/components/ui/input";
import { formatTWD, cn } from "@/lib/utils";
import {
  addItemAction,
  deleteCategoryAction,
  deleteItemAction,
  updateItemAction,
} from "./actions";

type CategoryWithItems = BudgetCategory & { items: BudgetItem[] };

const STATUS_LABEL = {
  PLANNED: "預估",
  DEPOSITED: "已付訂",
  PARTIAL: "部分付款",
  PAID: "全額付清",
  REFUNDED: "已退款",
} as const;

const STATUS_BADGE = {
  PLANNED:   "bg-paper-deep text-ink-soft",
  DEPOSITED: "bg-gold/15 text-gold",
  PARTIAL:   "bg-gold/15 text-gold",
  PAID:      "bg-jade/15 text-jade",
  REFUNDED:  "bg-ink/10 text-ink-soft",
} as const;

export function CategorySection({
  token,
  category,
}: {
  token: string;
  category: CategoryWithItems;
}) {
  const [adding, setAdding] = useState(false);
  const [pending, start] = useTransition();

  const planned = category.items.reduce((s, i) => s + i.plannedAmount, 0);
  const actual = category.items.reduce((s, i) => s + i.actualAmount, 0);
  const deposit = category.items.reduce((s, i) => s + i.depositAmount, 0);

  function onRemove() {
    if (
      !confirm(
        `刪除分類「${category.name}」會一併刪除其下 ${category.items.length} 筆項目，確定？`,
      )
    )
      return;
    start(async () => {
      await deleteCategoryAction(token, category.id);
    });
  }

  return (
    <details
      className="card-soft p-0 overflow-hidden"
      open={category.items.length > 0 || adding}
    >
      <summary className="cursor-pointer list-none px-5 py-3 flex items-center justify-between hover:bg-paper-deep/30">
        <div>
          <h3 className="font-semibold">{category.name}</h3>
          <p className="text-xs text-ink-soft">
            {category.items.length} 項 · 預估 {formatTWD(planned)} ·
            訂金 {formatTWD(deposit)} · 實際 {formatTWD(actual)}
          </p>
        </div>
        <button
          type="button"
          onClick={(e) => {
            e.preventDefault();
            onRemove();
          }}
          className="text-xs text-ink-soft hover:text-rouge"
          aria-label={`刪除分類 ${category.name}`}
        >
          刪除分類
        </button>
      </summary>

      <div className="px-5 pb-5 border-t border-line bg-paper">
        {category.items.length > 0 && (
          <div className="overflow-x-auto -mx-5 px-5 mt-3">
            <table className="min-w-full text-sm">
              <thead className="text-xs text-ink-soft text-left">
                <tr>
                  <th className="px-2 py-2 font-medium">項目</th>
                  <th className="px-2 py-2 font-medium">廠商</th>
                  <th className="px-2 py-2 font-medium text-right">預估</th>
                  <th className="px-2 py-2 font-medium text-right">訂金</th>
                  <th className="px-2 py-2 font-medium text-right">實際</th>
                  <th className="px-2 py-2 font-medium">付款日</th>
                  <th className="px-2 py-2 font-medium">狀態</th>
                  <th className="px-2 py-2 w-10"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {category.items.map((it) => (
                  <ItemRow key={it.id} token={token} item={it} />
                ))}
              </tbody>
            </table>
          </div>
        )}

        {adding ? (
          <AddItemForm
            token={token}
            categoryId={category.id}
            onDone={() => setAdding(false)}
          />
        ) : (
          <button
            type="button"
            onClick={() => setAdding(true)}
            disabled={pending}
            className="mt-3 text-sm text-rouge hover:text-rouge-deep"
          >
            + 新增項目
          </button>
        )}
      </div>
    </details>
  );
}

function ItemRow({ token, item }: { token: string; item: BudgetItem }) {
  const [pending, start] = useTransition();
  const update = (field: string, value: string) =>
    start(async () => {
      const fd = new FormData();
      fd.set(field, value);
      await updateItemAction(token, item.id, fd);
    });

  function onRemove() {
    if (!confirm(`刪除「${item.description}」？`)) return;
    start(async () => {
      await deleteItemAction(token, item.id);
    });
  }

  return (
    <tr className={cn(pending && "opacity-60")}>
      <td className="px-2 py-2">{item.description}</td>
      <td className="px-2 py-2 text-ink-soft">{item.vendor ?? "—"}</td>
      <td className="px-2 py-2 text-right tabular-nums">
        {formatTWD(item.plannedAmount)}
      </td>
      <td className="px-2 py-2 text-right tabular-nums">
        {formatTWD(item.depositAmount)}
      </td>
      <td className="px-2 py-2 text-right tabular-nums font-medium">
        {formatTWD(item.actualAmount)}
      </td>
      <td className="px-2 py-2 text-xs text-ink-soft">
        {item.paymentDate
          ? new Date(item.paymentDate).toLocaleDateString("zh-TW")
          : item.dueDate
            ? `預定 ${new Date(item.dueDate).toLocaleDateString("zh-TW")}`
            : "—"}
      </td>
      <td className="px-2 py-2">
        <select
          value={item.status}
          onChange={(e) => update("status", e.target.value)}
          className={cn(
            "text-xs px-1.5 py-0.5 rounded border-0 focus:outline-none focus:ring-1 focus:ring-rouge/40",
            STATUS_BADGE[item.status],
          )}
        >
          {(Object.keys(STATUS_LABEL) as Array<keyof typeof STATUS_LABEL>).map(
            (k) => (
              <option key={k} value={k}>
                {STATUS_LABEL[k]}
              </option>
            ),
          )}
        </select>
      </td>
      <td className="px-2 py-2 text-right">
        <button
          type="button"
          onClick={onRemove}
          className="text-xs text-ink-soft hover:text-rouge"
          aria-label="刪除"
        >
          ✕
        </button>
      </td>
    </tr>
  );
}

function AddItemForm({
  token,
  categoryId,
  onDone,
}: {
  token: string;
  categoryId: string;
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
          await addItemAction(token, categoryId, fd);
          form.reset();
          onDone();
        });
      }}
      className="mt-4 grid grid-cols-2 sm:grid-cols-4 gap-3"
    >
      <div className="col-span-2">
        <Label htmlFor={`d-${categoryId}`}>項目名稱</Label>
        <Input id={`d-${categoryId}`} name="description" required />
      </div>
      <div className="col-span-2">
        <Label htmlFor={`v-${categoryId}`}>廠商</Label>
        <Input id={`v-${categoryId}`} name="vendor" />
      </div>
      <div>
        <Label htmlFor={`p-${categoryId}`}>預估</Label>
        <Input id={`p-${categoryId}`} name="plannedAmount" type="number" min={0} step={100} />
      </div>
      <div>
        <Label htmlFor={`dep-${categoryId}`}>訂金</Label>
        <Input id={`dep-${categoryId}`} name="depositAmount" type="number" min={0} step={100} />
      </div>
      <div>
        <Label htmlFor={`a-${categoryId}`}>實際</Label>
        <Input id={`a-${categoryId}`} name="actualAmount" type="number" min={0} step={100} />
      </div>
      <div>
        <Label htmlFor={`s-${categoryId}`}>狀態</Label>
        <Select id={`s-${categoryId}`} name="status" defaultValue="PLANNED">
          {(Object.keys(STATUS_LABEL) as Array<keyof typeof STATUS_LABEL>).map(
            (k) => (
              <option key={k} value={k}>
                {STATUS_LABEL[k]}
              </option>
            ),
          )}
        </Select>
      </div>
      <div>
        <Label htmlFor={`due-${categoryId}`}>截止日</Label>
        <Input id={`due-${categoryId}`} name="dueDate" type="date" />
      </div>
      <div>
        <Label htmlFor={`pay-${categoryId}`}>付款日</Label>
        <Input id={`pay-${categoryId}`} name="paymentDate" type="date" />
      </div>
      <div className="col-span-2 sm:col-span-4 flex justify-end gap-2">
        <Button type="button" variant="ghost" size="sm" onClick={onDone}>
          取消
        </Button>
        <Button type="submit" size="sm" disabled={pending}>
          {pending ? "新增中…" : "新增項目"}
        </Button>
      </div>
    </form>
  );
}
