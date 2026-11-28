import { QueryClientProvider } from "@tanstack/react-query";
import { render, screen, waitFor, within } from "@testing-library/react";
import { HttpResponse, http } from "msw/http";
import { expect, it } from "vitest";

import { meKey, type SignedInUser } from "@/api/auth";
import { server } from "@/api/mock-server";
import { makeQueryClient } from "@/api/query-client";

import { UploadLink } from "./upload-link";

function signInAs(role: SignedInUser["role"]): void {
  server.use(
    http.get("/api/v1/auth/me", () =>
      HttpResponse.json({ email: "a@example.com", role, picture: null }),
    ),
  );
}

function renderLink() {
  const client = makeQueryClient();
  render(
    <QueryClientProvider client={client}>
      <UploadLink />
    </QueryClientProvider>,
  );
  return client;
}

it.each([
  "uploader",
  "admin",
] as const)("links an %s to the upload page from the main navigation", async (role) => {
  signInAs(role);

  renderLink();

  const link = await screen.findByRole("link", { name: "Upload" });
  expect(link.getAttribute("href")).toBe("/upload");
  expect(
    within(screen.getByRole("navigation", { name: "Main" })).getByRole("link", {
      name: "Upload",
    }),
  ).toBe(link);
});

it.each([
  ["role user", () => signInAs("user")],
  ["signed out", () => {}],
])("shows no navigation for %s", async (_case, arrange) => {
  arrange();

  const client = renderLink();

  await waitFor(() =>
    expect(client.getQueryState(meKey)?.status).toBe("success"),
  );
  expect(screen.queryByRole("navigation")).toBeNull();
});
