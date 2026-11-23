import { render, screen } from "@testing-library/react";
import { expect, it } from "vitest";

import Home from "./page";

it("names the product and what it does", () => {
  render(<Home />);

  expect(
    screen.getByRole("heading", { level: 1, name: "Clarifin" }),
  ).toBeDefined();
  expect(
    screen.getByText("Equity research reports built from IDX XBRL filings."),
  ).toBeDefined();
});
