import { expect, it } from "vitest";

import { canUpload } from "./filings";

it.each([
  ["admin", true],
  ["uploader", true],
  ["user", false],
] as const)("lets %s upload: %s", (role, allowed) => {
  expect(canUpload({ email: "a@example.com", role, picture: null })).toBe(
    allowed,
  );
});

it("lets nobody upload while signed out or unknown", () => {
  expect(canUpload(null)).toBe(false);
  expect(canUpload(undefined)).toBe(false);
});
