import { render, screen } from "@testing-library/react";
import { expect, it } from "vitest";

import { NotFoundPage } from "./not-found-page";

it("says the page does not exist and links home", () => {
  render(<NotFoundPage />);

  expect(screen.getByRole("heading", { name: "Page not found" })).toBeDefined();
  expect(
    screen
      .getByRole("link", { name: "Back to the home page" })
      .getAttribute("href"),
  ).toBe("/");
});
