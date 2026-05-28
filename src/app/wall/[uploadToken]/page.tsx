import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { WallView } from "./wall-view";

/**
 * /wall/[uploadToken] — 即時照片牆
 *
 * 公開可讀路由 — 使用 guestUploadToken（已經是公開分享的 token）。
 * 婚禮會場可以開在大螢幕 / iPad / 投影上，每 10 秒自動更新最新賓客上傳照片。
 *
 * 顯示策略：
 * - 只在 guestUploadEnabled 為 true 時顯示（和上傳功能同步開關）
 * - 顯示所有上傳照片（不需要 isPublic — 會場螢幕的隱私風險低）
 * - 最新 36 張，每 10 秒 revalidate
 */

export const metadata = {
  title: "婚禮即時照片牆",
  robots: { index: false, follow: false },
};

// Revalidate every 10 seconds — near real-time without hammering the DB
export const revalidate = 10;

interface PageProps {
  params: Promise<{ uploadToken: string }>;
}

export default async function PhotoWallPage({ params }: PageProps) {
  const { uploadToken } = await params;

  const project = await prisma.project.findUnique({
    where: { guestUploadToken: uploadToken },
    select: {
      id: true,
      partnerAName: true,
      partnerBName: true,
      themeColor: true,
      guestUploadEnabled: true,
    },
  });

  if (!project) notFound();

  const themeColor = project.themeColor ?? "#d3577a";
  const coupleA = project.partnerAName ?? "";
  const coupleB = project.partnerBName ?? "";
  const coupleLabel =
    [coupleA, coupleB].filter(Boolean).join(" & ") || "新人";

  if (!project.guestUploadEnabled) {
    return (
      <div className="min-h-screen flex items-center justify-center px-6 bg-paper">
        <div className="text-center max-w-md">
          <div className="text-4xl mb-4" style={{ color: themeColor }}>
            囍
          </div>
          <h1 className="font-serif text-3xl mb-3">{coupleLabel}</h1>
          <p className="text-ink-soft">
            照片牆目前未啟用。請先在後台開啟「賓客上傳」。
          </p>
        </div>
      </div>
    );
  }

  const photos = await prisma.photo.findMany({
    where: { projectId: project.id },
    orderBy: { createdAt: "desc" },
    take: 36,
    select: {
      id: true,
      url: true,
      thumbUrl: true,
      caption: true,
      uploadedBy: true,
      createdAt: true,
    },
  });

  // Build absolute upload URL for QR scanning (used by venue display)
  const origin = process.env.NEXT_PUBLIC_SITE_URL || "";
  const uploadUrl = `${origin}/upload/${uploadToken}`;

  return (
    <WallView
      coupleLabel={coupleLabel}
      themeColor={themeColor}
      photos={photos.map((p) => ({
        id: p.id,
        url: p.thumbUrl ?? p.url,
        caption: p.caption,
        uploadedBy: p.uploadedBy,
        createdAt: p.createdAt.toISOString(),
      }))}
      uploadUrl={uploadUrl}
    />
  );
}
