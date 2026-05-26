import { notFound } from "next/navigation";
import { findProjectByEditToken } from "@/lib/project";
import { listPhotos, photoStats } from "@/lib/photos";
import { storageStatus } from "@/lib/storage";
import { prisma } from "@/lib/db";
import { PhotoGallery } from "./photo-gallery";
import { UploadZone } from "@/components/photos/upload-zone";
import { GuestUploadShare } from "./guest-upload-share";

export const metadata = { title: "婚禮相簿" };

interface PageProps {
  params: Promise<{ token: string }>;
}

export default async function PhotosPage({ params }: PageProps) {
  const { token } = await params;
  const project = await findProjectByEditToken(token);
  if (!project) notFound();

  const [photos, stats, fullProject] = await Promise.all([
    listPhotos(project.id),
    photoStats(project.id),
    prisma.project.findUnique({
      where: { id: project.id },
      select: { guestUploadEnabled: true, guestUploadToken: true },
    }),
  ]);
  const storage = storageStatus();
  const pendingGuestUploads = photos.filter(
    (p) => !p.isPublic && p.uploadedBy,
  ).length;

  return (
    <div className="space-y-6">
      <header>
        <span className="pill pill-gold mb-3">婚禮相簿</span>
        <h1 className="font-serif text-3xl sm:text-[2.2rem] mt-1">
          {stats.total} 張照片
        </h1>
        <p className="text-ink-soft text-sm mt-2 max-w-2xl">
          專案的內部相簿，可以收進婚紗照、求婚紀念、訂婚活動的照片。
          標為「公開」的照片會出現在賓客看到的婚禮網站上。
          {stats.publicCount > 0 && (
            <> 目前公開 <strong>{stats.publicCount}</strong> 張。</>
          )}
          {pendingGuestUploads > 0 && (
            <>
              {" "}
              <span className="text-rouge">
                有 {pendingGuestUploads} 張賓客上傳的照片等你審核。
              </span>
            </>
          )}
        </p>
      </header>

      <GuestUploadShare
        token={token}
        initialEnabled={fullProject?.guestUploadEnabled ?? false}
        initialUploadToken={fullProject?.guestUploadToken ?? null}
      />

      <UploadZone
        token={token}
        storageMode={storage.mode}
        maxSizeMB={storage.maxSizeMB}
      />

      <PhotoGallery token={token} photos={photos} />
    </div>
  );
}
