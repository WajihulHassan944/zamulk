"use client";

import type { ReactNode } from "react";
import { useRouter } from "next/navigation";
import { BarChart3, Building2, CalendarDays, CreditCard, FilePen, Flag, Gavel, HardHat, House, Inbox, LayoutGrid, MapPinned, Megaphone, MessageCircle, Newspaper, Settings, UserRound, Users } from "lucide-react";
import { DashShell, TopSearch } from "../dash/DashShell";
import { useAgents, useQueue } from "./data";
import { useWaiting } from "./Modules";

export function AdminShell({ children }: { children: ReactNode }) {
  const router = useRouter();
  const waiting = useQueue().filter((l) => l.status === "In review").length;
  const agents = useAgents().filter((a) => !a.verified).length;
  const more = useWaiting();
  const home = { href: "/admin", label: "Dashboard", icon: House };
  const listings = { href: "/admin/listings", label: "Listings", icon: LayoutGrid, count: waiting };
  const requests = { href: "/admin/requests", label: "Requests", icon: Inbox, count: more.requests };
  const people = { href: "/admin/agents", label: "Agents", icon: Users, count: agents };
  return (
    <DashShell
      home="/admin"
      groups={[
        { title: "Every day", links: [home, listings, requests, { href: "/admin/changes", label: "Changes", icon: FilePen, count: more.changes }, { href: "/admin/enquiries", label: "Enquiries", icon: MessageCircle }, { href: "/admin/visits", label: "Visits", icon: CalendarDays, count: more.visits }, { href: "/admin/reports", label: "Reported", icon: Flag, count: more.reports }] },
        { title: "People", links: [{ href: "/admin/users", label: "Users", icon: UserRound }, people, { href: "/admin/developers", label: "Developers", icon: HardHat, count: more.developers }] },
        {
          title: "On the site",
          links: [
            { href: "/admin/projects", label: "Projects", icon: Building2, count: more.projects },
            { href: "/admin/societies", label: "Locations", icon: MapPinned },
            { href: "/admin/wanted", label: "Wanted", icon: Megaphone },
            { href: "/admin/auctions", label: "Auctions", icon: Gavel, count: more.bids },
            { href: "/admin/blog", label: "Blog and news", icon: Newspaper },
          ],
        },
        { title: "Business", links: [{ href: "/admin/payments", label: "Payments", icon: CreditCard }, { href: "/admin/figures", label: "Figures", icon: BarChart3 }, { href: "/admin/settings", label: "Team", icon: Settings }] },
      ]}
      bar={[home, listings, requests, people]}
      search={<TopSearch hint="Search listings, areas or sellers" onSearch={(q) => router.push(`/admin/listings${q ? `?q=${encodeURIComponent(q)}` : ""}`)} />}
      notices={[
        { text: "A buyer reported a listing as already sold", ago: "18 min ago" },
        { text: "Capital Realtors asked to be verified", ago: "1 h ago" },
      ]}
      user={{ name: "Zamulk Admin", sub: "Zamulk team" }}
    >
      {children}
    </DashShell>
  );
}
