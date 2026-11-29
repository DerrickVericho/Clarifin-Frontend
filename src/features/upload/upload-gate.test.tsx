import { type QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { delay } from "msw";
import { HttpResponse, http } from "msw/http";
import { expect, it, vi } from "vitest";

import { meKey, type SignedInUser } from "@/api/auth";
import { errorResponse, server } from "@/api/mock-server";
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

async function uploadAZip(): Promise<void> {
  const user = userEvent.setup();
  await user.upload(
    await screen.findByLabelText("Filing ZIP"),
    new File(["PK"], "filing.zip", { type: "application/zip" }),
  );
  await user.click(screen.getByRole("button", { name: "Upload" }));
}

it("turns into the not-found page when the session ends mid-upload", async () => {
  signInAs("uploader");
  server.use(
    http.post("/api/v1/filings", () =>
      errorResponse(401, "UNAUTHENTICATED", "Missing or invalid credentials"),
    ),
  );
  renderGate();

  await uploadAZip();

  expect(
    await screen.findByRole("heading", { name: "Page not found" }),
  ).toBeDefined();
});

it("rechecks the role on FORBIDDEN and hides the page once it is gone", async () => {
  let meCalls = 0;
  server.use(
    http.get("/api/v1/auth/me", () => {
      meCalls += 1;
      return HttpResponse.json({
        email: "a@example.com",
        role: meCalls === 1 ? "uploader" : "user",
        picture: null,
      });
    }),
    http.post("/api/v1/filings", () =>
      errorResponse(
        403,
        "FORBIDDEN",
        "This credential is not allowed to perform this action",
      ),
    ),
  );
  renderGate();

  await uploadAZip();

  expect(
    await screen.findByRole("heading", { name: "Page not found" }),
  ).toBeDefined();
  expect(meCalls).toBe(2);
});
