import { type QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen } from "@testing-library/react";
import { delay } from "msw";
import { HttpResponse, http } from "msw/http";
import { expect, it, vi } from "vitest";

import { meKey, type SignedInUser } from "@/api/auth";
import { server } from "@/api/mock-server";
import { makeQueryClient } from "@/api/query-client";

import { UploadGate } from "./upload-gate";

vi.mock("@sentry/nextjs", () => ({ captureException: vi.fn() }));

function renderGate(client: QueryClient = makeQueryClient()): void {
  render(
    <QueryClientProvider client={client}>
      <UploadGate />
    </QueryClientProvider>,
  );
}

function signInAs(role: SignedInUser["role"]): void {
  server.use(
    http.get("/api/v1/auth/me", () =>
      HttpResponse.json({ email: "a@example.com", role, picture: null }),
    ),
  );
}

it("shows a placeholder while /me loads", () => {
  server.use(http.get("/api/v1/auth/me", () => delay("infinite")));

  renderGate();

  expect(screen.getByRole("status", { name: "Checking access" })).toBeDefined();
  expect(screen.queryByRole("heading")).toBeNull();
});

it.each([
  ["signed out", () => {}],
  ["role user", () => signInAs("user")],
  [
    "a failing /me",
    () =>
      server.use(
        http.get(
          "/api/v1/auth/me",
          () => new HttpResponse("<html>", { status: 502 }),
        ),
      ),
  ],
])("shows the not-found page when %s", async (_case, arrange) => {
  arrange();
  const client = makeQueryClient();
  client.setQueryDefaults(meKey, { retry: false });

  renderGate(client);

  expect(
    await screen.findByRole("heading", { name: "Page not found" }),
  ).toBeDefined();
  expect(screen.queryByRole("heading", { name: "Upload a filing" })).toBeNull();
});

it.each([
  "uploader",
  "admin",
] as const)("shows the upload form to an %s", async (role) => {
  signInAs(role);

  renderGate();

  expect(
    await screen.findByRole("heading", { name: "Upload a filing" }),
  ).toBeDefined();
});
