import { HttpResponse, http } from "msw/http";
import { setupServer } from "msw/node";

import type { IngestResult } from "./filings";

// The backend's answer to a first upload of the sample filing.
export const INGESTED: IngestResult = {
  status: "ingested",
  filing_id: 7,
  source_sha256: "ab".repeat(32),
  ingested_at: "2026-11-28T07:00:00Z",
  filing: {
    ticker: "BBCA",
    entity_name: "PT Bank Central Asia Tbk",
    fiscal_year: 2026,
    quarter: 2,
  },
  stored: { roles: 12, numeric_facts: 1234, disclosures: 56 },
  warnings: [],
};

// Answer the way the backend fails: its error envelope, with a request ID when given.
export function errorResponse(
  status: number,
  code: string,
  message: string,
  requestId?: string,
) {
  return HttpResponse.json(
    { error: { status_code: status, code, message } },
    { status, headers: requestId ? { "X-Request-ID": requestId } : undefined },
  );
}

// The fake backend every test shares; unless a test says otherwise, nobody is signed in.
export const server = setupServer(
  http.get("/api/v1/auth/me", () =>
    errorResponse(401, "UNAUTHENTICATED", "Missing or invalid credentials"),
  ),
);
