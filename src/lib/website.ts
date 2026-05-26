import { prisma } from "@/lib/db";
import type { Prisma } from "@prisma/client";

/* ============================================================
   公開婚禮網站 — 內容資料模型
   每一頁都存在 WebsitePage.content (Json) 裡，下面定義各頁面的 schema。
   ============================================================ */

export interface HomeContent {
  intro?: string;             // 主標下方的歡迎語
  ctaText?: string;           // 主要按鈕文字
  showCountdown?: boolean;    // 是否顯示婚禮日倒數
}

export interface StoryChapter {
  id: string;                 // local nanoid for ordering
  title: string;
  body: string;               // 純文字 / 換行 / 簡單 markdown
  photoUrl?: string;
}

export interface StoryContent {
  lead?: string;              // 開場語
  chapters?: StoryChapter[];
}

export interface InfoEventNote {
  type: "ENGAGEMENT" | "WEDDING" | "TEA" | "RETURN" | "OTHER";
  notes?: string;             // 額外備註（會在公開頁顯示）
}

export interface InfoContent {
  intro?: string;
  events?: InfoEventNote[];
}

export interface LocationContent {
  mapEmbedUrl?: string;       // Google Maps iframe / 連結
  parking?: string;
  transit?: string;
  customNotes?: string;
}

export interface AlbumPhoto {
  id: string;
  url: string;
  caption?: string;
}

export interface AlbumContent {
  intro?: string;
  photos?: AlbumPhoto[];
}

export interface RsvpContent {
  intro?: string;             // 顯示在尋找邀請函表單上方
  closingNote?: string;
}

export interface GuestbookContent {
  intro?: string;             // 顯示在留言區上方
  closeAfterDate?: string;    // ISO date — 之後不再接受新留言
}

export type PageKey =
  | "home"
  | "story"
  | "info"
  | "rsvp"
  | "location"
  | "album"
  | "guestbook";

export const PAGE_LABELS: Record<PageKey, string> = {
  home: "首頁",
  story: "新人故事",
  info: "婚禮資訊",
  location: "地點與交通",
  rsvp: "線上回函",
  album: "相簿",
  guestbook: "留言板",
};

export const PUBLIC_PAGE_ORDER: PageKey[] = [
  "home",
  "story",
  "info",
  "location",
  "album",
  "rsvp",
  "guestbook",
];

/* ============================================================ */

export async function listWebsitePages(projectId: string) {
  return prisma.websitePage.findMany({
    where: { projectId },
    orderBy: { sortOrder: "asc" },
  });
}

export async function getWebsitePage(projectId: string, pageKey: string) {
  return prisma.websitePage.findUnique({
    where: { projectId_pageKey: { projectId, pageKey } },
  });
}

export async function upsertWebsitePage(
  projectId: string,
  pageKey: PageKey,
  data: { title?: string; content?: Prisma.InputJsonValue; isPublic?: boolean },
) {
  const existing = await prisma.websitePage.findUnique({
    where: { projectId_pageKey: { projectId, pageKey } },
  });
  if (existing) {
    return prisma.websitePage.update({
      where: { id: existing.id },
      data: {
        ...(data.title !== undefined && { title: data.title.trim() }),
        ...(data.content !== undefined && { content: data.content }),
        ...(data.isPublic !== undefined && { isPublic: data.isPublic }),
      },
    });
  }
  return prisma.websitePage.create({
    data: {
      projectId,
      pageKey,
      title: data.title ?? PAGE_LABELS[pageKey],
      content: data.content ?? {},
      isPublic: data.isPublic ?? true,
    },
  });
}

/* ============================================================
   Public-side helpers — fetch everything needed for /w/[slug]
   ============================================================ */

export async function getPublicWebsite(slug: string) {
  const project = await prisma.project.findUnique({
    where: { slug },
    include: {
      events: { orderBy: { date: "asc" } },
      websitePages: { orderBy: { sortOrder: "asc" } },
      photos: { where: { isPublic: true }, orderBy: { createdAt: "desc" } },
    },
  });
  if (!project) return null;
  const pages: Partial<Record<PageKey, { title: string; content: unknown; isPublic: boolean }>> = {};
  for (const p of project.websitePages) {
    pages[p.pageKey as PageKey] = {
      title: p.title,
      content: p.content,
      isPublic: p.isPublic,
    };
  }
  return { project, pages };
}

/* ============================================================
   Theme & color helpers — used by both editor preview and public site
   ============================================================ */

export const PRESET_THEMES: { name: string; color: string; label: string }[] = [
  { name: "rouge",   color: "#d3577a", label: "玫瑰粉（預設）" },
  { name: "plum",    color: "#8a4d96", label: "羅蘭紫" },
  { name: "wine",    color: "#7a2a3a", label: "酒紅" },
  { name: "rose",    color: "#c46b7e", label: "胭脂玫瑰" },
  { name: "blush",   color: "#e1859b", label: "粉嫩" },
  { name: "sand",    color: "#b48f4a", label: "燙金" },
  { name: "olive",   color: "#7a8551", label: "橄欖綠" },
  { name: "sage",    color: "#4a8d72", label: "翠玉綠" },
  { name: "ocean",   color: "#3a6b87", label: "海洋藍" },
  { name: "ink",     color: "#2a2329", label: "墨黑" },
];

export type ThemeStyle = "classic" | "modern" | "garden";

export const THEME_STYLES: {
  name: ThemeStyle;
  label: string;
  description: string;
}[] = [
  {
    name: "classic",
    label: "經典",
    description: "傳統喜帖風格・米白紙底・囍字標誌・菱形分隔",
  },
  {
    name: "modern",
    label: "簡約",
    description: "極簡無襯線・純白背景・細線裝飾・大量留白",
  },
  {
    name: "garden",
    label: "花園",
    description: "柔和翠玉・愛心點綴・更親近自然的婚禮感",
  },
];

export function isThemeStyle(v: unknown): v is ThemeStyle {
  return v === "classic" || v === "modern" || v === "garden";
}
