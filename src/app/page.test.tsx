import { render, screen, within } from "@testing-library/react";
import { expect, it } from "vitest";

import Home from "./page";

it("leads with agent-written research and a way to sign in", () => {
  render(<Home />);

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
  ).toBe("/api/v1/auth/google/login");
  expect(
    screen.getByRole("link", { name: "See how it works" }).getAttribute("href"),
  ).toBe("#how-it-works");
  expect(
    screen.getByText("Report generation is in development."),
  ).toBeDefined();
});

it("walks through the six steps from request to report", () => {
  render(<Home />);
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
  render(<Home />);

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
  render(<Home />);

  expect(
    screen.getByRole("heading", {
      level: 2,
      name: "Numbers never come from a language model",
    }),
  ).toBeDefined();
  expect(screen.getByText(/not investment advice/)).toBeDefined();
});

it("says nothing about uploading filings, which is admin work", () => {
  render(<Home />);

  expect(screen.queryByText(/upload/i)).toBeNull();
});
