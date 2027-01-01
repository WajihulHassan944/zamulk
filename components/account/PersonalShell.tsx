"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import type { ReactNode } from "react";
import { CalendarDays, Calculator, Gavel, Heart, LayoutGrid, MessageCircle, Plus, Settings, Tag } from "lucide-react";
import { DashShell, TopSearch } from "../dash/DashShell";
import { SignedIn } from "./SignedIn";
import { showPhone, useAccount } from "@/lib/account";
import { useAskedIds } from "@/lib/asked";
import { parse, searchHref } from "@/lib/search";
import { useShortlist } from "@/lib/shortlist";

/** The customer dashboard's frame: one account for people who buy and sell. */
export function PersonalShell({ children }: { children: ReactNode }) {
  return (
    <SignedIn frame next={usePathname()}>
      <Frame>{children}</Frame>
    </SignedIn>
  );
}

function Frame({ children }: { children: ReactNode }) {
  const { user, visits } = useAccount();
  const { saved } = useShortlist();
  const asked = useAskedIds().length;
  const router = useRouter();
  if (!user) return null;
  const home = { href: "/account", label: "Overview", icon: LayoutGrid };
  const saves = { href: "/account/saved", label: "Saved homes", icon: Heart, count: saved.length };
  const visit = { href: "/account/visits", label: "Visits", icon: CalendarDays, count: visits.length };
  const mine = { href: "/account/listings", label: "My properties", icon: Tag };
  return (
    <DashShell
      home="/account"
      groups={[
        { title: "Buying", links: [home, saves, visit, { href: "/account/enquiries", label: "Enquiries", icon: MessageCircle, count: asked }, { href: "/account/auction", label: "Auction room", icon: Gavel }] },
        { title: "Selling", links: [mine, { href: "/account/add", label: "Add property", icon: Plus }] },
        { title: "Useful", links: [{ href: "/account/calculators", label: "Calculators", icon: Calculator }, { href: "/account/settings", label: "Settings", icon: Settings }] },
      ]}
      bar={[home, { ...saves, label: "Saved" }, visit, { ...mine, label: "Selling" }]}
      search={
        <TopSearch
          hint="Try “5 marla house in Lahore”"
          onSearch={(words) => {
            const { rent, ...said } = parse(words);
            router.push(searchHref(rent ? "rent" : "buy", said));
          }}
        />
      }
      user={{ name: user.name, sub: showPhone(user.phone) }}
      tools={
        <Link href="/account/add" className="btn-primary flex h-[42px] items-center gap-[7px] rounded-full px-[13px] text-[14px] font-semibold sm:px-[18px]" aria-label="Add property">
          <Plus className="size-[17px]" /> <span className="hidden sm:inline">Add property</span>
        </Link>
      }
    >
      {children}
    </DashShell>
  );
}
