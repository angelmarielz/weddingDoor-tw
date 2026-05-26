"use client";

import { useMemo, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import type {
  Dietary,
  PartnerSide,
  Seat,
  SeatingTable,
  TableShape,
} from "@prisma/client";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import {
  assignSeatAction,
  autoLayoutAction,
  moveTableAction,
} from "./actions";

type GuestOption = {
  id: string;
  name: string;
  side: PartnerSide;
  familyId: string | null;
  family: { name: string } | null;
  dietary: Dietary;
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

const SIDE_TAG: Record<PartnerSide, string> = {
  BRIDE: "女",
  GROOM: "男",
  NEUTRAL: "共",
};

const CANVAS_W = 1200;
const CANVAS_H = 800;
const TABLE_SIZE = 110;
const HEAD_TABLE_W = 220;
const HEAD_TABLE_H = 80;

export function SeatingCanvas({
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
  const router = useRouter();
  const [selectedTableId, setSelectedTableId] = useState<string | null>(null);
  const [filter, setFilter] = useState("");
  const [pending, start] = useTransition();
  // Local position overrides (optimistic during drag)
  const [posOverride, setPosOverride] = useState<
    Record<string, { x: number; y: number }>
  >({});
  const dragState = useRef<{
    id: string;
    startPointerX: number;
    startPointerY: number;
    startTableX: number;
    startTableY: number;
    scale: number;
  } | null>(null);
  const canvasRef = useRef<HTMLDivElement>(null);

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

  const selectedTable = tables.find((t) => t.id === selectedTableId) ?? null;

  function onPointerDown(e: React.PointerEvent, table: TableWithSeats) {
    if (!canvasRef.current) return;
    const canvasRect = canvasRef.current.getBoundingClientRect();
    const scale = canvasRect.width / CANVAS_W;
    (e.target as HTMLElement).setPointerCapture(e.pointerId);
    const pos = posOverride[table.id] ?? { x: table.x, y: table.y };
    dragState.current = {
      id: table.id,
      startPointerX: e.clientX,
      startPointerY: e.clientY,
      startTableX: pos.x,
      startTableY: pos.y,
      scale,
    };
    setSelectedTableId(table.id);
  }

  function onPointerMove(e: React.PointerEvent) {
    const s = dragState.current;
    if (!s) return;
    const dx = (e.clientX - s.startPointerX) / s.scale;
    const dy = (e.clientY - s.startPointerY) / s.scale;
    const nextX = Math.max(0, Math.min(CANVAS_W - TABLE_SIZE, s.startTableX + dx));
    const nextY = Math.max(0, Math.min(CANVAS_H - TABLE_SIZE, s.startTableY + dy));
    setPosOverride((prev) => ({
      ...prev,
      [s.id]: { x: nextX, y: nextY },
    }));
  }

  function onPointerUp(e: React.PointerEvent) {
    const s = dragState.current;
    if (!s) return;
    (e.target as HTMLElement).releasePointerCapture?.(e.pointerId);
    const final = posOverride[s.id];
    dragState.current = null;
    if (!final) return;
    start(async () => {
      await moveTableAction(token, s.id, final.x, final.y);
      // clear override and let router refresh pull canonical values
      router.refresh();
    });
  }

  function runAutoLayout() {
    if (!confirm("自動排版會把所有桌子重新排列，目前位置會被覆蓋。確定嗎？"))
      return;
    start(async () => {
      await autoLayoutAction(token, chartId);
      setPosOverride({});
    });
  }

  function getTablePos(t: TableWithSeats) {
    return posOverride[t.id] ?? { x: t.x, y: t.y };
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <p className="text-xs text-ink-soft">
          拖曳桌子到場地中對應的位置　·　點選桌子可在右側調整座位安排
        </p>
        <Button
          type="button"
          size="sm"
          variant="outline"
          onClick={runAutoLayout}
          disabled={pending || tables.length === 0}
        >
          自動排版
        </Button>
      </div>

      <div className="grid lg:grid-cols-[1fr,20rem] gap-5">
        {/* Canvas */}
        <div
          className="card-soft p-3 overflow-hidden"
          style={{ background: "linear-gradient(180deg, #fbf8f4, #f3ead9)" }}
        >
          <div
            ref={canvasRef}
            className="relative w-full"
            style={{
              aspectRatio: `${CANVAS_W} / ${CANVAS_H}`,
              backgroundImage:
                "radial-gradient(circle, rgba(180, 143, 74, 0.18) 1px, transparent 1px)",
              backgroundSize: "32px 32px",
              touchAction: "none",
            }}
            onPointerMove={onPointerMove}
            onPointerUp={onPointerUp}
            onPointerCancel={onPointerUp}
          >
            {/* Stage / dance floor hint */}
            <div
              className="absolute inset-x-[20%] top-[2%] h-[6%] rounded-full bg-rouge-tint/60 border border-rouge/20 flex items-center justify-center text-[10px] uppercase tracking-[0.3em] text-rouge"
              aria-hidden
            >
              Stage · 主舞台
            </div>

            {tables.map((t) => {
              const pos = getTablePos(t);
              const filled = t.seats.filter((s) => s.guestId).length;
              const isHead = t.shape === "HEAD";
              const isSelected = selectedTableId === t.id;
              const isCircle = t.shape === "ROUND";

              const W = isHead ? HEAD_TABLE_W : TABLE_SIZE;
              const H = isHead ? HEAD_TABLE_H : TABLE_SIZE;

              return (
                <button
                  key={t.id}
                  type="button"
                  onPointerDown={(e) => onPointerDown(e, t)}
                  onClick={() => setSelectedTableId(t.id)}
                  className={cn(
                    "absolute flex flex-col items-center justify-center text-center cursor-grab active:cursor-grabbing transition-shadow",
                    isSelected && "ring-2 ring-rouge ring-offset-2",
                  )}
                  style={{
                    left: `${(pos.x / CANVAS_W) * 100}%`,
                    top: `${(pos.y / CANVAS_H) * 100}%`,
                    width: `${(W / CANVAS_W) * 100}%`,
                    height: `${(H / CANVAS_H) * 100}%`,
                    borderRadius: isCircle ? "50%" : "8px",
                    background: isHead
                      ? "linear-gradient(135deg, #f2c7d2, #fbeef3)"
                      : "white",
                    border: `1.5px solid ${isHead ? "#b3322c" : "#ebe3d6"}`,
                    boxShadow: isSelected
                      ? "0 8px 20px -6px rgba(31,26,22,0.25)"
                      : "0 1px 3px rgba(31,26,22,0.08)",
                  }}
                >
                  <span
                    className="font-serif font-semibold leading-none"
                    style={{
                      fontSize: isHead ? 16 : 22,
                      color: isHead ? "#b3322c" : "#2a2329",
                    }}
                  >
                    {isHead
                      ? "主桌"
                      : (extractNum(t.label) ?? t.label.slice(0, 3))}
                  </span>
                  <span className="text-[9px] text-ink-soft mt-1 tabular-nums">
                    {filled}/{t.capacity}
                  </span>
                </button>
              );
            })}

            {tables.length === 0 && (
              <div className="absolute inset-0 flex items-center justify-center text-ink-mute text-sm">
                <div className="text-center">
                  <p>還沒有任何桌子</p>
                  <p className="text-xs mt-1">使用清單檢視先新增桌次</p>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Sidebar — selected table seats + unassigned guests */}
        <aside className="space-y-4">
          {selectedTable ? (
            <SelectedTablePanel
              token={token}
              table={selectedTable}
              guests={guests}
              assignedIds={assignedIds}
            />
          ) : (
            <div className="card-soft p-5 text-sm text-ink-soft">
              點選一張桌子來編輯座位
            </div>
          )}

          <div className="card-soft p-4">
            <h3 className="font-semibold mb-2 text-sm">
              未排座 ({unassigned.length})
            </h3>
            <input
              type="text"
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              placeholder="搜尋姓名或家族…"
              className="w-full px-3 py-1.5 mb-3 text-sm rounded-md border border-line bg-white focus:outline-none focus:ring-2 focus:ring-rouge/30 focus:border-rouge"
            />
            <div className="max-h-[16rem] overflow-y-auto space-y-1">
              {unassigned.map((g) => (
                <div
                  key={g.id}
                  className="px-2 py-1.5 rounded-md bg-paper-deep/40 border border-line-soft text-xs"
                >
                  <div className="font-medium">{g.name}</div>
                  <div className="text-ink-soft text-[11px]">
                    {SIDE_TAG[g.side]}・{g.family?.name ?? "無家族"}
                  </div>
                </div>
              ))}
              {unassigned.length === 0 && (
                <p className="text-center text-ink-soft text-xs py-6">
                  {filter ? "沒有符合的賓客" : "所有出席賓客都已排座"}
                </p>
              )}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}

function SelectedTablePanel({
  token,
  table,
  guests,
  assignedIds,
}: {
  token: string;
  table: TableWithSeats;
  guests: GuestOption[];
  assignedIds: Set<string>;
}) {
  const [pending, start] = useTransition();
  const filled = table.seats.filter((s) => s.guestId).length;

  function onChange(seatId: string, guestId: string) {
    start(async () => {
      await assignSeatAction(token, seatId, guestId === "" ? null : guestId);
    });
  }

  return (
    <div className="card-soft p-4">
      <div className="flex items-center justify-between mb-2">
        <div>
          <h3 className="font-semibold">
            {table.label}
            <span className="ml-2 text-xs text-ink-soft font-normal">
              {SHAPE_LABEL[table.shape]}
            </span>
          </h3>
          <p className="text-xs text-ink-soft">
            {filled} / {table.capacity} 已就座
          </p>
        </div>
      </div>
      <ul className={cn("space-y-1.5 text-sm", pending && "opacity-70")}>
        {table.seats.map((seat) => (
          <li key={seat.id} className="flex items-center gap-2">
            <span className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-paper-deep text-[11px] text-ink-soft tabular-nums">
              {seat.position}
            </span>
            <select
              value={seat.guestId ?? ""}
              onChange={(e) => onChange(seat.id, e.target.value)}
              className="flex-1 text-xs px-2 py-1 rounded border border-line bg-white focus:outline-none focus:ring-1 focus:ring-rouge/40 focus:border-rouge"
            >
              <option value="">— 空位 —</option>
              {seat.guest && (
                <option value={seat.guest.id}>
                  {seat.guest.name}（目前）
                </option>
              )}
              {guests
                .filter((g) => !assignedIds.has(g.id) || g.id === seat.guestId)
                .map((g) => (
                  <option key={g.id} value={g.id}>
                    {g.name}
                  </option>
                ))}
            </select>
          </li>
        ))}
      </ul>
    </div>
  );
}

function extractNum(label: string): string | null {
  const m = label.match(/\d+/);
  return m ? m[0] : null;
}
