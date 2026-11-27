import { HttpResponse, http } from "msw/http";
import { setupServer } from "msw/node";

// The fake backend every test shares; unless a test says otherwise, nobody is signed in.
export const server = setupServer(
  http.get("/api/v1/auth/me", () =>
    HttpResponse.json(
      {
        error: {
          status_code: 401,
          code: "UNAUTHENTICATED",
          message: "Missing or invalid credentials",
        },
      },
      { status: 401 },
    ),
  ),
);
