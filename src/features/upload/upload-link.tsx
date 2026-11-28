"use client";

import Link from "next/link";

import { useMe } from "@/api/auth";
import { canUpload } from "@/api/filings";

const FOCUS_RING =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink";

// The header's Upload link, shown only to people who may upload.
export function UploadLink() {
  const { data } = useMe();

  if (!canUpload(data)) {
    return null;
  }

  return (
    <nav aria-label="Main">
      <Link href="/upload" className={`text-ink ${FOCUS_RING}`}>
        Upload
      </Link>
    </nav>
  );
}
