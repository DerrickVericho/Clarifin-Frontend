"use client";

import ErrorPage from "./error";
import "./globals.css";

// Stands in for the root layout when it fails, so it brings its own document and styles.
export default function GlobalError({
  error,
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  return (
    // ponytail: the layout's theme script and fonts don't reach here, so this follows the OS colour scheme and system fonts.
    <html lang="en">
      <body className="bg-canvas text-ink font-sans antialiased">
        <ErrorPage error={error} retry={retry} />
      </body>
    </html>
  );
}
