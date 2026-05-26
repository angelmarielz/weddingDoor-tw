import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { GuestUploadClient } from "./guest-upload-client";

export const metadata = {
  title: "上傳婚禮照片",
  robots: { index: false, follow: false },
};

interface PageProps {
  params: Promise<{ uploadToken: string }>;
}

export default async function GuestUploadPage({ params }: PageProps) {
  const { uploadToken } = await params;
  const project = await prisma.project.findUnique({
    where: { guestUploadToken: uploadToken },
    select: {
      id: true,
      partnerAName: true,
      partnerBName: true,
      themeColor: true,
      coverPhoto: true,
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
      <div className="min-h-screen flex items-center justify-center px-4 bg-paper">
        <div className="text-center max-w-md">
          <div className="text-3xl mb-3" style={{ color: themeColor }}>
            囍
          </div>
          <h1 className="font-serif text-2xl mb-3">{coupleLabel}</h1>
          <p className="text-ink-soft">
            這個上傳連結目前已關閉。
            <br />
            如果你想分享照片，請直接聯絡新人。
          </p>
        </div>
      </div>
    );
  }

  return (
    <div
      className="min-h-screen px-4 py-10 sm:py-16"
      style={{
        background: project.coverPhoto
          ? `linear-gradient(180deg, rgba(251,248,244,0.6) 0%, rgba(251,248,244,0.95) 100%), url("${project.coverPhoto}") center / cover no-repeat`
          : `radial-gradient(at 20% 0%, ${themeColor}22, transparent 50%), radial-gradient(at 80% 100%, ${themeColor}1a, transparent 55%), #fbf8f4`,
      }}
    >
      <div className="max-w-xl mx-auto">
        <div className="text-center mb-8">
          <div className="text-3xl mb-3" style={{ color: themeColor }} aria-hidden>
            囍
          </div>
          <p
            className="text-[10px] sm:text-xs uppercase tracking-[0.45em] mb-3"
            style={{ color: themeColor }}
          >
            Share Your Photos
          </p>
          <h1 className="font-serif text-3xl sm:text-[2.4rem] mb-2">{coupleLabel}</h1>
          <p className="text-ink-soft text-sm leading-relaxed">
            謝謝你的祝福！把這場婚禮你拍到的照片上傳給我們，
            我們會留下這些珍貴的瞬間。
          </p>
        </div>

        <GuestUploadClient uploadToken={uploadToken} accent={themeColor} />

        <p className="text-center text-xs text-ink-mute mt-8">
          照片會先進入新人的待審核區，由新人決定是否要顯示在公開相簿上。
        </p>
      </div>
    </div>
  );
}
