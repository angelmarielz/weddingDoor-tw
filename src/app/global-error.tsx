"use client";

import * as Sentry from "@sentry/nextjs";
import { useEffect } from "react";

export default function GlobalError({
  error,
}: {
  error: Error & { digest?: string };
}) {
  useEffect(() => {
    Sentry.captureException(error);
  }, [error]);

  return (
    <html lang="zh-Hant-TW">
      <body>
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            minHeight: "100vh",
            padding: "2rem",
            fontFamily: "system-ui, -apple-system, sans-serif",
            background: "#fbf6f1",
            color: "#1f1416",
            textAlign: "center",
          }}
        >
          <div
            style={{
              width: "56px",
              height: "56px",
              borderRadius: "14px",
              background: "linear-gradient(135deg, #c44569 0%, #a23a4a 100%)",
              color: "#fff",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: "32px",
              fontWeight: 700,
              marginBottom: "1.5rem",
            }}
          >
            囍
          </div>
          <h1 style={{ fontSize: "1.5rem", marginBottom: "0.5rem" }}>
            這頁出了點意外
          </h1>
          <p style={{ color: "#7a6a73", fontSize: "0.95rem", maxWidth: "28rem", marginBottom: "1.5rem" }}>
            我們已經自動收到通知並會盡快修復。可以先重新整理試試，或回到首頁。
          </p>
          <div style={{ display: "flex", gap: "0.75rem" }}>
            <button
              type="button"
              onClick={() => window.location.reload()}
              style={{
                padding: "0.5rem 1rem",
                borderRadius: "0.375rem",
                background: "#c44569",
                color: "#fff",
                border: "none",
                cursor: "pointer",
                fontSize: "0.875rem",
              }}
            >
              重新整理
            </button>
            <a
              href="/"
              style={{
                padding: "0.5rem 1rem",
                borderRadius: "0.375rem",
                background: "#fff",
                color: "#1f1416",
                border: "1px solid #e2dad3",
                textDecoration: "none",
                fontSize: "0.875rem",
              }}
            >
              回首頁
            </a>
          </div>
        </div>
      </body>
    </html>
  );
}
