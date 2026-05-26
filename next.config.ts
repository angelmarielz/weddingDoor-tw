import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Allow loading external images (Unsplash background photo, etc.)
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "images.unsplash.com" },
    ],
  },
};

// Serwist injects a webpack config which conflicts with Turbopack in `next dev`.
// We only wrap for production builds so the dev experience stays untouched.
async function buildConfig(): Promise<NextConfig> {
  if (process.env.NODE_ENV !== "production") {
    return nextConfig;
  }
  const { default: withSerwistInit } = await import("@serwist/next");
  const withSerwist = withSerwistInit({
    swSrc: "src/app/sw.ts",
    swDest: "public/sw.js",
    cacheOnNavigation: true,
    reloadOnOnline: true,
  });
  return withSerwist(nextConfig);
}

export default buildConfig();


