"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { CircleUser } from "lucide-react";
import { useState } from "react";

import { logout, meKey, useMe } from "@/api/auth";
import { errorText } from "@/api/client";

import { SignInLink } from "./sign-in-link";

const FOCUS_RING =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink";

// The header's account corner: a placeholder while /me loads, then sign-in or the signed-in account.
export function AccountMenu() {
  const client = useQueryClient();
  const me = useMe();
  const signOut = useMutation({
    mutationFn: logout,
    onSuccess: () => client.setQueryData(meKey, null),
  });
  const [photoFailed, setPhotoFailed] = useState(false);

  if (me.isPending) {
    return (
      <output
        aria-label="Checking sign-in"
        className="block h-9 w-20 rounded-full bg-mist"
      />
    );
  }
  // An errored /me has no user either, so a backend outage reads as signed out.
  if (!me.data) {
    return (
      <SignInLink
        className={`rounded-full bg-ink px-4 py-2 text-sm text-on-ink ${FOCUS_RING}`}
      >
        Sign in
      </SignInLink>
    );
  }

  // The email names the account for screen readers only, so it never shows on screen.
  const account = `Signed in as ${me.data.email}`;

  return (
    <div className="relative flex items-center gap-2">
      <button
        type="button"
        onClick={() => signOut.mutate()}
        disabled={signOut.isPending}
        className={`rounded-full border border-ink px-4 py-2 text-sm disabled:opacity-50 ${FOCUS_RING}`}
      >
        Sign out
      </button>
      {me.data.picture && !photoFailed ? (
        // biome-ignore lint/performance/noImgElement: a 32px remote avatar gains nothing from next/image, which would proxy the photo through our server
        <img
          src={me.data.picture}
          alt={account}
          width={32}
          height={32}
          referrerPolicy="no-referrer"
          onError={() => setPhotoFailed(true)}
          className="size-8 rounded-full"
        />
      ) : (
        <CircleUser
          aria-label={account}
          role="img"
          className="size-8"
          strokeWidth={1.5}
        />
      )}
      {signOut.isError && (
        <p
          role="alert"
          className="absolute top-full right-0 mt-4 w-64 rounded-2xl border border-line bg-canvas p-3 text-caption"
        >
          {errorText(signOut.error)}
        </p>
      )}
    </div>
  );
}
