import type * as Sentry from "@sentry/nextjs";

// Request data that may identify a person is never sent; the deny terms match Sentry's list.
const PERSONAL_KEYS = { deny: ["forwarded", "-ip", "remote-", "via", "-user"] };

export const sentryOptions = {
  dsn: process.env.NEXT_PUBLIC_SENTRY_DSN,
  environment: process.env.NODE_ENV,

  // No trace headers until tracing is decided with the backend: the browser would add them to /api calls,
  // and the server to the /api requests the dev rewrite forwards.
  tracePropagationTargets: [],

  dataCollection: {
    userInfo: false,
    cookies: false,
    httpHeaders: { request: PERSONAL_KEYS, response: PERSONAL_KEYS },
    httpBodies: [],
    urlQueryParams: PERSONAL_KEYS,
    genAI: { inputs: false, outputs: false },
    databaseQueryData: false,
    queues: false,
    graphQL: { document: false, variables: false },
  },
} satisfies Parameters<typeof Sentry.init>[0];
