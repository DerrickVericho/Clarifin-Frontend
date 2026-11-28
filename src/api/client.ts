const GENERIC_ERROR = "Something went wrong. Please try again.";

// Well under Nginx's 60-second proxy timeout, so a hung backend ends in an error, not a long wait.
const TIMEOUT_MS = 15_000;

type ErrorEnvelope = { error: { code: string; message: string } };

// A failed API call: the backend's error envelope, or a failure this client names itself.
export class ApiError extends Error {
  override name = "ApiError";

  constructor(
    readonly status: number,
    readonly code: string,
    message: string,
    readonly requestId?: string,
  ) {
    super(message);
  }
}

function isErrorEnvelope(body: unknown): body is ErrorEnvelope {
  return (
    typeof body === "object" &&
    body !== null &&
    "error" in body &&
    typeof body.error === "object" &&
    body.error !== null &&
    "code" in body.error &&
    typeof body.error.code === "string" &&
    "message" in body.error &&
    typeof body.error.message === "string"
  );
}

// Call the backend and return its JSON body; every failure becomes an ApiError.
export async function api<T>(
  path: string,
  init: { method?: "GET" | "POST"; body?: BodyInit; timeoutMs?: number } = {},
): Promise<T> {
  const method = init.method ?? "GET";

  let response: Response;
  try {
    response = await fetch(path, {
      method,
      body: init.body,
      headers: method === "GET" ? undefined : { "X-Clarifin-CSRF": "1" },
      signal: AbortSignal.timeout(init.timeoutMs ?? TIMEOUT_MS),
    });
  } catch (error) {
    if (error instanceof Error && error.name === "TimeoutError") {
      throw new ApiError(0, "TIMEOUT", "The server took too long to answer.");
    }
    throw new ApiError(0, "NETWORK_ERROR", "The server could not be reached.");
  }

  if (response.ok) {
    // json() is typed any, so the body is returned as T; a 204 has no body to parse.
    const body = response.status === 204 ? undefined : await response.json();
    return body;
  }

  const requestId = response.headers.get("X-Request-ID") ?? undefined;
  const body: unknown = await response.json().catch(() => undefined);
  if (isErrorEnvelope(body)) {
    throw new ApiError(
      response.status,
      body.error.code,
      body.error.message,
      requestId,
    );
  }
  throw new ApiError(
    response.status,
    `HTTP_${response.status}`,
    `Request failed with status ${response.status}.`,
    requestId,
  );
}

// The sentence to show a person for any thrown value.
export function errorText(error: unknown): string {
  if (error instanceof ApiError && error.status >= 400 && error.status < 500) {
    return error.message;
  }

  const requestId = error instanceof ApiError ? error.requestId : undefined;
  return requestId
    ? `${GENERIC_ERROR} Request ID: ${requestId}.`
    : GENERIC_ERROR;
}
