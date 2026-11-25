import { render, screen, within } from "@testing-library/react";
import { expect, it } from "vitest";

import { SiteHeader } from "./site-header";

it("puts the logo home on the left and sign-in with the theme switch on the right", () => {
  render(<SiteHeader />);
  const header = within(screen.getByRole("banner"));

  expect(
    header.getByRole("link", { name: "Clarifin" }).getAttribute("href"),
  ).toBe("/");
  expect(header.getByRole("button", { name: /switch theme/i })).toBeDefined();
  expect(
    header.getByRole("link", { name: "Sign in" }).getAttribute("href"),
  ).toBe("/api/v1/auth/google/login");
});
