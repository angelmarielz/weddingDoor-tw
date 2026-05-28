"use client";

import { useEffect, useState } from "react";

interface WallPhoto {
  id: string;
  url: string;
  caption: string | null;
  uploadedBy: string | null;
  createdAt: string;
}

/**
 * 大螢幕照片牆 view
 * - 全螢幕黑底 (適合會場投影 / 大螢幕)
 * - 漂亮的 masonry-style 排列
 * - 每 12 秒自動 refresh 頁面（透過 location.reload，搭配 server-side revalidate=10）
 * - 右下角 QR code + 上傳指示
 * - 「最新」一張用大圖呈現
 */
export function WallView({
  coupleLabel,
  themeColor,
  photos,
  uploadUrl,
}: {
  coupleLabel: string;
  themeColor: string;
  photos: WallPhoto[];
  uploadUrl: string;
}) {
  const [tick, setTick] = useState(0);

  // Auto-refresh: re-fetch the page every 12 seconds.
  // Combined with server revalidate=10, this gives ~10-12s latency.
  useEffect(() => {
    const id = setInterval(() => {
      // Soft refresh — server component re-renders with new data
      window.location.reload();
    }, 12_000);
    return () => clearInterval(id);
  }, []);

  // Animation tick for subtle pulse on the empty-state hint
  useEffect(() => {
    const id = setInterval(() => setTick((t) => t + 1), 1500);
    return () => clearInterval(id);
  }, []);

  // Empty state — show big QR + upload hint
  if (photos.length === 0) {
    return (
      <div
        className="min-h-screen flex flex-col items-center justify-center px-8 text-center"
        style={{
          background: `radial-gradient(at 20% 0%, ${themeColor}33, transparent 50%), radial-gradient(at 80% 100%, ${themeColor}22, transparent 55%), #0d0a0e`,
        }}
      >
        <div
          className="text-6xl mb-6 opacity-80"
          style={{ color: themeColor }}
          aria-hidden
        >
          囍
        </div>
        <h1 className="font-serif text-5xl text-white mb-4">{coupleLabel}</h1>
        <p
          className={
            "text-xl text-white/70 mb-12 transition-opacity duration-1000 " +
            (tick % 2 === 0 ? "opacity-100" : "opacity-60")
          }
        >
          掃描下方 QR Code 上傳你拍到的照片
        </p>
        <QrCodeBlock url={uploadUrl} themeColor={themeColor} large />
        <p className="text-xs text-white/40 mt-8">{uploadUrl}</p>
      </div>
    );
  }

  // Main wall: latest photo big, rest in masonry grid
  const [latest, ...rest] = photos;

  return (
    <div
      className="min-h-screen px-4 sm:px-8 py-6 sm:py-8"
      style={{
        background: `radial-gradient(at 20% 0%, ${themeColor}22, transparent 50%), #0a0809`,
      }}
    >
      {/* Header bar */}
      <header className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <span className="text-2xl" style={{ color: themeColor }} aria-hidden>
            囍
          </span>
          <h1 className="font-serif text-2xl sm:text-3xl text-white">
            {coupleLabel}
          </h1>
        </div>
        <div className="flex items-center gap-2 text-xs text-white/50">
          <span
            className="inline-block w-2 h-2 rounded-full animate-pulse"
            style={{ backgroundColor: themeColor }}
            aria-hidden
          />
          即時更新中 · {photos.length} 張照片
        </div>
      </header>

      {/* Hero: latest photo */}
      {latest && (
        <div className="grid lg:grid-cols-[2fr_1fr] gap-4 mb-4">
          <figure className="relative aspect-video lg:aspect-[4/3] rounded-xl overflow-hidden ring-1 ring-white/10 shadow-2xl bg-black/40">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={latest.url}
              alt={latest.caption ?? "婚禮照片"}
              className="w-full h-full object-cover"
              loading="eager"
            />
            <figcaption className="absolute bottom-0 left-0 right-0 px-4 py-3 bg-gradient-to-t from-black/80 to-transparent">
              <div className="text-white text-sm">
                {latest.uploadedBy ? (
                  <span>
                    <span className="opacity-60">來自</span>{" "}
                    <strong>{latest.uploadedBy}</strong>
                  </span>
                ) : (
                  <span className="opacity-60">最新上傳</span>
                )}
              </div>
              {latest.caption && (
                <div className="text-white/80 text-xs mt-0.5">
                  {latest.caption}
                </div>
              )}
            </figcaption>
          </figure>

          {/* QR sidebar */}
          <div className="bg-white/5 backdrop-blur-sm rounded-xl p-6 ring-1 ring-white/10 flex flex-col items-center justify-center">
            <p
              className="text-xs uppercase tracking-[0.3em] mb-3"
              style={{ color: themeColor }}
            >
              Scan to Upload
            </p>
            <p className="text-white text-sm mb-4 text-center">
              掃描分享你拍到的照片
            </p>
            <QrCodeBlock url={uploadUrl} themeColor={themeColor} />
          </div>
        </div>
      )}

      {/* Grid of remaining photos */}
      {rest.length > 0 && (
        <div className="grid grid-cols-3 sm:grid-cols-4 lg:grid-cols-6 gap-2 sm:gap-3">
          {rest.map((p) => (
            <figure
              key={p.id}
              className="relative aspect-square rounded-lg overflow-hidden ring-1 ring-white/10 bg-black/40"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={p.url}
                alt={p.caption ?? "婚禮照片"}
                className="w-full h-full object-cover"
                loading="lazy"
              />
              {p.uploadedBy && (
                <figcaption className="absolute bottom-0 left-0 right-0 px-2 py-1 bg-gradient-to-t from-black/70 to-transparent text-[10px] text-white truncate">
                  {p.uploadedBy}
                </figcaption>
              )}
            </figure>
          ))}
        </div>
      )}

      {/* Footer hint when there are photos but few */}
      {photos.length < 8 && (
        <p className="text-center text-xs text-white/40 mt-8">
          照片牆每 10 秒自動更新 · 賓客可掃 QR 隨時上傳
        </p>
      )}
    </div>
  );
}

/**
 * Render a QR code as an SVG via the qrserver.com public endpoint.
 * Falls back to plain link text if URL is empty (e.g. local dev without NEXT_PUBLIC_SITE_URL).
 */
function QrCodeBlock({
  url,
  themeColor,
  large,
}: {
  url: string;
  themeColor: string;
  large?: boolean;
}) {
  const size = large ? 280 : 160;
  if (!url || !url.startsWith("http")) {
    // Fallback — show coloured square + URL text
    return (
      <div
        className="flex items-center justify-center rounded-md bg-white text-[10px] text-ink p-3 text-center break-all"
        style={{ width: size, height: size }}
      >
        {url || "尚未設定上傳網址"}
      </div>
    );
  }
  const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=${size}x${size}&data=${encodeURIComponent(url)}&color=0a0809&bgcolor=ffffff`;
  return (
    <div
      className="rounded-md bg-white p-2 ring-2"
      style={{
        width: size + 16,
        height: size + 16,
        // ringColor as inline border
        borderColor: themeColor,
      }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={qrUrl}
        alt="掃碼上傳照片"
        width={size}
        height={size}
        className="block"
      />
    </div>
  );
}
