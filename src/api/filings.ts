import type { SignedInUser } from "./auth";

// Whether this person may upload filings; the backend enforces the same rule.
export function canUpload(me: SignedInUser | null | undefined): boolean {
  return me?.role === "admin" || me?.role === "uploader";
}
