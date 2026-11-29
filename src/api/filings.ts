import type { SignedInUser } from "./auth";
import { api } from "./client";
import type { components } from "./schema";

export type IngestResult = components["schemas"]["IngestResult"];

// The backend's default UPLOAD_MAX_BYTES; the backend still enforces its own limit.
export const MAX_UPLOAD_BYTES = 25 * 1024 * 1024;

// A 25 MiB body on a slow link plus Nginx's 60-second wait for the backend. If a timed-out
// upload did commit, sending it again answers "duplicate", so trying again is safe.
const UPLOAD_TIMEOUT_MS = 120_000;

// Whether this person may upload filings; the backend enforces the same rule.
export function canUpload(me: SignedInUser | null | undefined): boolean {
  return me?.role === "admin" || me?.role === "uploader";
}

// Send one issuer's filing ZIP as the multipart field `file` and return what was stored.
export function uploadFiling(file: File): Promise<IngestResult> {
  const body = new FormData();
  body.append("file", file);

  return api<IngestResult>("/api/v1/filings", {
    method: "POST",
    body,
    timeoutMs: UPLOAD_TIMEOUT_MS,
  });
}
