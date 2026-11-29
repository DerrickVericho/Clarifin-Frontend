"use client";

import { useMe } from "@/api/auth";
import { canUpload } from "@/api/filings";
import { NotFoundPage } from "@/ui/not-found-page";

import { UploadForm } from "./upload-form";

// Shows the upload form only to uploaders and admins; everyone else gets the not-found page.
export function UploadGate() {
  const me = useMe();

  if (me.isPending) {
    return (
      <main className="mx-auto max-w-page px-4 py-16 md:px-6 md:py-24">
        <output
          aria-label="Checking access"
          className="block h-32 rounded-2xl bg-mist"
        />
      </main>
    );
  }
  // An errored /me has no user either, so a backend outage reads as not allowed.
  if (!canUpload(me.data)) {
    return <NotFoundPage />;
  }

  return <UploadForm />;
}
