"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import type { ReactNode } from "react";
import { CalendarDays, Heart, House, LayoutGrid, Map, MessageCircle, Plus, Search, Settings, Tag, Wallet } from "lucide-react";
import { DashShell, TopSearch } from "../dash/DashShell";
import { parse } from "../SmartSearch";
import { showPhone, useAccount } from "@/lib/account";
import { BUY } from "@/lib/routes";
import { searchHref } from "@/lib/search";
import { useShortlist } from "@/lib/shortlist";

/** The personal dashboard's frame: one account for people who buy and sell. */
export function PersonalShell({ at, children }: { at?: "buying" | "selling"; children: ReactNode }) {
  const { user, visits } = useAccount();
  const { saved } = useShortlist();
  const router = useRouter();
  if (!user) return null;
  const buy = { href: "/account", label: "Buying", icon: Search, on: at === "buying" };
  const sell = { href: "/account?tab=selling", label: "Selling", icon: Tag, on: at === "selling" };
  const add = { href: "/add-property", label: "Add property", icon: Plus };
  const find = { href: BUY, label: "Find a home", icon: House };
  return (
    <DashShell
      home="/account"
      groups={[
        {
          title: "Buying",
          links: [
            { ...buy, label: "Overview", icon: LayoutGrid },
            { href: "/account#saved", label: "Saved homes", icon: Heart, on: false, count: saved.length },
            { href: "/account#visits", label: "Visits", icon: CalendarDays, on: false, count: visits.length },
            { href: "/account#enquiries", label: "Enquiries", icon: MessageCircle, on: false },
          ],
        },
        { title: "Selling", links: [{ ...sell, label: "My properties" }, add] },
        {
          title: "Useful",
          links: [find, { href: "/search-on-maps", label: "Map search", icon: Map }, { href: "/property-assessment", label: "Price check", icon: Wallet }, { href: "/account/settings", label: "Settings", icon: Settings }],
        },
      ]}
      bar={[buy, sell, find]}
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
        <Link href="/add-property" className="btn-primary flex h-[42px] items-center gap-[7px] rounded-full px-[13px] text-[14px] font-semibold sm:px-[18px]" aria-label="Add property">
          <Plus className="size-[17px]" /> <span className="hidden sm:inline">Add property</span>
        </Link>
      }
    >
      {children}
    </DashShell>
  );
}
