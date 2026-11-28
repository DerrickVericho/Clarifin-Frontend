import { QueryClientProvider } from "@tanstack/react-query";
import { render, screen, waitFor, within } from "@testing-library/react";
import { HttpResponse, http } from "msw/http";
import { expect, it, vi } from "vitest";

import { server } from "@/api/mock-server";
import { makeQueryClient } from "@/api/query-client";

import Home from "./page";

vi.mock("next/navigation", () => ({
  usePathname: () => "/",
  useSearchParams: () => new URLSearchParams(),
}));

// Render the page with a server-state cache, as the root layout provides.
function renderHome(): void {
  render(
    <QueryClientProvider client={makeQueryClient()}>
      <Home />
    </QueryClientProvider>,
  );
}

it("leads with agent-written research and a way to sign in", () => {
  renderHome();

  expect(
    screen.getByRole("heading", {
      level: 1,
      name: /Broker-grade company research/,
    }),
  ).toBeDefined();
  expect(
    screen
      .getByRole("link", { name: "Sign in with Google" })
      .getAttribute("href"),
  ).toBe("/api/v1/auth/google/login?next=%2F");
  expect(
    screen.getByRole("link", { name: "See how it works" }).getAttribute("href"),
  ).toBe("#how-it-works");
  expect(
    screen.getByText("Report generation is in development."),
  ).toBeDefined();
});

it("walks through the six steps from request to report", () => {
  renderHome();
  const steps = within(
    screen.getByRole("region", {
      name: "From one request to a checked report",
    }),
  );

  expect(steps.getAllByRole("listitem")).toHaveLength(6);
  expect(
    steps.getByRole("heading", { level: 3, name: "Verify" }),
  ).toBeDefined();
});

it("says what a report contains and what it leaves out", () => {
  renderHome();

  expect(
    screen.getByRole("heading", { level: 2, name: "What's in a report" }),
  ).toBeDefined();
  expect(
    screen.getByRole("heading", { level: 3, name: "Financial statements" }),
  ).toBeDefined();
  expect(
    screen.getByRole("heading", { level: 2, name: "What a report leaves out" }),
  ).toBeDefined();
  expect(
    screen.getByRole("heading", { level: 3, name: "Forecasts" }),
  ).toBeDefined();
});

it("keeps the principle and the disclaimer", () => {
  renderHome();

  expect(
    screen.getByRole("heading", {
      level: 2,
      name: "Numbers never come from a language model",
    }),
  ).toBeDefined();
  expect(screen.getByText(/not investment advice/)).toBeDefined();
});

it("says nothing about uploading filings, which is admin work", () => {
  renderHome();

  expect(screen.queryByText(/upload/i)).toBeNull();
});

it("hides the hero's sign-in once signed in", async () => {
  server.use(
    http.get("/api/v1/auth/me", () =>
      HttpResponse.json({
        email: "analyst@example.com",
        role: "uploader",
        picture: null,
      }),
    ),
  );

  renderHome();

  await waitFor(() =>
    expect(
      screen.queryByRole("link", { name: "Sign in with Google" }),
    ).toBeNull(),
  );
});
