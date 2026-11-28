import { QueryClientProvider } from "@tanstack/react-query";
import { render, screen, within } from "@testing-library/react";
import userEvent, { type UserEvent } from "@testing-library/user-event";
import { delay } from "msw";
import { HttpResponse, http } from "msw/http";
import { expect, it } from "vitest";

import { type IngestResult, MAX_UPLOAD_BYTES } from "@/api/filings";
import { INGESTED, server } from "@/api/mock-server";
import { makeQueryClient } from "@/api/query-client";

import { UploadForm } from "./upload-form";

function renderForm(): UserEvent {
  const user = userEvent.setup();
  render(
    <QueryClientProvider client={makeQueryClient()}>
      <UploadForm />
    </QueryClientProvider>,
  );
  return user;
}

function zip(size?: number): File {
  const file = new File(["PK"], "filing.zip", { type: "application/zip" });
  if (size !== undefined) {
    Object.defineProperty(file, "size", { value: size });
  }
  return file;
}

// Answer uploads with this result; the returned function counts the requests so far.
function answer(result: IngestResult = INGESTED): () => number {
  let calls = 0;
  server.use(
    http.post("/api/v1/filings", () => {
      calls += 1;
      return HttpResponse.json(result, {
        status: result.status === "ingested" ? 201 : 200,
      });
    }),
  );
  return () => calls;
}

async function uploadZip(user: UserEvent, file: File = zip()): Promise<void> {
  await user.upload(screen.getByLabelText("Filing ZIP"), file);
  await user.click(screen.getByRole("button", { name: "Upload" }));
}

it("keeps Upload disabled until a file is chosen", () => {
  renderForm();

  expect(
    screen.getByRole("button", { name: "Upload" }).hasAttribute("disabled"),
  ).toBe(true);
});

it("uploads the chosen ZIP and shows what was stored", async () => {
  answer();
  const user = renderForm();

  await uploadZip(user);

  await screen.findByRole("heading", { name: "Filing stored" });
  const summary = within(screen.getByRole("status"));
  for (const text of [
    "BBCA",
    "PT Bank Central Asia Tbk",
    "2026 Q2",
    "1,234",
    "12",
    "56",
  ]) {
    expect(summary.getByText(text)).toBeDefined();
  }
  expect(summary.queryByRole("heading", { name: "Warnings" })).toBeNull();
});

it("says an annual filing is annual", async () => {
  answer({ ...INGESTED, filing: { ...INGESTED.filing, quarter: 4 } });
  const user = renderForm();

  await uploadZip(user);

  expect(await screen.findByText("2026 Annual")).toBeDefined();
});

it("says when the filing was already stored", async () => {
  answer({ ...INGESTED, status: "duplicate" });
  const user = renderForm();

  await uploadZip(user);

  expect(
    await screen.findByRole("heading", { name: "Already stored" }),
  ).toBeDefined();
  expect(
    screen.getByText("This filing was uploaded before; nothing changed."),
  ).toBeDefined();
});

it("lists the extraction warnings", async () => {
  answer({ ...INGESTED, warnings: ["Role 9999999.html has no facts"] });
  const user = renderForm();

  await uploadZip(user);

  expect(
    await screen.findByRole("heading", { name: "Warnings" }),
  ).toBeDefined();
  expect(screen.getByRole("listitem").textContent).toBe(
    "Role 9999999.html has no facts",
  );
});

it("disables Upload and the file field while sending", async () => {
  server.use(http.post("/api/v1/filings", () => delay("infinite")));
  const user = renderForm();

  await uploadZip(user);

  const button = await screen.findByRole("button", { name: "Uploading…" });
  expect(button.hasAttribute("disabled")).toBe(true);
  expect(screen.getByLabelText("Filing ZIP").hasAttribute("disabled")).toBe(
    true,
  );
});

it("sends one request when Upload is pressed twice", async () => {
  // The backend answers only after both clicks, as a real upload would.
  let calls = 0;
  let respond = (): void => {};
  const answered = new Promise<void>((resolve) => {
    respond = resolve;
  });
  server.use(
    http.post("/api/v1/filings", async () => {
      calls += 1;
      await answered;
      return HttpResponse.json(INGESTED, { status: 201 });
    }),
  );
  const user = renderForm();
  await user.upload(screen.getByLabelText("Filing ZIP"), zip());

  await user.dblClick(screen.getByRole("button", { name: "Upload" }));
  respond();

  await screen.findByRole("heading", { name: "Filing stored" });
  expect(calls).toBe(1);
});

it("refuses a file over 25 MiB before sending", async () => {
  const calls = answer();
  const user = renderForm();

  await user.upload(
    screen.getByLabelText("Filing ZIP"),
    zip(MAX_UPLOAD_BYTES + 1),
  );

  const input = screen.getByLabelText("Filing ZIP");
  const message = screen.getByText("This file is larger than 25 MiB.");
  expect(input.getAttribute("aria-invalid")).toBe("true");
  expect(input.getAttribute("aria-describedby")).toBe(message.id);
  expect(
    screen.getByRole("button", { name: "Upload" }).hasAttribute("disabled"),
  ).toBe(true);
  expect(calls()).toBe(0);
});

it("sends a file of exactly 25 MiB", async () => {
  const user = renderForm();

  await user.upload(screen.getByLabelText("Filing ZIP"), zip(MAX_UPLOAD_BYTES));

  expect(
    screen.getByRole("button", { name: "Upload" }).hasAttribute("disabled"),
  ).toBe(false);
  expect(screen.queryByText("This file is larger than 25 MiB.")).toBeNull();
});

it("clears the last result when another file is chosen", async () => {
  answer();
  const user = renderForm();
  await uploadZip(user);
  await screen.findByRole("heading", { name: "Filing stored" });

  await user.upload(screen.getByLabelText("Filing ZIP"), zip());

  expect(screen.queryByRole("heading", { name: "Filing stored" })).toBeNull();
});
