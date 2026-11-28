import { useQuery } from "@tanstack/react-query";

import { ApiError, api } from "./client";
import type { components } from "./schema";

export type SignedInUser = components["schemas"]["SignedInUser"];

export const meKey = ["me"] as const;

// Who the session cookie belongs to, or null when nobody is signed in.
export async function getMe(): Promise<SignedInUser | null> {
  try {
    return await api<SignedInUser>("/api/v1/auth/me");
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) {
      return null;
    }
    throw error;
  }
}

// End the session behind the cookie.
export function logout(): Promise<void> {
  return api<void>("/api/v1/auth/logout", { method: "POST" });
}

// Read the signed-in user from the cache every component shares.
export function useMe() {
  return useQuery({
    queryKey: meKey,
    queryFn: getMe,
    // A component mounting later, like the sign-in link that replaces the placeholder,
    // reads the cache instead of asking again: a failed /me would loop, a 401 would repeat.
    // Window focus still rechecks.
    retryOnMount: false,
    refetchOnMount: false,
  });
}
