"use client";

import { useMemo, useState, useTransition } from "react";
import type { Dietary, PartnerSide, Seat, SeatingTable, TableShape } from "@prisma/client";
import { Button } from "@/components/ui/button";
import { Input, Label, Select } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import {
  addTableAction,
  assignSeatAction,
  deleteTableAction,
  updateTableAction,
} from "./actions";

type GuestOption = {
  id: string;
  name: string;
  side: PartnerSide;
  familyId: string | null;
  family: { name: string } | null;
  dietary: Dietary;
  plusOne: boolean;
  plusOneName: string | null;
  withChildren: boolean;
  childCount: number;
};

type SeatWithGuest = Seat & {
  guest: { id: string; name: string; side: PartnerSide; dietary: Dietary } | null;
};

type TableWithSeats = SeatingTable & { seats: SeatWithGuest[] };

const SHAPE_LABEL: Record<TableShape, string> = {
  ROUND: "圓桌",
  SQUARE: "方桌",
  RECT: "長桌",
  HEAD: "主桌",
};

const DIET_TAG: Partial<Record<Dietary, string>> = {
  VEGETARIAN: "全素",
  LACTO_OVO_VEG: "蛋奶素",
  PESCATARIAN: "海鮮素",
  HALAL: "清真",
  CHILD_MEAL: "兒童餐",
};

const SIDE_TAG: Record<PartnerSide, string> = {
  BRIDE: "女",
  GROOM: "男",
  NEUTRAL: "共",
};

export function SeatingBoard({
  token,
  chartId,
  tables,
  guests,
}: {
  token: string;
  chartId: string;
  tables: TableWithSeats[];
  guests: GuestOption[];
}) {
  const [filter, setFilter] = useState("");

  // Which guests are assigned somewhere
  const assignedIds = useMemo(() => {
    const s = new Set<string>();
    for (const t of tables)
      for (const seat of t.seats) if (seat.guestId) s.add(seat.guestId);
    return s;
  }, [tables]);

  const unassigned = useMemo(
    () =>
      guests
        .filter((g) => !assignedIds.has(g.id))
        .filter((g) =>
          filter.trim() === ""
            ? true
            : g.name.includes(filter) ||
              (g.family?.name ?? "").includes(filter),
        ),
    [guests, assignedIds, filter],
  );

  return (
    <div className="grid lg:grid-cols-[1fr,18rem] gap-6">
      <div className="space-y-5">
        <AddTableForm token={token} chartId={chartId} />

        {tables.length === 0 ? (
          <div className="card-soft p-12 text-center text-ink-soft">
            還沒有任何桌子。先用上方表單新增主桌與第一桌。
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 gap-4">
            {tables.map((tb) => (
              <TableCard
                key={tb.id}
                token={token}
                chartId={chartId}
                table={tb}
                guests={guests}
                assignedIds={assignedIds}
              />
            ))}
          </div>
        )}
      </div>

      <aside className="space-y-3 lg:sticky lg:top-32 lg:self-start">
        <div className="card-soft p-4">
          <h3 className="font-semibold mb-2">未排座的賓客</h3>
          <Input
            placeholder="搜尋姓名或家族…"
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            className="mb-3"
          />
          <div className="text-xs text-ink-soft mb-3">
            {unassigned.length} 位等待安排
          </div>
          <div className="max-h-[28rem] overflow-y-auto -mx-1 px-1 space-y-1.5">
            {unassigned.map((g) => (
              <div
                key={g.id}
                className="px-2.5 py-2 rounded-md bg-paper-deep/40 border border-line-soft text-sm flex items-center justify-between gap-2"
              >
                <div className="min-w-0">
                  <div className="font-medium truncate">{g.name}</div>
                  <div className="text-xs text-ink-soft truncate">
                    {SIDE_TAG[g.side]}・{g.family?.name ?? "無家族"}
                    {DIET_TAG[g.dietary] && ` ・ ${DIET_TAG[g.dietary]}`}
                    {g.plusOne && " ・ 加伴"}
                    {g.withChildren && g.childCount > 0 && ` ・ +童${g.childCount}`}
                  </div>
                </div>
              </div>
            ))}
            {unassigned.length === 0 && (
              <div className="text-center text-ink-soft text-xs py-6">
                {filter ? "找不到符合的賓客" : "所有出席賓客都已排座"}
              </div>
            )}
          </div>
        </div>
      </aside>
    </div>
  );
}

function AddTableForm({
  token,
  chartId,
}: {
  token: string;
  chartId: string;
}) {
  const [pending, start] = useTransition();
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        const form = e.currentTarget;
        const fd = new FormData(form);
        start(async () => {
          await addTableAction(token, chartId, fd);
          form.reset();
        });
      }}
      className="card-soft p-4 grid grid-cols-2 sm:grid-cols-4 gap-3 items-end"
    >
      <div className="col-span-2 sm:col-span-1">
        <Label htmlFor="t-label">桌號 / 名稱</Label>
        <Input
          id="t-label"
          name="label"
          placeholder="主桌 / 第 1 桌"
          required
        />
      </div>
      <div>
        <Label htmlFor="t-shape">桌型</Label>
        <Select id="t-shape" name="shape" defaultValue="ROUND">
          <option value="HEAD">主桌</option>
          <option value="ROUND">圓桌</option>
          <option value="SQUARE">方桌</option>
          <option value="RECT">長桌</option>
        </Select>
      </div>
      <div>
        <Label htmlFor="t-cap">座位數</Label>
        <Input
          id="t-cap"
          name="capacity"
          type="number"
          min={1}
          max={30}
          defaultValue={10}
        />
      </div>
      <Button type="submit" size="sm" disabled={pending}>
        {pending ? "新增中…" : "新增桌"}
      </Button>
    </form>
  );
}

