import * as Sentry from "@sentry/nextjs";

import { sentryOptions } from "@/sentry-options";

// Starts Sentry in the Node.js server; nothing in this app runs on the edge runtime.
export async function register(): Promise<void> {
  if (process.env.NEXT_RUNTIME !== "nodejs") {
    return;
  }

  // Answers the browser's tunnel path before the app and forwards only envelopes for our own DSN.
  Sentry.init({
    ...sentryOptions,
    integrations: [Sentry.serveTunnelIntegration()],
  });
}

// Reports errors thrown while Next.js renders a page or handles a request.
export const onRequestError = Sentry.captureRequestError;
