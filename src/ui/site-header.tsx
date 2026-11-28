import type { ReactNode } from "react";

import { ThemeToggle } from "./theme-toggle";

// Site-wide top bar: logo left, page links centre (none yet), theme and the account slot right.
export function SiteHeader({ account }: { account: ReactNode }) {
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
          {account}
        </div>
      </div>
    </header>
  );
}
