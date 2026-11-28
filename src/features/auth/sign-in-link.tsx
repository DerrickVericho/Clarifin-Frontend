"use client";

import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

import { useMe } from "@/api/auth";

// A plain link to Google sign-in that returns to this page; nothing once someone is signed in.
export function SignInLink({
  className,
  children,
}: {
  className?: string;
  children: ReactNode;
}) {
  // ponytail: no Suspense; a dynamic route without generateStaticParams makes this suspend, so wrap the header then.
  const pathname = usePathname();
  const { data } = useMe();

  if (data) {
    return null;
  }

  return (
    <a
      href={`/api/v1/auth/google/login?next=${encodeURIComponent(pathname)}`}
      className={className}
    >
      {children}
    </a>
  );
}
