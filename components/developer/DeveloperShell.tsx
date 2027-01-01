"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { Building2, Calculator, CalendarClock, Gavel, Grid3x3, LayoutGrid, MessageCircle, Plus, Settings, Tag, Wallet } from "lucide-react";
import { DashShell } from "../dash/DashShell";
import { Finish } from "../dash/Finish";
import { showPhone, useAccount } from "@/lib/account";
import { SAMPLE_COMPANY, useDeveloper } from "@/lib/developer";
import { COMPANY, answersOf } from "@/lib/profile";

export function DeveloperShell({ children }: { children: ReactNode }) {
  const { user, ready } = useAccount();
  const path = usePathname();
  const { leads } = useDeveloper();
  const mine = user?.role === "developer" ? user : null;
  const main = [
    { href: "/developer", label: "Overview", icon: LayoutGrid },
    { href: "/developer/projects", label: "Projects", icon: Building2 },
    { href: "/developer/units", label: "Units", icon: Grid3x3 },
    { href: "/developer/enquiries", label: "Enquiries", icon: MessageCircle, count: leads.filter((l) => l.state === "New").length },
  ];
  return (
    <DashShell
      home="/developer"
      groups={[
        { title: "Selling", links: [...main, { href: "/developer/plans", label: "Payment plans", icon: Wallet }, { href: "/developer/instalments", label: "Instalments due", icon: CalendarClock }, { href: "/developer/listings", label: "Listings", icon: Tag }] },
        { title: "Useful", links: [{ href: "/developer/add", label: "Add property", icon: Plus }, { href: "/developer/auction", label: "Auction room", icon: Gavel }, { href: "/developer/calculators", label: "Calculators", icon: Calculator }, { href: "/developer/settings", label: "Settings", icon: Settings }] },
      ]}
      bar={main}
      notices={[
        { text: "Kamran Yousaf asked about a 2 bed in Zaiton Gardens", ago: "20 min ago" },
        { text: "3 instalments are due this week", ago: "Today" },
      ]}
      user={{ name: mine?.name ?? SAMPLE_COMPANY.person, sub: mine ? (mine.company?.name ?? showPhone(mine.phone)) : `Owner, ${SAMPLE_COMPANY.name}`, photo: mine?.company?.photo }}
      tools={
        <Link href="/developer/projects?new=1" className="btn-primary flex h-[42px] items-center gap-[7px] rounded-full px-[13px] text-[14px] font-semibold sm:px-[18px]" aria-label="Add project">
          <Plus className="size-[17px]" /> <span className="hidden sm:inline">Add project</span>
        </Link>
      }
    >
      {ready && !mine?.company?.verified && (
        <div className="mb-[16px] flex flex-wrap items-center gap-x-[16px] gap-y-[10px] rounded-[16px] bg-brand-50 px-[18px] py-[12px] text-[14px] text-ink">
          <p className="min-w-[220px] flex-1 leading-snug">{mine?.company ? `We’re checking ${mine.company.name}. You can add projects now; the figures here are examples.` : "You’re looking at a sample developer. Add your company to start with your own projects."}</p>
          {!mine?.company && (
            <Link href="/sign-up?type=developer" className="btn-primary grid h-[38px] place-items-center rounded-full px-[18px] text-[13.5px] font-semibold">
              {mine ? "Add company" : "Create developer account"}
            </Link>
          )}
        </div>
      )}
      {path === "/developer" && mine?.company && <Finish pages={COMPANY} v={answersOf(COMPANY, mine.company)} papers={!!mine.company.papers?.length} href="/developer/settings" why="A full profile is checked sooner." />}
      {children}
    </DashShell>
  );
}
