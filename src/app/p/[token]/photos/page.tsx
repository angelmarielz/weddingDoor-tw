import { notFound } from "next/navigation";
import { findProjectByEditToken } from "@/lib/project";
import { listPhotos, photoStats } from "@/lib/photos";
import { storageStatus } from "@/lib/storage";
import { PhotoGallery } from "./photo-gallery";
import { UploadZone } from "@/components/photos/upload-zone";

export const metadata = { title: "婚禮相簿" };

interface PageProps {
  params: Promise<{ token: string }>;
}

export default async function PhotosPage({ params }: PageProps) {
  const { token } = await params;
  const project = await findProjectByEditToken(token);
  if (!project) notFound();

  const [photos, stats] = await Promise.all([
    listPhotos(project.id),
    photoStats(project.id),
  ]);
  const storage = storageStatus();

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
        </p>
      </header>

      <UploadZone
        token={token}
        storageMode={storage.mode}
        maxSizeMB={storage.maxSizeMB}
      />

      <PhotoGallery token={token} photos={photos} />
    </div>
  );
}
