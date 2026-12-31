"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useEffect, type ReactNode } from "react";
import { useAccount } from "@/lib/account";

/** Shows its content only to signed-in people; everyone else goes to sign in and comes straight back. */
export function SignedIn({ next, frame, children }: { next: string; /** the page is a dashboard, so show its outline while it opens */ frame?: boolean; children: ReactNode }) {
  const { user, ready } = useAccount();
  const router = useRouter();
  useEffect(() => {
    if (ready && !user) router.replace(`/sign-in?next=${encodeURIComponent(next)}`);
  }, [ready, user, router, next]);
  if (!user) return frame ? <Opening /> : <div className="grid min-h-[60vh] place-items-center text-[14px] text-muted" role="status">Opening…</div>;
  return children;
}

/** The outline of a dashboard, so the page is never blank while the browser finds out who is signed in. */
function Opening() {
  const bar = "rounded-[20px] bg-white ring-1 ring-line/80";
  return (
    <div role="status" className="min-h-screen bg-[#f4f7fb] lg:pl-[76px] wide:pl-[252px]">
      <span className="sr-only">Opening your account</span>
      <div aria-hidden className="fixed inset-y-0 left-0 hidden w-[76px] border-r border-line bg-white lg:block wide:w-[252px]">
        <Image src="/brand/zamulk-logo.png" alt="" width={151} height={138} className="mx-auto mt-[18px] h-[44px] w-auto wide:mx-[24px] wide:mt-[14px] wide:h-[54px]" priority />
      </div>
      <div aria-hidden className="mx-auto max-w-[1480px] animate-pulse px-[14px] pt-[84px] sm:px-[24px] lg:pt-[96px] xl:px-[32px]">
        <div className="h-[32px] w-[190px] rounded-[10px] bg-[#e4ebf4]" />
        <div className="mt-[22px] grid gap-[20px] md:grid-cols-[minmax(0,0.5fr)_minmax(0,1fr)]">
          <div className={`${bar} space-y-[18px] p-[20px]`}>
            {[0, 1, 2, 3].map((i) => (
              <div key={i} className="flex items-center gap-[12px]">
                <span className="size-[48px] shrink-0 rounded-[11px] bg-[#edf2f8]" />
                <span className="flex-1 space-y-[8px]">
                  <span className="block h-[12px] w-3/4 rounded-full bg-[#e4ebf4]" />
                  <span className="block h-[10px] w-1/2 rounded-full bg-[#edf2f8]" />
                </span>
              </div>
            ))}
          </div>
          <div className={`${bar} hidden h-[380px] md:block`} />
        </div>
      </div>
    </div>
  );
}
