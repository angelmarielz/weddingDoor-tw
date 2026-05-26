import { prisma } from "@/lib/db";
import type { Prisma, PartnerSide, Dietary, Rsvp } from "@prisma/client";
import { newRsvpToken } from "@/lib/tokens";

export interface GuestInput {
  name: string;
  nameEn?: string;
  side?: PartnerSide;
  familyId?: string | null;
  relation?: string;
  phone?: string;
  email?: string;
  dietary?: Dietary;
  allergies?: string;
  notes?: string;
  plusOne?: boolean;
  plusOneName?: string;
  withChildren?: boolean;
  childCount?: number;
  rsvpEngagement?: Rsvp;
  rsvpWedding?: Rsvp;
  rsvpTea?: Rsvp;
  preferredTable?: string;
  giftExpected?: number | null;
  giftReceived?: number | null;
}

export async function listGuests(projectId: string) {
  return prisma.guest.findMany({
    where: { projectId },
    orderBy: [{ side: "asc" }, { familyId: "asc" }, { createdAt: "asc" }],
    include: { family: true },
  });
}

export async function listFamilies(projectId: string) {
  return prisma.family.findMany({
    where: { projectId },
    orderBy: [{ side: "asc" }, { name: "asc" }],
    include: { _count: { select: { guests: true } } },
  });
}

export async function createGuest(projectId: string, input: GuestInput) {
  const data: Prisma.GuestUncheckedCreateInput = {
    projectId,
    name: input.name.trim(),
    nameEn: input.nameEn?.trim() || null,
    side: input.side ?? "NEUTRAL",
    familyId: input.familyId || null,
    relation: input.relation?.trim() || null,
    phone: input.phone?.trim() || null,
    email: input.email?.trim() || null,
    dietary: input.dietary ?? "STANDARD",
    allergies: input.allergies?.trim() || null,
    notes: input.notes?.trim() || null,
    plusOne: input.plusOne ?? false,
    plusOneName: input.plusOneName?.trim() || null,
    withChildren: input.withChildren ?? false,
    childCount: input.childCount ?? 0,
    rsvpEngagement: input.rsvpEngagement ?? "PENDING",
    rsvpWedding: input.rsvpWedding ?? "PENDING",
    rsvpTea: input.rsvpTea ?? "PENDING",
    preferredTable: input.preferredTable?.trim() || null,
    giftExpected: input.giftExpected ?? null,
    giftReceived: input.giftReceived ?? null,
    rsvpToken: newRsvpToken(),
  };
  return prisma.guest.create({ data });
}

export async function updateGuest(
  projectId: string,
  guestId: string,
  input: Partial<GuestInput>,
) {
  const data: Prisma.GuestUpdateInput = {};
  if (input.name !== undefined) data.name = input.name.trim();
  if (input.nameEn !== undefined) data.nameEn = input.nameEn?.trim() || null;
  if (input.side !== undefined) data.side = input.side;
  if (input.familyId !== undefined)
    data.family = input.familyId ? { connect: { id: input.familyId } } : { disconnect: true };
  if (input.relation !== undefined) data.relation = input.relation?.trim() || null;
  if (input.phone !== undefined) data.phone = input.phone?.trim() || null;
  if (input.email !== undefined) data.email = input.email?.trim() || null;
  if (input.dietary !== undefined) data.dietary = input.dietary;
  if (input.allergies !== undefined) data.allergies = input.allergies?.trim() || null;
  if (input.notes !== undefined) data.notes = input.notes?.trim() || null;
  if (input.plusOne !== undefined) data.plusOne = input.plusOne;
  if (input.plusOneName !== undefined)
    data.plusOneName = input.plusOneName?.trim() || null;
  if (input.withChildren !== undefined) data.withChildren = input.withChildren;
  if (input.childCount !== undefined) data.childCount = input.childCount;
  if (input.rsvpEngagement !== undefined) data.rsvpEngagement = input.rsvpEngagement;
  if (input.rsvpWedding !== undefined) data.rsvpWedding = input.rsvpWedding;
  if (input.rsvpTea !== undefined) data.rsvpTea = input.rsvpTea;
  if (input.preferredTable !== undefined)
    data.preferredTable = input.preferredTable?.trim() || null;
  if (input.giftExpected !== undefined) data.giftExpected = input.giftExpected ?? null;
  if (input.giftReceived !== undefined) data.giftReceived = input.giftReceived ?? null;

  return prisma.guest.update({
    where: { id: guestId, projectId },
    data,
  });
}

export async function deleteGuest(projectId: string, guestId: string) {
  return prisma.guest.delete({ where: { id: guestId, projectId } });
}

export async function createFamily(
  projectId: string,
  name: string,
  side: PartnerSide = "NEUTRAL",
) {
  return prisma.family.create({
    data: { projectId, name: name.trim(), side },
  });
}

export async function deleteFamily(projectId: string, familyId: string) {
  return prisma.family.delete({ where: { id: familyId, projectId } });
}

export interface GuestStats {
  total: number;
  byWedding: Record<Rsvp, number>;
  byEngagement: Record<Rsvp, number>;
  byDietary: Record<Dietary, number>;
  plusOneCount: number;
  childCount: number;
  giftExpectedTotal: number;
  giftReceivedTotal: number;
}

export async function summarizeGuests(projectId: string): Promise<GuestStats> {
  const guests = await prisma.guest.findMany({
    where: { projectId },
    select: {
      rsvpWedding: true,
      rsvpEngagement: true,
      dietary: true,
      plusOne: true,
      childCount: true,
      giftExpected: true,
      giftReceived: true,
    },
  });

  const empty = <K extends string>(keys: readonly K[]) =>
    Object.fromEntries(keys.map((k) => [k, 0])) as Record<K, number>;

  const rsvpKeys = ["PENDING", "YES", "NO", "MAYBE", "NOT_INVITED"] as const;
  const dietKeys = [
    "STANDARD","VEGETARIAN","LACTO_OVO_VEG","PESCATARIAN","HALAL","KOSHER","CHILD_MEAL","OTHER",
  ] as const;

  const stats: GuestStats = {
    total: guests.length,
    byWedding: empty(rsvpKeys),
    byEngagement: empty(rsvpKeys),
    byDietary: empty(dietKeys),
    plusOneCount: 0,
    childCount: 0,
    giftExpectedTotal: 0,
    giftReceivedTotal: 0,
  };

  for (const g of guests) {
    stats.byWedding[g.rsvpWedding]++;
    stats.byEngagement[g.rsvpEngagement]++;
    stats.byDietary[g.dietary]++;
    if (g.plusOne) stats.plusOneCount++;
    stats.childCount += g.childCount;
    stats.giftExpectedTotal += g.giftExpected ?? 0;
    stats.giftReceivedTotal += g.giftReceived ?? 0;
  }

  return stats;
}
