import * as Sentry from "@sentry/nextjs";

import { sentryOptions } from "@/sentry-options";

// Starts Sentry in the Node.js server; nothing in this app runs on the edge runtime.
export async function register(): Promise<void> {
  if (process.env.NEXT_RUNTIME !== "nodejs") {
    return;
  }

  Sentry.init(sentryOptions);
}

// Reports errors thrown while Next.js renders a page or handles a request.
export const onRequestError = Sentry.captureRequestError;
