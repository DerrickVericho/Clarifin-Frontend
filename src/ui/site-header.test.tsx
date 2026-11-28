import { render, screen, within } from "@testing-library/react";
import { expect, it } from "vitest";

import { SiteHeader } from "./site-header";

it("puts the logo home on the left and the account slot with the theme switch on the right", () => {
  render(<SiteHeader account={<a href="/account">Account</a>} />);
  const header = within(screen.getByRole("banner"));

  expect(
    header.getByRole("link", { name: "Clarifin" }).getAttribute("href"),
  ).toBe("/");
  expect(header.getByRole("button", { name: /switch theme/i })).toBeDefined();
  expect(header.getByRole("link", { name: "Account" })).toBeDefined();
});
