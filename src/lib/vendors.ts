import { prisma } from "@/lib/db";
import type { Prisma, VendorCategory } from "@prisma/client";

export type { VendorCategory } from "@prisma/client";

export const VENDOR_CATEGORY_LABEL: Record<VendorCategory, string> = {
  VENUE: "婚宴會館 / 餐廳",
  PHOTO: "婚紗攝影",
  VIDEO: "婚禮錄影",
  HOST: "主持人",
  BAND: "樂團 / DJ",
  FLORIST: "花藝佈置",
  BAKERY: "喜餅",
  GIFT_SHOP: "伴手禮",
  JEWELRY: "婚戒 / 珠寶",
  DRESS: "禮服 / 西服",
  MAKEUP: "新祕（新娘秘書）",
  PLANNER: "婚禮顧問",
  CAR: "禮車",
  HONEYMOON: "蜜月旅行",
  STATIONERY: "喜帖 / 卡片",
  OTHER: "其他",
};

export const VENDOR_REGIONS = ["北部", "中部", "南部", "東部", "離島"] as const;
export type VendorRegion = (typeof VENDOR_REGIONS)[number];

export const REGION_CITIES: Record<VendorRegion, string[]> = {
  北部: ["台北市", "新北市", "桃園市", "新竹縣市", "宜蘭縣", "基隆市"],
  中部: ["台中市", "彰化縣", "南投縣", "苗栗縣", "雲林縣"],
  南部: ["高雄市", "台南市", "嘉義縣市", "屏東縣"],
  東部: ["花蓮縣", "台東縣"],
  離島: ["澎湖縣", "金門縣", "連江縣"],
};

export interface VendorFilter {
  category?: VendorCategory;
  city?: string;
  region?: VendorRegion;
  query?: string;
}

export async function searchVendors(filter: VendorFilter, limit = 60) {
  const where: Prisma.VendorWhereInput = {};
  if (filter.category) where.category = filter.category;
  if (filter.city) where.city = filter.city;
  if (filter.region && !filter.city) {
    where.city = { in: REGION_CITIES[filter.region] };
  }
  if (filter.query?.trim()) {
    where.OR = [
      { name: { contains: filter.query, mode: "insensitive" } },
      { description: { contains: filter.query, mode: "insensitive" } },
    ];
  }
  return prisma.vendor.findMany({
    where,
    orderBy: [{ featured: "desc" }, { createdAt: "desc" }],
    take: limit,
  });
}

export async function getVendor(id: string) {
  return prisma.vendor.findUnique({ where: { id } });
}

export async function vendorFacets() {
  const all = await prisma.vendor.findMany({
    select: { category: true, city: true },
  });
  const cityCount: Record<string, number> = {};
  const categoryCount: Record<string, number> = {};
  for (const v of all) {
    if (v.city) cityCount[v.city] = (cityCount[v.city] ?? 0) + 1;
    categoryCount[v.category] = (categoryCount[v.category] ?? 0) + 1;
  }
  return { cityCount, categoryCount, total: all.length };
}
