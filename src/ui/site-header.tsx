import { ThemeToggle } from "./theme-toggle";

// Site-wide top bar: logo left, page links centre (none yet), theme and sign-in right.
export function SiteHeader() {
  return (
    <header className="sticky top-0 z-10 border-b border-line bg-canvas">
      <div className="mx-auto grid h-16 max-w-page grid-cols-[1fr_auto_1fr] items-center px-4 md:px-6">
        <a
          href="/"
          className="justify-self-start font-display text-heading-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
        >
          Clarifin
        </a>
        {/* ponytail: reserved for page links; becomes <nav aria-label="Main"> when the first one arrives */}
        <div />
        <div className="flex items-center gap-2 justify-self-end">
          <ThemeToggle />
          <a
            href="/api/v1/auth/google/login"
            className="rounded-full bg-ink px-4 py-2 text-sm text-on-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
          >
            Sign in
          </a>
        </div>
      </div>
    </header>
  );
}
