import { prisma } from "@/lib/db";
import type { TableShape } from "@prisma/client";

export async function getOrCreateDefaultChart(projectId: string) {
  const existing = await prisma.seatingChart.findFirst({
    where: { projectId, eventType: "WEDDING" },
    include: {
      tables: {
        orderBy: { label: "asc" },
        include: {
          seats: {
            orderBy: { position: "asc" },
            include: {
              guest: {
                select: { id: true, name: true, side: true, dietary: true },
              },
            },
          },
        },
      },
    },
  });
  if (existing) return existing;
  return prisma.seatingChart.create({
    data: {
      projectId,
      name: "結婚喜宴桌位",
      eventType: "WEDDING",
    },
    include: {
      tables: {
        include: { seats: { include: { guest: true } } },
      },
    },
  });
}

export async function listEligibleGuests(projectId: string) {
  return prisma.guest.findMany({
    where: {
      projectId,
      OR: [{ rsvpWedding: "YES" }, { rsvpEngagement: "YES" }],
    },
    select: {
      id: true,
      name: true,
      side: true,
      familyId: true,
      family: { select: { name: true } },
      dietary: true,
      rsvpWedding: true,
      plusOne: true,
      plusOneName: true,
      withChildren: true,
      childCount: true,
    },
    orderBy: [{ side: "asc" }, { name: "asc" }],
  });
}

export interface CreateTableInput {
  label: string;
  shape?: TableShape;
  capacity?: number;
  x?: number;
  y?: number;
}

export async function createTable(
  projectId: string,
  chartId: string,
  input: CreateTableInput,
) {
  const chart = await prisma.seatingChart.findFirst({
    where: { id: chartId, projectId },
    select: { id: true },
  });
  if (!chart) throw new Error("chart_not_found");

  const capacity = input.capacity ?? 10;
  const table = await prisma.seatingTable.create({
    data: {
      chartId,
      label: input.label.trim(),
      shape: input.shape ?? "ROUND",
      capacity,
      x: input.x ?? 0,
      y: input.y ?? 0,
      seats: {
        create: Array.from({ length: capacity }, (_, i) => ({
          position: i + 1,
        })),
      },
    },
    include: { seats: true },
  });
  return table;
}

export async function deleteTable(
  projectId: string,
  chartId: string,
  tableId: string,
) {
  // Confirm ownership via chart
  const t = await prisma.seatingTable.findFirst({
    where: { id: tableId, chart: { id: chartId, projectId } },
    select: { id: true },
  });
  if (!t) throw new Error("table_not_found");
  return prisma.seatingTable.delete({ where: { id: tableId } });
}

export async function renameTable(
  projectId: string,
  tableId: string,
  patch: { label?: string; capacity?: number; shape?: TableShape },
) {
  const t = await prisma.seatingTable.findFirst({
    where: { id: tableId, chart: { projectId } },
    select: { id: true, capacity: true },
  });
  if (!t) throw new Error("table_not_found");
  // If capacity grows, add new seats; if shrinks, remove unassigned trailing seats.
  if (patch.capacity != null && patch.capacity !== t.capacity) {
    const newCap = Math.max(1, Math.min(30, patch.capacity));
    if (newCap > t.capacity) {
      await prisma.seat.createMany({
        data: Array.from({ length: newCap - t.capacity }, (_, i) => ({
          tableId,
          position: t.capacity + i + 1,
        })),
      });
    } else {
      // Remove from highest position down, only if not assigned.
      const toRemove = await prisma.seat.findMany({
        where: { tableId, position: { gt: newCap } },
        orderBy: { position: "desc" },
        select: { id: true, position: true, guestId: true },
      });
      for (const s of toRemove) {
        if (s.guestId) break; // stop trimming once we hit an assigned seat
        await prisma.seat.delete({ where: { id: s.id } });
      }
    }
  }
  return prisma.seatingTable.update({
    where: { id: tableId },
    data: {
      ...(patch.label !== undefined && { label: patch.label.trim() }),
      ...(patch.capacity !== undefined && { capacity: patch.capacity }),
      ...(patch.shape !== undefined && { shape: patch.shape }),
    },
    include: { seats: true },
  });
}

export async function moveTable(
  projectId: string,
  tableId: string,
  x: number,
  y: number,
  rotation?: number,
) {
  const t = await prisma.seatingTable.findFirst({
    where: { id: tableId, chart: { projectId } },
    select: { id: true },
  });
  if (!t) throw new Error("table_not_found");
  return prisma.seatingTable.update({
    where: { id: tableId },
    data: {
      x: Math.max(0, Math.min(10000, x)),
      y: Math.max(0, Math.min(10000, y)),
      ...(rotation !== undefined && { rotation }),
    },
    select: { id: true, x: true, y: true, rotation: true },
  });
}

export async function autoLayoutTables(projectId: string, chartId: string) {
  const tables = await prisma.seatingTable.findMany({
    where: { chartId, chart: { projectId } },
    orderBy: [{ shape: "asc" }, { label: "asc" }],
  });
  // Place head table at top-center; round/rect tables in a grid below.
  const CANVAS_W = 1200;
  const CANVAS_H = 800;
  const COL_GAP = 220;
  const ROW_GAP = 200;
  let col = 0;
  let row = 0;
  const cols = 5;
  const updates: Promise<unknown>[] = [];
  for (const t of tables) {
    let x: number;
    let y: number;
    if (t.shape === "HEAD") {
      x = CANVAS_W / 2 - 100;
      y = 60;
    } else {
      x = 40 + col * COL_GAP;
      y = 220 + row * ROW_GAP;
      col++;
      if (col >= cols) {
        col = 0;
        row++;
      }
    }
    updates.push(
      prisma.seatingTable.update({
        where: { id: t.id },
        data: { x, y },
      }),
    );
  }
  await Promise.all(updates);
  return { count: tables.length, canvasW: CANVAS_W, canvasH: CANVAS_H };
}

export async function assignSeat(
  projectId: string,
  seatId: string,
  guestId: string | null,
) {
  const seat = await prisma.seat.findFirst({
    where: { id: seatId, table: { chart: { projectId } } },
    select: { id: true, tableId: true },
  });
  if (!seat) throw new Error("seat_not_found");

  if (guestId) {
    // Unassign the guest from any other seat first (one seat per guest).
    await prisma.seat.updateMany({
      where: { guestId, NOT: { id: seatId } },
      data: { guestId: null },
    });
  }
  return prisma.seat.update({
    where: { id: seatId },
    data: { guestId },
    include: {
      guest: { select: { id: true, name: true, side: true, dietary: true } },
    },
  });
}
