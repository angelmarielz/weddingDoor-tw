import { prisma } from "@/lib/db";
import { parseCSV, toCSV } from "@/lib/csv";
import { newRsvpToken } from "@/lib/tokens";
import type { Dietary, PartnerSide, Rsvp } from "@prisma/client";

/* =================== Export =================== */

const HEADERS = [
  "中文姓名",
  "英文姓名",
  "立場",
  "家族",
  "稱謂",
  "電話",
  "Email",
  "飲食",
  "訂婚出席",
  "結婚出席",
  "茶會出席",
  "攜伴",
  "同行者姓名",
  "攜兒",
  "兒童數",
  "預設桌次",
  "預估禮金",
  "實收禮金",
  "過敏",
  "備註",
];

const SIDE_LABEL: Record<PartnerSide, string> = {
  BRIDE: "女方",
  GROOM: "男方",
  NEUTRAL: "共同",
};
const SIDE_FROM_LABEL: Record<string, PartnerSide> = {
  女方: "BRIDE",
  男方: "GROOM",
  共同: "NEUTRAL",
  bride: "BRIDE",
  groom: "GROOM",
  neutral: "NEUTRAL",
};

const DIETARY_LABEL: Record<Dietary, string> = {
  STANDARD: "葷食",
  VEGETARIAN: "全素",
  LACTO_OVO_VEG: "蛋奶素",
  PESCATARIAN: "海鮮素",
  HALAL: "清真",
  KOSHER: "潔食",
  CHILD_MEAL: "兒童餐",
  OTHER: "其他",
};
const DIETARY_FROM_LABEL: Record<string, Dietary> = {
  葷食: "STANDARD",
  葷: "STANDARD",
  一般: "STANDARD",
  全素: "VEGETARIAN",
  純素: "VEGETARIAN",
  素: "VEGETARIAN",
  蛋奶素: "LACTO_OVO_VEG",
  海鮮素: "PESCATARIAN",
  清真: "HALAL",
  潔食: "KOSHER",
  兒童餐: "CHILD_MEAL",
};

const RSVP_LABEL: Record<Rsvp, string> = {
  PENDING: "待回",
  YES: "出席",
  NO: "不克",
  MAYBE: "不確定",
  NOT_INVITED: "不邀",
};
const RSVP_FROM_LABEL: Record<string, Rsvp> = {
  待回: "PENDING",
  "": "PENDING",
  待: "PENDING",
  出席: "YES",
  Y: "YES",
  yes: "YES",
  Yes: "YES",
  YES: "YES",
  不克: "NO",
  不出席: "NO",
  N: "NO",
  no: "NO",
  No: "NO",
  NO: "NO",
  不確定: "MAYBE",
  待定: "MAYBE",
  MAYBE: "MAYBE",
  不邀: "NOT_INVITED",
  不邀請: "NOT_INVITED",
};

function boolFromCell(s: string) {
  const t = s.trim().toLowerCase();
  return ["1", "true", "yes", "y", "是", "v", "✓"].includes(t);
}

function intFromCell(s: string): number {
  const n = Number(s.replace(/[,_\s]/g, ""));
  return Number.isFinite(n) ? Math.max(0, Math.trunc(n)) : 0;
}

function nullableIntFromCell(s: string): number | null {
  const trimmed = s.trim();
  if (!trimmed) return null;
  const n = Number(trimmed.replace(/[,_\s]/g, ""));
  return Number.isFinite(n) ? Math.trunc(n) : null;
}

/* =================== Export =================== */

export async function exportGuestsCSV(projectId: string): Promise<string> {
  const guests = await prisma.guest.findMany({
    where: { projectId },
    include: { family: true },
    orderBy: [{ side: "asc" }, { name: "asc" }],
  });
  const rows: (string | number | null)[][] = [HEADERS];
  for (const g of guests) {
    rows.push([
      g.name,
      g.nameEn ?? "",
      SIDE_LABEL[g.side],
      g.family?.name ?? "",
      g.relation ?? "",
      g.phone ?? "",
      g.email ?? "",
      DIETARY_LABEL[g.dietary],
      RSVP_LABEL[g.rsvpEngagement],
      RSVP_LABEL[g.rsvpWedding],
      RSVP_LABEL[g.rsvpTea],
      g.plusOne ? "是" : "",
      g.plusOneName ?? "",
      g.withChildren ? "是" : "",
      g.childCount || "",
      g.preferredTable ?? "",
      g.giftExpected ?? "",
      g.giftReceived ?? "",
      g.allergies ?? "",
      g.notes ?? "",
    ]);
  }
  return toCSV(rows);
}

/* =================== Import =================== */

export interface ImportResult {
  inserted: number;
  skipped: number;
  errors: string[];
}

