"use client";

import { useState } from "react";
import type {
  Dietary,
  PartnerSide,
  Seat,
  SeatingTable,
} from "@prisma/client";
import { cn } from "@/lib/utils";
import { SeatingBoard } from "./seating-board";
import { SeatingCanvas } from "./seating-canvas";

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

export function SeatingTabs({
  token,
  chartId,
  tables,
  guests,
  initialView,
}: {
  token: string;
  chartId: string;
  tables: TableWithSeats[];
  // Eligible guests for assignment (already pre-filtered server-side).
  guests: GuestOption[];
  initialView: "canvas" | "list";
}) {
  const [view, setView] = useState<"canvas" | "list">(initialView);

  return (
    <div className="space-y-4">
      <div className="card-flat p-1.5 inline-flex gap-1">
        <button
          type="button"
          onClick={() => setView("canvas")}
          className={cn(
            "px-4 py-2 rounded-md text-sm font-medium transition-colors",
            view === "canvas"
              ? "bg-rouge text-white"
              : "text-ink-soft hover:text-ink hover:bg-paper-deep",
          )}
        >
          視覺檢視（拖曳）
        </button>
        <button
          type="button"
          onClick={() => setView("list")}
          className={cn(
            "px-4 py-2 rounded-md text-sm font-medium transition-colors",
            view === "list"
              ? "bg-rouge text-white"
              : "text-ink-soft hover:text-ink hover:bg-paper-deep",
          )}
        >
          清單檢視（新增 / 編輯）
        </button>
      </div>

      {view === "canvas" ? (
        <SeatingCanvas
          token={token}
          chartId={chartId}
          tables={tables}
          guests={guests}
        />
      ) : (
        <SeatingBoard
          token={token}
          chartId={chartId}
          tables={tables}
          guests={guests}
        />
      )}
    </div>
  );
}
