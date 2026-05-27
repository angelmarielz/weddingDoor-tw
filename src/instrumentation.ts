/**
 * Next.js instrumentation hook — runs once on server start (Node and Edge).
 * We initialise Sentry here so server-side errors get reported.
 *
 * DSN is read from env var SENTRY_DSN. If not set, Sentry quietly no-ops.
 */

import * as Sentry from "@sentry/nextjs";

const DSN =
  process.env.SENTRY_DSN ||
  process.env.NEXT_PUBLIC_SENTRY_DSN ||
  "";

export async function register() {
  if (!DSN) return;

  if (process.env.NEXT_RUNTIME === "nodejs") {
    Sentry.init({
      dsn: DSN,
      tracesSampleRate: 1.0,
      debug: false,
      environment: process.env.VERCEL_ENV || process.env.NODE_ENV,
    });
  }

  if (process.env.NEXT_RUNTIME === "edge") {
    Sentry.init({
      dsn: DSN,
      tracesSampleRate: 1.0,
      debug: false,
      environment: process.env.VERCEL_ENV || process.env.NODE_ENV,
    });
  }
}

export const onRequestError = Sentry.captureRequestError;

