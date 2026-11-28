import * as Sentry from "@sentry/nextjs";
import { type QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { delay } from "msw";
import { HttpResponse, http } from "msw/http";
import { beforeEach, expect, it, vi } from "vitest";

import { meKey, type SignedInUser } from "@/api/auth";
import { errorResponse, server } from "@/api/mock-server";
import { makeQueryClient } from "@/api/query-client";

import { AccountMenu } from "./account-menu";

vi.mock("@sentry/nextjs", () => ({ captureException: vi.fn() }));
vi.mock("next/navigation", () => ({ usePathname: () => "/upload" }));

beforeEach(() => vi.clearAllMocks());

const USER: SignedInUser = {
  email: "analyst@example.com",
  role: "uploader",
  picture: "https://lh3.googleusercontent.com/a/test-photo",
};
const ACCOUNT = { name: "Signed in as analyst@example.com" };

function renderMenu(client: QueryClient = makeQueryClient()): void {
  render(
    <QueryClientProvider client={client}>
      <AccountMenu />
    </QueryClientProvider>,
  );
}

function signIn(user: SignedInUser = USER): void {
  server.use(http.get("/api/v1/auth/me", () => HttpResponse.json(user)));
}

it("shows a placeholder while /me loads", () => {
  server.use(http.get("/api/v1/auth/me", () => delay("infinite")));

  renderMenu();

  expect(
    screen.getByRole("status", { name: "Checking sign-in" }),
  ).toBeDefined();
  expect(screen.queryByRole("link", { name: "Sign in" })).toBeNull();
});

it("offers sign-in back to the current page when signed out", async () => {
  renderMenu();

  const link = await screen.findByRole("link", { name: "Sign in" });
  expect(link.getAttribute("href")).toBe(
    "/api/v1/auth/google/login?next=%2Fupload",
  );
});

it("asks /me once when signed out", async () => {
  let calls = 0;
  server.use(
    http.get("/api/v1/auth/me", () => {
      calls += 1;
      return errorResponse(401, "UNAUTHENTICATED", "Missing credentials");
    }),
  );
  const client = makeQueryClient();

  renderMenu(client);

  expect(await screen.findByRole("link", { name: "Sign in" })).toBeDefined();
  await waitFor(() => expect(client.isFetching()).toBe(0));
  expect(calls).toBe(1);
});

it("treats a failing /me as signed out, asking only once", async () => {
  let calls = 0;
  server.use(
    http.get("/api/v1/auth/me", () => {
      calls += 1;
      return new HttpResponse("<html>502 Bad Gateway</html>", {
        status: 502,
        headers: { "Content-Type": "text/html" },
      });
    }),
  );
  const client = makeQueryClient();
  client.setQueryDefaults(meKey, { retry: false });

  renderMenu(client);

  expect(await screen.findByRole("link", { name: "Sign in" })).toBeDefined();
  expect(calls).toBe(1);
});

it("shows sign-out with the profile photo to its right, never the email or role", async () => {
  signIn();

  renderMenu();

  const photo = await screen.findByRole("img", ACCOUNT);
  const signOut = screen.getByRole("button", { name: "Sign out" });
  expect(photo.getAttribute("src")).toBe(USER.picture);
  expect(photo.getAttribute("referrerpolicy")).toBe("no-referrer");
  expect(
    signOut.compareDocumentPosition(photo) & Node.DOCUMENT_POSITION_FOLLOWING,
  ).toBeTruthy();
  expect(screen.queryByText("analyst@example.com")).toBeNull();
  expect(screen.queryByText("uploader")).toBeNull();
});

it("shows an icon when Google sent no photo", async () => {
  signIn({ ...USER, picture: null });

  renderMenu();

  const icon = await screen.findByRole("img", ACCOUNT);
  expect(icon.getAttribute("src")).toBeNull();
});

it("shows an icon when the photo fails to load", async () => {
  signIn();
  renderMenu();

  fireEvent.error(await screen.findByRole("img", ACCOUNT));

  expect(screen.getByRole("img", ACCOUNT).getAttribute("src")).toBeNull();
});

it("signs out and returns to the signed-out header", async () => {
  // Like the backend: once logout clears the cookie, /me answers 401.
  let signedIn = true;
  server.use(
    http.get("/api/v1/auth/me", () =>
      signedIn
        ? HttpResponse.json(USER)
        : errorResponse(
            401,
            "UNAUTHENTICATED",
            "Missing or invalid credentials",
          ),
    ),
    http.post("/api/v1/auth/logout", () => {
      signedIn = false;
      return new HttpResponse(null, { status: 204 });
    }),
  );
  const user = userEvent.setup();
  renderMenu();

  await user.click(await screen.findByRole("button", { name: "Sign out" }));

  expect(await screen.findByRole("link", { name: "Sign in" })).toBeDefined();
  expect(screen.queryByRole("button", { name: "Sign out" })).toBeNull();
});

it("cannot be pressed twice while sign-out is in flight", async () => {
  signIn();
  server.use(http.post("/api/v1/auth/logout", () => delay("infinite")));
  const user = userEvent.setup();
  renderMenu();

  const button = await screen.findByRole("button", { name: "Sign out" });
  await user.click(button);

  await waitFor(() => expect(button.hasAttribute("disabled")).toBe(true));
});

it("stays signed in and says why when sign-out fails", async () => {
  signIn();
  server.use(
    http.post("/api/v1/auth/logout", () =>
      errorResponse(500, "INTERNAL_ERROR", "Boom", "req-7"),
    ),
  );
  const user = userEvent.setup();
  renderMenu();

  await user.click(await screen.findByRole("button", { name: "Sign out" }));

  expect((await screen.findByRole("alert")).textContent).toBe(
    "Something went wrong. Please try again. Request ID: req-7.",
  );
  expect(screen.getByRole("button", { name: "Sign out" })).toBeDefined();
  expect(Sentry.captureException).toHaveBeenCalledTimes(1);
});
