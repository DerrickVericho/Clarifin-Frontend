import { HttpResponse, http } from "msw/http";
import { expect, it } from "vitest";

import { getMe, logout, type SignedInUser } from "./auth";
import { ApiError } from "./client";
import { errorResponse, server } from "./mock-server";

const USER: SignedInUser = {
  email: "analyst@example.com",
  role: "uploader",
  picture: null,
};

it("returns the signed-in user", async () => {
  server.use(http.get("/api/v1/auth/me", () => HttpResponse.json(USER)));

  await expect(getMe()).resolves.toEqual(USER);
});

it("returns null when signed out", async () => {
  await expect(getMe()).resolves.toBeNull();
});

it("rethrows other failures", async () => {
  server.use(
    http.get("/api/v1/auth/me", () =>
      errorResponse(503, "SERVICE_UNAVAILABLE", "Sessions are unavailable"),
    ),
  );

  const error: unknown = await getMe().catch((caught: unknown) => caught);

  expect(error).toBeInstanceOf(ApiError);
  expect(error).toMatchObject({ status: 503, code: "SERVICE_UNAVAILABLE" });
});

it("posts logout with the CSRF header", async () => {
  const seen: (string | null)[] = [];
  server.use(
    http.post("/api/v1/auth/logout", ({ request }) => {
      seen.push(request.headers.get("x-clarifin-csrf"));
      return new HttpResponse(null, { status: 204 });
    }),
  );

  await expect(logout()).resolves.toBeUndefined();
  expect(seen).toEqual(["1"]);
});
