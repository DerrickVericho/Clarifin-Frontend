import { HttpResponse, http } from "msw/http";
import { afterEach, expect, it, vi } from "vitest";

import { canUpload, uploadFiling } from "./filings";
import { INGESTED, server } from "./mock-server";

afterEach(() => vi.restoreAllMocks());

function zip(): File {
  return new File(["PK"], "filing.zip", { type: "application/zip" });
}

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

it("sends the file as the one multipart field file, with the CSRF header", async () => {
  let keys: string[] = [];
  let fileName = "";
  let csrf: string | null = null;
  server.use(
    http.post("/api/v1/filings", async ({ request }) => {
      const form = await request.formData();
      const file = form.get("file");
      keys = [...form.keys()];
      fileName = file instanceof File ? file.name : String(file);
      csrf = request.headers.get("X-Clarifin-CSRF");
      return HttpResponse.json(INGESTED, { status: 201 });
    }),
  );

  await expect(uploadFiling(zip())).resolves.toEqual(INGESTED);

  expect(keys).toEqual(["file"]);
  expect(fileName).toBe("filing.zip");
  expect(csrf).toBe("1");
});

it("returns a duplicate like a new filing", async () => {
  const duplicate = { ...INGESTED, status: "duplicate" } as const;
  server.use(http.post("/api/v1/filings", () => HttpResponse.json(duplicate)));

  await expect(uploadFiling(zip())).resolves.toEqual(duplicate);
});

it("gives an upload 120 seconds", async () => {
  const timeout = vi.spyOn(AbortSignal, "timeout");
  server.use(
    http.post("/api/v1/filings", () =>
      HttpResponse.json(INGESTED, { status: 201 }),
    ),
  );

  await uploadFiling(zip());

  expect(timeout).toHaveBeenCalledWith(120_000);
});
