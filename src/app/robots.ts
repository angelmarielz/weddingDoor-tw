import type { MetadataRoute } from "next";

function baseUrl() {
  return process.env.NEXT_PUBLIC_SITE_URL || "https://example.tw";
}

export default function robots(): MetadataRoute.Robots {
  const base = baseUrl();
  return {
    rules: [
      {
        userAgent: "*",
        allow: ["/"],
        // Block private / per-user / per-token paths from search engines.
        disallow: [
          "/p/",         // project editor (edit token holders only)
          "/api/",       // server actions / API
          "/r/",         // RSVP forms (per-guest token)
          "/invite/",    // personal invitation pages
          "/upload/",    // guest photo upload (per-guest token)
          "/w/",         // public wedding sites — owners should opt into discoverability themselves
          "/projects",   // user account dashboard
          "/login",
          "/register",
          "/offline",
        ],
      },
    ],
    sitemap: `${base}/sitemap.xml`,
    host: base,
  };
}
