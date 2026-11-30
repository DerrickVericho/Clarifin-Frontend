import * as Sentry from "@sentry/nextjs";

import { sentryOptions } from "@/sentry-options";

Sentry.init({
  ...sentryOptions,

  // Events go to a same-origin path the server forwards to Sentry, where ad-blockers don't drop them.
  tunnel: true,

  // Web Vitals for 10% of page loads; sentryOptions keeps trace headers off API calls.
  tracesSampleRate: 0.1,

  // A replay only for sessions with an error. Masking is set explicitly so an upstream default cannot unmask it.
  replaysSessionSampleRate: 0,
  replaysOnErrorSampleRate: 1,
  integrations: [
    Sentry.replayIntegration({
      maskAllText: true,
      maskAllInputs: true,
      blockAllMedia: true,
    }),
  ],
});