export async function importGuestsCSV(
  projectId: string,
  csvText: string,
): Promise<ImportResult> {
  const rows = parseCSV(csvText);
  if (rows.length < 2) {
    return { inserted: 0, skipped: 0, errors: ["CSV 是空的或只有表頭"] };
  }

  // First row = header. Match headers loosely to known fields.
  const header = rows[0].map((h) => h.trim());
  const colIndex: Record<string, number> = {};
  for (let i = 0; i < header.length; i++) {
    const h = header[i];
    // Normalize aliases
    if (/姓名|name|名字/i.test(h) && !/英文/.test(h) && colIndex.name == null)
      colIndex.name = i;
    else if (/英文/.test(h) || /english/i.test(h)) colIndex.nameEn = i;
    else if (/立場|side|男方|女方/.test(h)) colIndex.side = i;
    else if (/家族|family|group/i.test(h)) colIndex.family = i;
    else if (/稱謂|關係|relation/i.test(h)) colIndex.relation = i;
    else if (/電話|手機|phone|tel/i.test(h)) colIndex.phone = i;
    else if (/mail/i.test(h)) colIndex.email = i;
    else if (/飲食|餐|diet/i.test(h)) colIndex.dietary = i;
    else if (/訂婚.*(出席|RSVP)|engage/i.test(h)) colIndex.rsvpE = i;
    else if (/結婚.*(出席|RSVP)|wedding|喜宴/i.test(h)) colIndex.rsvpW = i;
    else if (/茶會/.test(h)) colIndex.rsvpT = i;
    else if (/攜伴|加伴|plus/i.test(h) && !/姓名/.test(h)) colIndex.plusOne = i;
    else if (/同行者|伴侶名|伴.*姓名/.test(h)) colIndex.plusOneName = i;
    else if (/攜兒|帶小孩|with.*child/i.test(h)) colIndex.withChildren = i;
    else if (/兒童數|小孩數|child.*count/i.test(h)) colIndex.childCount = i;
    else if (/桌次|桌號|table/i.test(h)) colIndex.preferredTable = i;
    else if (/預估.*禮金|預估.*紅包|expected/i.test(h))
      colIndex.giftExpected = i;
    else if (/實收.*禮金|實收.*紅包|received/i.test(h))
      colIndex.giftReceived = i;
    else if (/過敏|allerg/i.test(h)) colIndex.allergies = i;
    else if (/備註|notes/i.test(h)) colIndex.notes = i;
  }

  if (colIndex.name == null) {
    return {
      inserted: 0,
      skipped: 0,
      errors: ["找不到「姓名」欄。請確認 CSV 第一列至少包含「姓名」或「name」。"],
    };
  }

  // Pre-fetch families so we can match by name
  const families = await prisma.family.findMany({
    where: { projectId },
    select: { id: true, name: true },
  });
  const familyMap = new Map(families.map((f) => [f.name.trim(), f.id]));

  const result: ImportResult = { inserted: 0, skipped: 0, errors: [] };

  for (let r = 1; r < rows.length; r++) {
    const row = rows[r];
    const get = (key: string) =>
      colIndex[key] != null ? (row[colIndex[key]] ?? "") : "";

    const name = get("name").trim();
    if (!name) {
      result.skipped++;
      continue;
    }

    const familyName = get("family").trim();
    let familyId: string | null = null;
    if (familyName) {
      familyId = familyMap.get(familyName) ?? null;
      if (!familyId) {
        const created = await prisma.family.create({
          data: { projectId, name: familyName, side: "NEUTRAL" },
        });
        familyId = created.id;
        familyMap.set(familyName, created.id);
      }
    }

    const sideRaw = get("side").trim();
    const side: PartnerSide = SIDE_FROM_LABEL[sideRaw] ?? "NEUTRAL";

    const dietaryRaw = get("dietary").trim();
    const dietary: Dietary = DIETARY_FROM_LABEL[dietaryRaw] ?? "STANDARD";

    try {
      await prisma.guest.create({
        data: {
          projectId,
          name,
          nameEn: get("nameEn").trim() || null,
          side,
          familyId,
          relation: get("relation").trim() || null,
          phone: get("phone").trim() || null,
          email: get("email").trim() || null,
          dietary,
          rsvpEngagement:
            RSVP_FROM_LABEL[get("rsvpE").trim()] ?? "PENDING",
          rsvpWedding:
            RSVP_FROM_LABEL[get("rsvpW").trim()] ?? "PENDING",
          rsvpTea: RSVP_FROM_LABEL[get("rsvpT").trim()] ?? "PENDING",
          plusOne: boolFromCell(get("plusOne")),
          plusOneName: get("plusOneName").trim() || null,
          withChildren: boolFromCell(get("withChildren")),
          childCount: intFromCell(get("childCount")),
          preferredTable: get("preferredTable").trim() || null,
          giftExpected: nullableIntFromCell(get("giftExpected")),
          giftReceived: nullableIntFromCell(get("giftReceived")),
          allergies: get("allergies").trim() || null,
          notes: get("notes").trim() || null,
          rsvpToken: newRsvpToken(),
        },
      });
      result.inserted++;
    } catch (err) {
      result.errors.push(
        `第 ${r + 1} 列 (${name}): ${err instanceof Error ? err.message : "未知錯誤"}`,
      );
    }
  }
  return result;
}
