import { HttpResponse, http } from "msw/http";
import { setupServer } from "msw/node";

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
