import type { MetadataRoute } from "next";
import { prisma } from "@/lib/db";

/** Set NEXT_PUBLIC_SITE_URL=https://weddingdoor.tw in production. */
function baseUrl() {
  return process.env.NEXT_PUBLIC_SITE_URL || "https://example.tw";
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = baseUrl();
  const now = new Date();

  // Public marketing routes
  const STATIC: { path: string; changeFrequency: MetadataRoute.Sitemap[number]["changeFrequency"]; priority: number }[] = [
    { path: "/",                 changeFrequency: "weekly",  priority: 1.0 },
    { path: "/tools",            changeFrequency: "monthly", priority: 0.8 },
    { path: "/customs",          changeFrequency: "monthly", priority: 0.7 },
    { path: "/reference/wedding-dates", changeFrequency: "weekly",  priority: 0.7 },
    { path: "/reference/red-envelope",  changeFrequency: "monthly", priority: 0.7 },
    { path: "/learn/diamond",    changeFrequency: "monthly", priority: 0.7 },
    { path: "/learn/glossary",   changeFrequency: "monthly", priority: 0.7 },
    { path: "/learn/wedding-day-games", changeFrequency: "monthly", priority: 0.7 },
    { path: "/learn/guest-bingo",       changeFrequency: "monthly", priority: 0.7 },
    { path: "/jewelry-style",    changeFrequency: "monthly", priority: 0.7 },
    { path: "/jewelry-style/result/classic",    changeFrequency: "monthly", priority: 0.5 },
    { path: "/jewelry-style/result/modern",     changeFrequency: "monthly", priority: 0.5 },
    { path: "/jewelry-style/result/vintage",    changeFrequency: "monthly", priority: 0.5 },
    { path: "/jewelry-style/result/luxe",       changeFrequency: "monthly", priority: 0.5 },
    { path: "/jewelry-style/result/individual", changeFrequency: "monthly", priority: 0.5 },
    { path: "/jewelry-style/result/oriental",   changeFrequency: "monthly", priority: 0.5 },
    { path: "/vendors",          changeFrequency: "weekly",  priority: 0.7 },
    { path: "/vendors/search",   changeFrequency: "weekly",  priority: 0.8 },
    { path: "/business",         changeFrequency: "monthly", priority: 0.5 },
    { path: "/install",          changeFrequency: "monthly", priority: 0.5 },
    { path: "/login",            changeFrequency: "monthly", priority: 0.4 },
    { path: "/register",         changeFrequency: "monthly", priority: 0.4 },
    { path: "/privacy",          changeFrequency: "yearly",  priority: 0.3 },
    { path: "/terms",            changeFrequency: "yearly",  priority: 0.3 },
    { path: "/guest-list",       changeFrequency: "monthly", priority: 0.6 },
    { path: "/budget",           changeFrequency: "monthly", priority: 0.6 },
    { path: "/gifts",            changeFrequency: "monthly", priority: 0.6 },
    { path: "/checklist",        changeFrequency: "monthly", priority: 0.6 },
    { path: "/timeline",         changeFrequency: "monthly", priority: 0.6 },
    { path: "/itinerary",        changeFrequency: "monthly", priority: 0.6 },
    { path: "/seating-chart",    changeFrequency: "monthly", priority: 0.6 },
    { path: "/table-cards",      changeFrequency: "monthly", priority: 0.5 },
    { path: "/menu",             changeFrequency: "monthly", priority: 0.5 },
    { path: "/notes",            changeFrequency: "monthly", priority: 0.5 },
    { path: "/photos",           changeFrequency: "monthly", priority: 0.5 },
    { path: "/rsvp",             changeFrequency: "monthly", priority: 0.6 },
    { path: "/wedding-websites", changeFrequency: "monthly", priority: 0.6 },
  ];

  const staticEntries: MetadataRoute.Sitemap = STATIC.map((s) => ({
    url: `${base}${s.path}`,
    lastModified: now,
    changeFrequency: s.changeFrequency,
    priority: s.priority,
  }));

  // Diamond shape detail pages
  const { DIAMOND_SHAPES } = await import("@/lib/diamond");
  const shapeEntries: MetadataRoute.Sitemap = DIAMOND_SHAPES.map((sh) => ({
    url: `${base}/learn/diamond/shape/${sh.key}`,
    lastModified: now,
    changeFrequency: "monthly" as const,
    priority: 0.6,
  }));

  // Brand detail pages — both jewelry and bridal
  const { getAllBrandRecords } = await import("@/lib/brand-detail");
  const brandEntries: MetadataRoute.Sitemap = getAllBrandRecords().map((b) => ({
    url: `${base}/learn/brand/${b.slug}`,
    lastModified: now,
    changeFrequency: "monthly" as const,
    priority: 0.5,
  }));

  // Dress style result pages
  const { DRESS_ARCHETYPES } = await import("@/lib/dress-styles");
  const dressEntries: MetadataRoute.Sitemap = [
    { url: `${base}/dress-style`, lastModified: now, changeFrequency: "monthly" as const, priority: 0.7 },
    ...Object.keys(DRESS_ARCHETYPES).map((k) => ({
      url: `${base}/dress-style/result/${k}`,
      lastModified: now,
      changeFrequency: "monthly" as const,
      priority: 0.5,
    })),
  ];

  // Floral style result pages
  const { FLORAL_ARCHETYPES } = await import("@/lib/floral-styles");
  const floralEntries: MetadataRoute.Sitemap = [
    { url: `${base}/floral-style`, lastModified: now, changeFrequency: "monthly" as const, priority: 0.7 },
    ...Object.keys(FLORAL_ARCHETYPES).map((k) => ({
      url: `${base}/floral-style/result/${k}`,
      lastModified: now,
      changeFrequency: "monthly" as const,
      priority: 0.5,
    })),
  ];

  // Share-story page (story submission form)
  const shareStoryEntries: MetadataRoute.Sitemap = [
    { url: `${base}/share-story`, lastModified: now, changeFrequency: "monthly" as const, priority: 0.5 },
  ];

  // Vendor detail pages — publicly accessible
  let vendorEntries: MetadataRoute.Sitemap = [];
  try {
    const vendors = await prisma.vendor.findMany({
      select: { id: true, createdAt: true },
      orderBy: { createdAt: "desc" },
      take: 2000,
    });
    vendorEntries = vendors.map((v) => ({
      url: `${base}/vendors/${v.id}`,
      lastModified: v.createdAt,
      changeFrequency: "monthly" as const,
      priority: 0.4,
    }));
  } catch {
    // DB unreachable during build — fall back to just static
  }

  return [...staticEntries, ...shapeEntries, ...brandEntries, ...dressEntries, ...floralEntries, ...shareStoryEntries, ...vendorEntries];
}
