import { cleanup } from "@testing-library/react";
import { afterAll, afterEach, beforeAll } from "vitest";

import { server } from "@/api/mock-server";

// A request no handler answers fails the test instead of reaching the real network.
beforeAll(() => server.listen({ onUnhandledFrame: "error" }));
afterEach(() => server.resetHandlers());
afterAll(() => server.close());

// Vitest globals are off, so Testing Library cannot unmount on its own.
afterEach(cleanup);
