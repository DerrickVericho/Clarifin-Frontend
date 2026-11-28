import * as Sentry from "@sentry/nextjs";
import { delay } from "msw";
import { http } from "msw/http";
import { beforeEach, expect, it, vi } from "vitest";

import { meKey } from "./auth";
import { ApiError, api } from "./client";
import { errorResponse, server } from "./mock-server";
import { makeQueryClient } from "./query-client";

vi.mock("@sentry/nextjs", () => ({ captureException: vi.fn() }));

beforeEach(() => vi.clearAllMocks());

// Answer /api/v1/x with one failure and count how often it is called.
function failWith(response: () => Response): { calls: number } {
  const counter = { calls: 0 };
  server.use(
    http.get("/api/v1/x", () => {
      counter.calls += 1;
      return response();
    }),
  );
  return counter;
}

// Fetch /api/v1/x through the client and swallow the failure.
async function fetchX(
  client: ReturnType<typeof makeQueryClient>,
  options: { retry?: false; retryDelay?: number } = {},
): Promise<void> {
  await client
    .fetchQuery({
      queryKey: ["x"],
      queryFn: () => api("/api/v1/x"),
      ...options,
    })
    .catch(() => undefined);
}

it("does not retry a 4xx", async () => {
  const counter = failWith(() =>
    errorResponse(404, "NOT_FOUND", "No such filing"),
  );

  await fetchX(makeQueryClient(), { retryDelay: 0 });

  expect(counter.calls).toBe(1);
});

it("retries a 5xx three times", async () => {
  const counter = failWith(() =>
    errorResponse(503, "SERVICE_UNAVAILABLE", "Try later"),
  );

  await fetchX(makeQueryClient(), { retryDelay: 0 });

  expect(counter.calls).toBe(4);
});

it("does not retry a timeout", async () => {
  let calls = 0;
  server.use(
    http.get("/api/v1/x", () => {
      calls += 1;
      return delay("infinite");
    }),
  );

  await makeQueryClient()
    .fetchQuery({
      queryKey: ["x"],
      queryFn: () => api("/api/v1/x", { timeoutMs: 10 }),
      retryDelay: 0,
    })
    .catch(() => undefined);

  expect(calls).toBe(1);
});

it("reports a 5xx with its request ID", async () => {
  failWith(() => errorResponse(500, "INTERNAL_ERROR", "Boom", "req-5"));

  await fetchX(makeQueryClient(), { retry: false });

  expect(Sentry.captureException).toHaveBeenCalledWith(expect.any(ApiError), {
    tags: { request_id: "req-5" },
  });
});

it("does not report a 4xx", async () => {
  failWith(() => errorResponse(403, "FORBIDDEN", "Not allowed"));

  await fetchX(makeQueryClient());

  expect(Sentry.captureException).not.toHaveBeenCalled();
});

it("signs the header out when another endpoint answers 401", async () => {
  const client = makeQueryClient();
  client.setQueryData(meKey, {
    email: "analyst@example.com",
    role: "uploader",
  });
  failWith(() =>
    errorResponse(401, "UNAUTHENTICATED", "Missing or invalid credentials"),
  );

  await fetchX(client);

  expect(client.getQueryData(meKey)).toBeNull();
  expect(Sentry.captureException).not.toHaveBeenCalled();
});
