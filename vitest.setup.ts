import { File } from "node:buffer";

import { cleanup } from "@testing-library/react";
import { afterAll, afterEach, beforeAll } from "vitest";

import { server } from "@/api/mock-server";

// Node's fetch cannot send jsdom's FormData or File, so uploads in tests use Node's own.
// jsdom's Blob stays: Vitest converts it itself and fails on a swapped one.
const NodeFormData = (await new Response(new URLSearchParams()).formData())
  .constructor;
Object.assign(globalThis, { FormData: NodeFormData, File });

// A request no handler answers fails the test instead of reaching the real network.
beforeAll(() => server.listen({ onUnhandledFrame: "error" }));
afterEach(() => server.resetHandlers());
afterAll(() => server.close());

// Vitest globals are off, so Testing Library cannot unmount on its own.
afterEach(cleanup);
