import { ImageResponse } from "next/og";

export const runtime = "edge";
export const alt = "WeddingDoor — 為你推開婚禮的那扇門";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          background:
            "linear-gradient(135deg, #fbf6f1 0%, #fde7e3 35%, #f8e1ea 100%)",
          fontFamily: "serif",
          position: "relative",
          padding: 80,
        }}
      >
        {/* Decorative blobs */}
        <div
          style={{
            position: "absolute",
            top: -100,
            right: -100,
            width: 360,
            height: 360,
            borderRadius: 9999,
            background: "rgba(196, 69, 105, 0.18)",
            filter: "blur(40px)",
          }}
        />
        <div
          style={{
            position: "absolute",
            bottom: -120,
            left: -80,
            width: 320,
            height: 320,
            borderRadius: 9999,
            background: "rgba(138, 77, 150, 0.14)",
            filter: "blur(40px)",
          }}
        />

        {/* Inner card */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            zIndex: 1,
            gap: 24,
          }}
        >
          {/* Logo */}
          <div
            style={{
              width: 120,
              height: 120,
              borderRadius: 28,
              background: "linear-gradient(135deg, #c44569 0%, #a23a4a 100%)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: "#fff",
              fontSize: 84,
              fontWeight: 700,
              fontFamily: "serif",
              boxShadow: "0 16px 40px rgba(196, 69, 105, 0.35)",
            }}
          >
            囍
          </div>

          {/* Brand name */}
          <div
            style={{
              fontSize: 88,
              fontWeight: 700,
              color: "#1f1416",
              letterSpacing: 2,
              marginTop: 8,
            }}
          >
            WeddingDoor
          </div>

          {/* Tagline */}
          <div
            style={{
              fontSize: 38,
              color: "#a23a4a",
              letterSpacing: 4,
              marginTop: -8,
            }}
          >
            為你推開婚禮的那扇門
          </div>

          {/* Sub */}
          <div
            style={{
              fontSize: 22,
              color: "#7a6a73",
              marginTop: 24,
              maxWidth: 700,
              textAlign: "center",
              lineHeight: 1.5,
            }}
          >
            免註冊・免費・線上即時協作的台灣婚禮籌備平台
          </div>

          {/* Bottom decorative line */}
          <div
            style={{
              marginTop: 40,
              display: "flex",
              alignItems: "center",
              gap: 16,
              fontSize: 20,
              color: "#c44569",
              opacity: 0.7,
            }}
          >
            <span>✦</span>
            <span style={{ letterSpacing: 6 }}>訂婚 ・ 結婚 ・ 紅包 ・ 圓桌</span>
            <span>✦</span>
          </div>
        </div>
      </div>
    ),
    size,
  );
}
