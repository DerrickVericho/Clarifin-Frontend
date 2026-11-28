"use client";

import * as Sentry from "@sentry/nextjs";
import { useEffect } from "react";

const FOCUS_RING =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink";

// A page that threw: report it, say so, and let the person load it again.
export default function ErrorPage({
  error,
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  useEffect(() => {
    Sentry.captureException(error);
  }, [error]);

  return (
    <main className="mx-auto max-w-page px-4 py-16 text-center md:px-6 md:py-24">
      <h1 className="font-display text-heading md:text-heading-lg">
        Something went wrong
      </h1>
      <p className="mx-auto mt-4 max-w-xl text-body-lg text-muted">
        The page hit an error. Try again, and if it keeps happening, come back
        later.
      </p>
      <button
        type="button"
        onClick={() => retry()}
        className={`mt-8 rounded-full bg-ink px-5 py-3 text-on-ink ${FOCUS_RING}`}
      >
        Try again
      </button>
    </main>
  );
}
