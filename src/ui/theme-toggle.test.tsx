import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, expect, it } from "vitest";

import { ThemeToggle } from "./theme-toggle";

afterEach(() => {
  localStorage.clear();
  delete document.documentElement.dataset.theme;
});

it("starts on the system theme when nothing is saved", () => {
  render(<ThemeToggle />);

  expect(
    screen.getByRole("button", { name: /current: system/i }),
  ).toBeDefined();
});

it("shows the theme the page already carries", () => {
  document.documentElement.dataset.theme = "dark";

  render(<ThemeToggle />);

  expect(screen.getByRole("button", { name: /current: dark/i })).toBeDefined();
});

it("cycles system, light, dark and back, saving each choice", async () => {
  const user = userEvent.setup();
  render(<ThemeToggle />);

  await user.click(screen.getByRole("button"));
  expect(
    await screen.findByRole("button", { name: /current: light/i }),
  ).toBeDefined();
  expect(document.documentElement.dataset.theme).toBe("light");
  expect(localStorage.getItem("theme")).toBe("light");

  await user.click(screen.getByRole("button"));
  expect(
    await screen.findByRole("button", { name: /current: dark/i }),
  ).toBeDefined();
  expect(document.documentElement.dataset.theme).toBe("dark");
  expect(localStorage.getItem("theme")).toBe("dark");

  await user.click(screen.getByRole("button"));
  expect(
    await screen.findByRole("button", { name: /current: system/i }),
  ).toBeDefined();
  expect(document.documentElement.dataset.theme).toBeUndefined();
  expect(localStorage.getItem("theme")).toBeNull();
});
