/**
 * Client-side Sentry initialisation. Next 15+ picks this up automatically
 * (filename convention: instrumentation-client.ts at the project root or src/).
 */

import * as Sentry from "@sentry/nextjs";

const DSN =
  process.env.NEXT_PUBLIC_SENTRY_DSN ||
  // Fallback for the very first deploy — env var overrides if set.
  "https://5287190eea662c10aabe5414a67bdee0@o4511460082384896.ingest.us.sentry.io/4511460084809728";

Sentry.init({
  dsn: DSN,

  // Adjust sampling rates to control quota usage on the free tier.
  // 1.0 = capture 100% of errors / spans. Free tier is 5k errors/month so
  // for a tiny app we can stay at 1.0; lower if you start hitting limits.
  tracesSampleRate: 1.0,
  replaysOnErrorSampleRate: 1.0,
  replaysSessionSampleRate: 0.1,

  // Disable in dev to keep local logs clean. Toggle to true if debugging.
  debug: false,

  // Tag every event with environment so you can filter prod vs preview.
  environment: process.env.NEXT_PUBLIC_VERCEL_ENV || process.env.NODE_ENV,

  integrations: [
    Sentry.replayIntegration({
      maskAllText: true,
      blockAllMedia: true,
    }),
  ],
});

export const onRouterTransitionStart = Sentry.captureRouterTransitionStart;
