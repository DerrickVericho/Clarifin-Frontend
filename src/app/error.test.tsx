import * as Sentry from "@sentry/nextjs";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, it, vi } from "vitest";

import ErrorPage from "./error";

vi.mock("@sentry/nextjs", () => ({ captureException: vi.fn() }));

it("reports the error and offers a retry", async () => {
  const error = new Error("boom");
  const retry = vi.fn();
  const user = userEvent.setup();

  render(<ErrorPage error={error} retry={retry} />);

  expect(
    screen.getByRole("heading", { name: "Something went wrong" }),
  ).toBeDefined();
  expect(Sentry.captureException).toHaveBeenCalledWith(error);

  await user.click(screen.getByRole("button", { name: "Try again" }));

  expect(retry).toHaveBeenCalledTimes(1);
});
