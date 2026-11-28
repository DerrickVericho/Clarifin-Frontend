const FOCUS_RING =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink";

// The "Page not found" Status Page, for unknown addresses and pages this person may not see.
export function NotFoundPage() {
  return (
    <main className="mx-auto max-w-page px-4 py-16 text-center md:px-6 md:py-24">
      <h1 className="font-display text-heading md:text-heading-lg">
        Page not found
      </h1>
      <p className="mx-auto mt-4 max-w-xl text-body-lg text-muted">
        There is nothing at this address.
      </p>
      <a
        href="/"
        className={`mt-8 inline-block rounded-full bg-ink px-5 py-3 text-on-ink ${FOCUS_RING}`}
      >
        Back to the home page
      </a>
    </main>
  );
}
