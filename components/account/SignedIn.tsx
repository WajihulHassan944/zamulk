"use client";

import { useRouter } from "next/navigation";
import { useEffect, type ReactNode } from "react";
import { useAccount } from "@/lib/account";

/** Shows its content only to signed-in people; everyone else goes to sign in and comes straight back. */
export function SignedIn({ next, children }: { next: string; children: ReactNode }) {
  const { user, ready } = useAccount();
  const router = useRouter();
  useEffect(() => {
    if (ready && !user) router.replace(`/sign-in?next=${encodeURIComponent(next)}`);
  }, [ready, user, router, next]);
  if (!user) return <div className="grid min-h-[60vh] place-items-center text-[14px] text-muted" role="status">Opening…</div>;
  return children;
}
