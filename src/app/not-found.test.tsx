import { render, screen } from "@testing-library/react";
import { expect, it } from "vitest";

import NotFound from "./not-found";

it("says the page does not exist and links home", () => {
  render(<NotFound />);

  expect(screen.getByRole("heading", { name: "Page not found" })).toBeDefined();
  expect(
    screen
      .getByRole("link", { name: "Back to the home page" })
      .getAttribute("href"),
  ).toBe("/");
});
