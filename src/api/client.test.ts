import { delay } from "msw";
import { HttpResponse, http } from "msw/http";
import { expect, it } from "vitest";

import { ApiError, api, errorText } from "./client";
import { server } from "./mock-server";

// Call the API and return the ApiError it rejects with.
async function rejection(
  path: string,
  init: Parameters<typeof api>[1] = {},
): Promise<ApiError> {
  const error: unknown = await api(path, init).catch(
    (caught: unknown) => caught,
  );
  if (!(error instanceof ApiError)) {
    throw new Error(`expected an ApiError, got ${String(error)}`);
  }
  return error;
}

it("sends the CSRF header on writes only", async () => {
  const seen: (string | null)[] = [];
  server.use(
    http.all("/api/v1/x", ({ request }) => {
      seen.push(request.headers.get("x-clarifin-csrf"));
      return HttpResponse.json({});
    }),
  );

  await api("/api/v1/x");
  await api("/api/v1/x", { method: "POST" });

  expect(seen).toEqual([null, "1"]);
});

it("turns the error envelope into an ApiError", async () => {
  server.use(
    http.get("/api/v1/x", () =>
      HttpResponse.json(
        {
          error: {
            status_code: 400,
            code: "MISSING_DEI",
            message: "Package does not contain 1000000.html",
          },
        },
        { status: 400, headers: { "X-Request-ID": "req-1" } },
      ),
    ),
  );

  const { status, code, message, requestId } = await rejection("/api/v1/x");

  expect({ status, code, message, requestId }).toEqual({
    status: 400,
    code: "MISSING_DEI",
    message: "Package does not contain 1000000.html",
    requestId: "req-1",
  });
});

it("turns a non-JSON 502 into an ApiError without a request ID", async () => {
  server.use(
    http.get(
      "/api/v1/x",
      () =>
        new HttpResponse("<html>Bad Gateway</html>", {
          status: 502,
          headers: { "Content-Type": "text/html" },
        }),
    ),
  );

  const { status, code, requestId } = await rejection("/api/v1/x");

  expect({ status, code, requestId }).toEqual({
    status: 502,
    code: "HTTP_502",
    requestId: undefined,
  });
});

it("turns a dropped connection into NETWORK_ERROR", async () => {
  server.use(http.get("/api/v1/x", () => HttpResponse.error()));

  const { status, code } = await rejection("/api/v1/x");

  expect({ status, code }).toEqual({ status: 0, code: "NETWORK_ERROR" });
});

it("gives up on a request that takes too long as TIMEOUT", async () => {
  server.use(http.get("/api/v1/x", () => delay("infinite")));

  const { status, code } = await rejection("/api/v1/x", { timeoutMs: 10 });

  expect({ status, code }).toEqual({ status: 0, code: "TIMEOUT" });
});

it("resolves a 204 to undefined", async () => {
  server.use(
    http.post("/api/v1/x", () => new HttpResponse(null, { status: 204 })),
  );

  await expect(api("/api/v1/x", { method: "POST" })).resolves.toBeUndefined();
});

it("shows the API's message below 500 and a generic one with the request ID otherwise", () => {
  expect(
    errorText(
      new ApiError(400, "MISSING_DEI", "Package does not contain 1000000.html"),
    ),
  ).toBe("Package does not contain 1000000.html");
  expect(errorText(new ApiError(500, "INTERNAL_ERROR", "x", "req-9"))).toBe(
    "Something went wrong. Please try again. Request ID: req-9.",
  );
  expect(errorText(new ApiError(0, "NETWORK_ERROR", "x"))).toBe(
    "Something went wrong. Please try again.",
  );
  expect(errorText(new Error("boom"))).toBe(
    "Something went wrong. Please try again.",
  );
});
