import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, it, vi } from "vitest";

import { LoginFailedNotice } from "./login-failed-notice";

const { searchParams } = vi.hoisted(() => ({
  searchParams: vi.fn<() => URLSearchParams>(),
}));
vi.mock("next/navigation", () => ({ useSearchParams: searchParams }));

it("shows the notice after a refused sign-in and hides it on dismiss", async () => {
  searchParams.mockReturnValue(new URLSearchParams("login=failed"));
  const user = userEvent.setup();

  render(<LoginFailedNotice />);

  expect(screen.getByRole("alert").textContent).toContain(
    "Sign-in didn't complete. Try again, or use another Google account.",
  );

  await user.click(screen.getByRole("button", { name: "Dismiss" }));

  expect(screen.queryByRole("alert")).toBeNull();
});

it("stays hidden otherwise", () => {
  searchParams.mockReturnValue(new URLSearchParams());

  render(<LoginFailedNotice />);

  expect(screen.queryByRole("alert")).toBeNull();
});
