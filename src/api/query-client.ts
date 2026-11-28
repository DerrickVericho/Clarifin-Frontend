import * as Sentry from "@sentry/nextjs";
import { MutationCache, QueryCache, QueryClient } from "@tanstack/react-query";

import { meKey } from "./auth";
import { ApiError } from "./client";

function isClientError(error: Error): boolean {
  return error instanceof ApiError && error.status >= 400 && error.status < 500;
}

// The server-state cache: a 401 anywhere signs the header out, and failures we must fix reach Sentry.
export function makeQueryClient(): QueryClient {
  const onError = (error: Error): void => {
    if (error instanceof ApiError && error.status === 401) {
      client.setQueryData(meKey, null);
      return;
    }
    if (isClientError(error)) {
      return;
    }

    const requestId = error instanceof ApiError ? error.requestId : undefined;
    Sentry.captureException(error, {
      tags: requestId ? { request_id: requestId } : undefined,
    });
  };

  const client = new QueryClient({
    queryCache: new QueryCache({ onError }),
    mutationCache: new MutationCache({ onError }),
    defaultOptions: {
      queries: {
        // A 4xx will fail the same way again and a timeout has already waited long enough;
        // anything else may be passing.
        retry: (failureCount, error) =>
          !isClientError(error) &&
          !(error instanceof ApiError && error.code === "TIMEOUT") &&
          failureCount < 3,
      },
    },
  });
  return client;
}
