"use client";

import { useSearchParams } from "next/navigation";
import { useState } from "react";

const FOCUS_RING =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink";

// Says a refused Google sign-in came back to /?login=failed, until dismissed.
export function LoginFailedNotice() {
  const failed = useSearchParams().get("login") === "failed";
  const [dismissed, setDismissed] = useState(false);

  if (!failed || dismissed) {
    return null;
  }

  return (
    <div className="mx-auto max-w-page px-4 pt-6 md:px-6">
      <div
        role="alert"
        className="flex items-center justify-between gap-4 rounded-2xl border border-line bg-fog px-4 py-3"
      >
        <p>
          Sign-in didn't complete. Try again, or use another Google account.
        </p>
        <button
          type="button"
          onClick={() => setDismissed(true)}
          className={`shrink-0 rounded-full px-3 py-1 text-sm hover:bg-mist ${FOCUS_RING}`}
        >
          Dismiss
        </button>
      </div>
    </div>
  );
}