function TableCard({
  token,
  chartId,
  table,
  guests,
  assignedIds,
}: {
  token: string;
  chartId: string;
  table: TableWithSeats;
  guests: GuestOption[];
  assignedIds: Set<string>;
}) {
  const [pending, start] = useTransition();
  const [editing, setEditing] = useState(false);
  const filled = table.seats.filter((s) => s.guestId).length;
  const isFull = filled >= table.capacity;

  // Dietary conflict warning: mixing 葷食 and 全素 at same table
  const dietsAtTable = new Set(
    table.seats.flatMap((s) => (s.guest ? [s.guest.dietary] : [])),
  );
  const dietConflict =
    dietsAtTable.has("STANDARD") &&
    (dietsAtTable.has("VEGETARIAN") || dietsAtTable.has("LACTO_OVO_VEG"));

  function remove() {
    if (
      !confirm(
        `刪除「${table.label}」？已安排 ${filled} 位賓客將會回到未排座區。`,
      )
    )
      return;
    start(async () => {
      await deleteTableAction(token, chartId, table.id);
    });
  }

  const isHead = table.shape === "HEAD";

  return (
    <div
      className={cn(
        "card-soft p-5 space-y-3",
        pending && "opacity-60",
        isHead && "border-rouge-soft bg-rouge-tint/40",
      )}
    >
      <div className="flex items-start justify-between gap-2">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <h3 className="font-semibold text-lg">{table.label}</h3>
            <span className="pill pill-muted">
              {SHAPE_LABEL[table.shape]}
            </span>
            {isHead && <span className="pill pill-rouge">主桌</span>}
          </div>
          <div className="text-xs text-ink-soft">
            {filled} / {table.capacity} 座
            {isFull && " ・ 已滿"}
            {dietConflict && (
              <span className="text-gold ml-2">⚠ 葷素同桌</span>
            )}
          </div>
        </div>
        <div className="flex gap-2 text-xs">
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
        </div>
      </div>

      {editing && (
        <EditTableForm
          token={token}
          table={table}
          onDone={() => setEditing(false)}
        />
      )}

      <ul className="space-y-1.5 text-sm">
        {table.seats.map((seat) => (
          <SeatRow
            key={seat.id}
            token={token}
            seat={seat}
            guests={guests}
            assignedIds={assignedIds}
          />
        ))}
      </ul>
    </div>
  );
}

function SeatRow({
  token,
  seat,
  guests,
  assignedIds,
}: {
  token: string;
  seat: SeatWithGuest;
  guests: GuestOption[];
  assignedIds: Set<string>;
}) {
  const [pending, start] = useTransition();

  function onChange(guestId: string) {
    start(async () => {
      await assignSeatAction(token, seat.id, guestId === "" ? null : guestId);
    });
  }

  return (
    <li
      className={cn(
        "flex items-center gap-2",
        pending && "opacity-60",
      )}
    >
      <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-paper-deep text-xs text-ink-soft tabular-nums">
        {seat.position}
      </span>
      <select
        value={seat.guestId ?? ""}
        onChange={(e) => onChange(e.target.value)}
        className={cn(
          "flex-1 text-sm px-2 py-1 rounded border border-line bg-white",
          "focus:outline-none focus:ring-1 focus:ring-rouge/30 focus:border-rouge",
          seat.guest && "bg-paper-deep/40",
        )}
      >
        <option value="">— 空位 —</option>
        {seat.guest && (
          <option value={seat.guest.id}>
            {seat.guest.name} (目前)
          </option>
        )}
        {guests
          .filter((g) => !assignedIds.has(g.id) || g.id === seat.guestId)
          .map((g) => (
            <option key={g.id} value={g.id}>
              {g.name}
              {DIET_TAG[g.dietary] ? ` (${DIET_TAG[g.dietary]})` : ""}
            </option>
          ))}
      </select>
    </li>
  );
}

function EditTableForm({
  token,
  table,
  onDone,
}: {
  token: string;
  table: TableWithSeats;
  onDone: () => void;
}) {
  const [pending, start] = useTransition();
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        const fd = new FormData(e.currentTarget);
        start(async () => {
          await updateTableAction(token, table.id, fd);
          onDone();
        });
      }}
      className="p-3 rounded-md bg-paper-deep/40 border border-line-soft grid grid-cols-3 gap-2 items-end"
    >
      <div className="col-span-3 sm:col-span-1">
        <Label htmlFor={`e-label-${table.id}`}>名稱</Label>
        <Input
          id={`e-label-${table.id}`}
          name="label"
          defaultValue={table.label}
          required
        />
      </div>
      <div>
        <Label htmlFor={`e-shape-${table.id}`}>桌型</Label>
        <Select
          id={`e-shape-${table.id}`}
          name="shape"
          defaultValue={table.shape}
        >
          <option value="HEAD">主桌</option>
          <option value="ROUND">圓桌</option>
          <option value="SQUARE">方桌</option>
          <option value="RECT">長桌</option>
        </Select>
      </div>
      <div>
        <Label htmlFor={`e-cap-${table.id}`}>座位數</Label>
        <Input
          id={`e-cap-${table.id}`}
          name="capacity"
          type="number"
          min={1}
          max={30}
          defaultValue={table.capacity}
        />
      </div>
      <div className="col-span-3 flex justify-end gap-2">
        <Button type="button" variant="ghost" size="sm" onClick={onDone}>
          取消
        </Button>
        <Button type="submit" size="sm" disabled={pending}>
          儲存
        </Button>
      </div>
    </form>
  );
}
