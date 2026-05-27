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
// Sentry wraps the whole thing on top so it can hook into both server/edge bundles.
async function buildConfig(): Promise<NextConfig> {
  if (process.env.NODE_ENV !== "production") {
    return nextConfig;
  }

  const { default: withSerwistInit } = await import("@serwist/next");
  const { withSentryConfig } = await import("@sentry/nextjs");

  const withSerwist = withSerwistInit({
    swSrc: "src/app/sw.ts",
    swDest: "public/sw.js",
    cacheOnNavigation: true,
    reloadOnOnline: true,
  });

  return withSentryConfig(withSerwist(nextConfig), {
    // SENTRY_AUTH_TOKEN is set in Vercel and lets the build upload sourcemaps.
    // Without it, Sentry still captures errors but stack traces are minified.
    silent: !process.env.CI,
    org: "angelmarielz",
    project: "weddingdoor-tw",
    widenClientFileUpload: true,
    disableLogger: true,
    automaticVercelMonitors: true,
  });
}

export default buildConfig();



