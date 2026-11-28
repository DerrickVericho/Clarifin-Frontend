import { render, screen, within } from "@testing-library/react";
import { expect, it } from "vitest";

import { SiteHeader } from "./site-header";

it("puts the logo home on the left and the account slot with the theme switch on the right", () => {
  render(<SiteHeader nav={null} account={<a href="/account">Account</a>} />);
  const header = within(screen.getByRole("banner"));

  expect(
    header.getByRole("link", { name: "Clarifin" }).getAttribute("href"),
  ).toBe("/");
  expect(header.getByRole("button", { name: /switch theme/i })).toBeDefined();
  expect(header.getByRole("link", { name: "Account" })).toBeDefined();
});

it("renders the nav slot", () => {
  render(<SiteHeader nav={<a href="/upload">Upload</a>} account={null} />);

  expect(
    within(screen.getByRole("banner"))
      .getByRole("link", { name: "Upload" })
      .getAttribute("href"),
  ).toBe("/upload");
});
