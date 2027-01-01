"use client";

/** Every admin page that is a list of things to look at and decide on. They share one layout, `Module`. */
import Link from "next/link";
import { BadgeCheck, Building2, ChevronRight, House, MessageCircle } from "lucide-react";
import { useState } from "react";
import { Card, Initials, Kpi, PERIODS, PageTitle, Pills, Ranking, SampleNote, Split, Stats, TrendChart, series, total, type Period } from "../dash/kit";
import { Dropdown } from "../ui/Dropdown";
import { mark, useAgents, useMarks, verify } from "./data";
import { Module, type Act, type Line } from "./Module";
import { account, showPhone, useAccount, type User } from "@/lib/account";
import { areaLabel, brokers } from "@/lib/agents";
import { AREAS } from "@/lib/areas";
import { BUILDERS } from "@/lib/builders";
import { ARTICLES, KIND_META, articlePath } from "@/lib/content";
import { developer, useDeveloper } from "@/lib/developer";
import { formatPKR, listings } from "@/lib/listings";
import { LOTS, bidPrice } from "@/lib/market";
import { AGENCY, COMPANY, PERSON, SAMPLE_AGENCY, SAMPLE_BUILDER, SAMPLE_PERSON, answersOf, missing, told, type Page, type Values } from "@/lib/profile";
import { pkr, projects } from "@/lib/projects";
import { REQUEST_KINDS, setRequest, useRequests, type SiteRequest } from "@/lib/requests";
import { photosFor } from "@/lib/photoSets";
import { pageFirst, pageOf, useChanges } from "@/lib/changes";
import { detailRows } from "@/lib/details";
import { townName } from "@/lib/towns";
import { requests as wanted } from "@/lib/wanted";

const day = (at: number) => new Date(at).toLocaleDateString("en-GB", { day: "numeric", month: "short" });
const ROLE = { member: "Customer", agent: "Agent", developer: "Developer" } as const;
/** What the example people answered at sign-up. */
const SAMPLES = {
  Customer: (i: number) => told(PERSON, { ...SAMPLE_PERSON, wants: [["Buy a home"], ["Rent a home"], ["Sell or rent out"], ["Invest"]][i % 4], kinds: [["House"], ["Flat"], ["Plot"]][i % 3], rent: "50,000 to 1 Lakh", budget: ["50 Lakh to 1 Crore", "1 to 2 Crore"][i % 2], job: ["Job", "Government", "Own business"][i % 3], trade: ["Bank officer", "Teacher", "Clothing shop"][i % 3], when: ["Now", "In 3 months", "This year"][i % 3] }),
  Agent: () => told(AGENCY, { ...SAMPLE_AGENCY, website: undefined, email: "office@example.com", since: "2014", services: ["Buying and selling", "Renting"], langs: ["Urdu", "English"] }),
  Developer: () => told(COMPANY, SAMPLE_BUILDER),
};
const PEOPLE: Line[] = (
  [
    ["Hamza Sheikh", "Rawalpindi", "Customer", "24 Dec"], ["Nadia Iqbal", "Lahore", "Customer", "23 Dec"], ["Usman Tariq", "Islamabad", "Agent", "21 Dec"], ["Ayesha Noor", "Karachi", "Customer", "20 Dec"],
    ["Omar Farooq", "Lahore", "Developer", "18 Dec"], ["Sadia Rauf", "Faisalabad", "Customer", "16 Dec"], ["Imran Qureshi", "Multan", "Customer", "12 Dec"], ["Bilal Aslam", "Peshawar", "Agent", "9 Dec"],
  ] as const
).map(([title, city, group, at], i) => ({ id: `p${i}`, title, sub: `${group}, ${city}. Joined ${at}`, person: true, status: "Active", group, facts: [["Account", group], ["City", city], ["Joined", `${at} 2026`], ["Lives in", "Pakistan"], ...SAMPLES[group](i), ["Listings", String((i * 3) % 4)], ["Visits booked", String((i * 5) % 3)], ["Enquiries sent", String((i * 7) % 6)]] }));

/* ---- What still needs someone, for the sidebar and the dashboard ---- */
const BIDS = [
  { id: "sb1", name: "Tariq Mehmood", lot: "A-114", amount: 11_850_000, ago: "2 h ago" },
  { id: "sb2", name: "Farah Javed", lot: "A-116", amount: 24_400_000, ago: "5 h ago" },
];
const REPORTED: Line[] = [
  { id: "f1", title: "2 bed flat, E-11 Islamabad", sub: "Already sold, says a buyer who called. 18 min ago", img: "/img/px/flat-4.webp", status: "New" },
  { id: "f2", title: "5 Marla house, Johar Town Lahore", sub: "Price on the phone was higher. Yesterday", img: "/img/px/house-5.webp", status: "New" },
  { id: "f3", title: "10 Marla plot, Citi Housing Faisalabad", sub: "Photos are of another plot. 2 days ago", img: "/img/px/plot-3.webp", status: "New" },
];
const BOOKED = [
  { id: "sv1", who: "Hamza Sheikh", home: listings[2], when: "Tomorrow, 11:00 AM" },
  { id: "sv2", who: "Sadia Rauf", home: listings[9], when: "Thursday, 4:00 PM" },
  { id: "sv3", who: "Kamran Yousaf", home: listings[17], when: "Friday, 12:00 PM" },
];
const at = (marks: Record<string, string>, key: string, first: string) => marks[key] ?? first;

export function useWaiting() {
  const marks = useMarks();
  const all = useRequests().filter((r) => r.status === "New");
  const { accounts, visits } = useAccount().everyone;
  const dev = useDeveloper().projects;
  const changes = useChanges().filter((c) => c.status === "Waiting").length;
  return {
    changes,
    requests: all.filter((r) => r.kind !== "bid").length,
    bids: all.filter((r) => r.kind === "bid").length + BIDS.filter((b) => at(marks, `bid:${b.id}`, "New") === "New").length,
    visits: [...BOOKED.map((v) => v.id), ...visits.map((v) => `${v.owner}-${v.id}`)].filter((id) => at(marks, `visit:${id}`, "Waiting") === "Waiting").length,
    reports: REPORTED.filter((r) => at(marks, `report:${r.id}`, "New") === "New").length,
    developers: accounts.filter((u) => u.company && !u.company.verified).length,
    projects: dev.filter((p) => p.status === "In review").length,
  };
}

export function Waiting() {
  const w = useWaiting();
  const rows = ([["Requests from the site", w.requests, "requests"], ["Auction bids", w.bids, "auctions"], ["Visits to confirm", w.visits, "visits"], ["Reported listings", w.reports, "reports"], ["Changes to approve", w.changes, "changes"], ["New projects", w.projects, "projects"], ["Developers to check", w.developers, "developers"]] as const).filter(([, n]) => n > 0);
  if (!rows.length) return <p className="text-[14px] text-muted">Nothing else is waiting.</p>;
  return (
    <ul className="-my-[4px]">
      {rows.map(([label, n, to]) => (
        <li key={to} className="border-t border-line first:border-0">
          <Link href={`/admin/${to}`} className="flex items-center gap-[10px] py-[11px] text-[14px] text-ink hover:text-brand-600">
            <span className="flex-1">{label}</span>
            <b className="font-semibold tabular-nums">{n}</b>
            <ChevronRight className="size-[16px] text-muted" />
          </Link>
        </li>
      ))}
    </ul>
  );
}

/* ---- The pages ---- */
const STEPS: Record<string, Act[]> = { New: [{ label: "Contacted", to: "Contacted" }, { label: "Done", to: "Done", main: true }], Contacted: [{ label: "Done", to: "Done", main: true }], Done: [{ label: "Open again", to: "New" }] };
const requestLine = (r: SiteRequest): Line => ({ id: r.id, title: r.name, sub: `${REQUEST_KINDS[r.kind]}, ${day(r.at)}. ${showPhone(r.phone)}`, more: r.about, person: true, status: r.status, group: REQUEST_KINDS[r.kind], phone: r.phone, facts: [["What", REQUEST_KINDS[r.kind]], ["Name", r.name], ["Mobile", showPhone(r.phone)], ["Sent", new Date(r.at).toLocaleString("en-GB", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" })], ["They wrote", r.about]] });

export function AdminRequests() {
  const rows = useRequests().filter((r) => r.kind !== "bid").map(requestLine);
  return <Module title="Requests" sub="Forms people sent for 360 tours, overseas help and investment plans." hint="Search requests" rows={rows} tabs={[REQUEST_KINDS.tour, REQUEST_KINDS.overseas, REQUEST_KINDS.plan]} by="group" acts={STEPS} onAct={(l, to) => setRequest(l.id, to as SiteRequest["status"])} empty="No requests yet. They appear here when someone sends a form on the site." />;
}

export function AdminVisits() {
  const marks = useMarks();
  const { accounts, visits } = useAccount().everyone;
  const rows = [
    ...visits.flatMap((v) => {
      const home = listings.find((l) => l.id === v.id);
      return home ? [{ id: `${v.owner}-${v.id}`, who: accounts.find((u) => u.phone === v.owner)?.name ?? "Visitor", home, when: `${v.day}, ${v.time}` }] : [];
    }),
    ...BOOKED,
  ].map(({ id, who, home, when }): Line => ({ id, title: `${who}, ${when}`, sub: `${home.title}, ${home.society}, ${home.city}`, more: home.agency, img: home.img, photos: photosFor(home.kind, home.img), href: home.path, status: at(marks, `visit:${id}`, "Waiting"), facts: [["Visitor", who], ["When", when], ["Agency", home.agency], ["Price", formatPKR(home.price)], ["Size", home.area], ...detailRows(home).slice(0, 5)] }));
  return <Module title="Visits" hint="Search visits" rows={rows} tabs={["Waiting", "Confirmed", "Cancelled"]} acts={{ Waiting: [{ label: "Cancel", to: "Cancelled" }, { label: "Confirm", to: "Confirmed", main: true }], Confirmed: [{ label: "Cancel", to: "Cancelled" }], Cancelled: [{ label: "Bring back", to: "Waiting" }] }} onAct={(l, to) => mark(`visit:${l.id}`, to)} />;
}

export function AdminReported() {
  const marks = useMarks();
  return <Module title="Reported listings" sub="Buyers tell us when a listing is sold, wrong or repeated." hint="Search reports" rows={REPORTED.map((r) => ({ ...r, photos: photosFor(r.title, r.img!), status: at(marks, `report:${r.id}`, r.status) }))} tabs={["New", "Hidden", "Done"]} acts={{ New: [{ label: "Hide listing", to: "Hidden" }, { label: "It’s fine", to: "Done", main: true }], Hidden: [{ label: "Show again", to: "Done" }], Done: [{ label: "Open again", to: "New" }] }} onAct={(l, to) => mark(`report:${l.id}`, to)} />;
}

const COMPANY_FACTS = (u: User): [string, string][] =>
  u.agency
    ? [["Agency", u.agency.name], ["Agency city", u.agency.city], ["Office", u.agency.office], ["Agency checked", u.agency.verified ? "Yes" : "Not yet"]]
    : u.company
      ? [["Company", u.company.name], ["Company city", u.company.city], ["Office", u.company.office], ["Company checked", u.company.verified ? "Yes" : "Not yet"]]
      : [];
/** The answers to one kind of account's questions, then what they left out. */
const answers = (pages: Page[], v: Values): [string, string][] => {
  const left = missing(pages, v).map((a) => a.short ?? a.label);
  return [...told(pages, v), ...(left.length ? [["Not answered yet", left.join(", ")] as [string, string]] : [])];
};
/** Everything a person told us, and what they have done here. */
function usePerson() {
  const { listings: sent, visits } = useAccount().everyone;
  const changes = useChanges();
  return (u: User): [string, string][] => {
    const theirs = sent.filter((l) => l.owner === u.phone);
    const seen = visits.filter((v) => v.owner === u.phone);
    return [
      ["Name", u.name], ["Mobile", showPhone(u.phone)], ["Email", u.email || "Not given"], ["Account", ROLE[u.role]], ...(u.role === "member" ? [] : [["City", townName(u.city ?? "") ?? "Not given"] as [string, string]]),
      ["Lives in", u.overseas === undefined ? "Not asked" : u.overseas || "Pakistan"],
      ...COMPANY_FACTS(u),
      ...(u.agency ? answers(AGENCY, { ...answersOf(AGENCY, u.agency), ...pageOf(changes, u.phone, pageFirst(u.agency)) }) : u.company ? answers(COMPANY, answersOf(COMPANY, u.company)) : answers(PERSON, answersOf(PERSON, u))),
      ["Listings", theirs.length ? theirs.map((l) => `${l.title} (${l.status.toLowerCase()})`).join(", ") : "None"], ["Visits booked", seen.length ? seen.map((v) => `${v.day}, ${v.time}`).join("; ") : "None"],
    ];
  };
}

export function AdminUsers() {
  const marks = useMarks();
  const person = usePerson();
  const mine = useAccount().everyone.accounts.map((u): Line => ({ id: u.phone, title: u.name, sub: `${ROLE[u.role]}${u.overseas ? `, lives in ${u.overseas}` : ""}. ${showPhone(u.phone)}`, img: u.agency?.photo ?? u.company?.photo, person: true, status: "Active", group: ROLE[u.role], phone: u.phone, facts: person(u), papers: u.agency || u.company ? (u.agency?.papers ?? u.company?.papers ?? []) : undefined }));
  return <Module title="Users" sub="Everyone with an account. Open a person to see all they told us." hint="Search by name, city or number" rows={[...mine, ...PEOPLE].map((l) => ({ ...l, status: at(marks, `user:${l.id}`, l.status) }))} tabs={["Customer", "Agent", "Developer"]} by="group" acts={{ Active: [{ label: "Block", to: "Blocked" }], Blocked: [{ label: "Unblock", to: "Active", main: true }] }} onAct={(l, to) => mark(`user:${l.id}`, to)} />;
}

export function AdminAgents() {
  const { accounts } = useAccount().everyone;
  const person = usePerson();
  const rows = useAgents().map((a): Line => {
    const u = accounts.find((x) => x.phone === a.id);
    const b = brokers.find((x) => x.id === a.id);
    return {
      id: a.id, title: a.name, sub: a.agency, more: b?.deals ? `${b.deals} deals this year` : u ? "Signed up here" : undefined, img: a.photo || undefined, person: true, status: a.verified ? "Verified" : "Waiting", phone: u?.phone,
      facts: u ? person(u) : b && [["Agency", b.agency], ["Covers", b.areas.map(areaLabel).join(", ")], ["Deals this year", String(b.deals)], ["Rating", b.rating ? `${b.rating} from ${b.reviews} people` : "None yet"], ["Replies in", `${b.replyMins} min`], ["Speaks", b.langs.join(", ")], ["Works with", b.needs.join(", ")], ["Usual budget", `${b.budget[0]} to ${b.budget[1]} crore`], ...told(AGENCY, { job: "Agent", kinds: SAMPLE_AGENCY.kinds, team: SAMPLE_AGENCY.team, business: b.verified ? "Partnership" : "Sole owner", registered: b.verified ? ["FBR (DNFBP)"] : ["Not yet"] })],
      papers: u ? (u.agency?.papers ?? []) : b?.verified ? [{ kind: "Registration or licence", name: "Registration.pdf" }, { kind: "Proof of office address", name: "Office.pdf" }] : [],
      href: b && `/agents/${b.name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`,
    };
  });
  return <Module title="Agents" sub="Check the papers before you give the green tick." hint="Search by name or agency" rows={rows} tabs={["Waiting", "Verified"]} acts={{ Waiting: [{ label: "Verify", to: "Verified", main: true }], Verified: [{ label: "Remove badge", to: "Waiting" }] }} onAct={(l, to) => verify(l.id, to === "Verified")} />;
}

export function AdminDevelopers() {
  const marks = useMarks();
  const person = usePerson();
  const signedUp = useAccount().everyone.accounts.flatMap((u): Line[] => (u.company ? [{ id: `own-${u.phone}`, title: u.company.name, sub: `${u.name}. ${u.company.office}`, img: u.company.photo, person: true, status: u.company.verified ? "Verified" : "Waiting", group: "Signed up", phone: u.phone, facts: person(u), papers: u.company.papers ?? [] }] : []));
  const rows = [
    ...signedUp,
    ...BUILDERS.map((b): Line => ({ id: b.slug, title: b.name, sub: `${b.kind}. ${b.cities.join(", ")}`, more: b.societies.length ? `${b.societies.length} ${b.societies.length === 1 ? "society" : "societies"}` : `${b.projects.length} ${b.projects.length === 1 ? "project" : "projects"}`, person: true, href: `/developers/${b.slug}`, status: at(marks, `developer:${b.slug}`, b.projects.length ? "Verified" : "Published"), group: b.societies.length ? "Societies" : "Projects", text: b.about, facts: [["Full name", b.full], ["Kind", b.kind], ["Cities", b.cities.join(", ")], ...(b.societies.length ? [["Societies", b.societies.map((a) => a.name).join(", ")] as [string, string]] : []), ...(b.projects.length ? [["Projects", b.projects.map((p) => p.name).join(", ")] as [string, string]] : [])] })),
  ];
  return (
    <Module
      title="Developers"
      hint="Search developers"
      rows={rows}
      tabs={["Signed up", "Projects", "Societies"]}
      by="group"
      acts={{ Waiting: [{ label: "Verify", to: "Verified", main: true }], Verified: [{ label: "Remove badge", to: "Waiting" }] }}
      onAct={(l, to) => (l.id.startsWith("own-") ? account.verifyCompany(l.id.slice(4), to === "Verified") : mark(`developer:${l.id}`, to))}
    />
  );
}

export function AdminProjects() {
  const marks = useMarks();
  const mine = useDeveloper();
  const added = mine.projects.filter((p) => !projects.some((x) => x.id === p.id));
  const unitsOf = (id: string): [string, string][] => {
    const all = mine.units.filter((u) => u.project === id);
    return all.length ? [["Units", `${all.length}, ${all.filter((u) => u.state === "Available").length} still free`]] : [];
  };
  const priced = (plans: { unit: string; price: number }[]) => plans.map((u) => `${u.unit} ${pkr(u.price)}`).join(", ");
  const rows = [
    ...added.map((p): Line => ({ id: p.id, title: p.name, sub: `${p.place}. Sent by a developer`, more: p.plans.map((u) => `${u.unit} ${pkr(u.price)}`).join(", "), img: p.img, photos: photosFor(p.plans[0]?.unit ?? "", p.img), facts: [["City", p.city], ["Place", p.place], ["Built so far", `${p.built}%`], ["Keys", p.keys], ["On booking", `${p.downPct}%`], ["Instalments", `${p.years} years`], ["Prices", priced(p.plans)], ...unitsOf(p.id)], status: p.status === "Live" ? at(marks, `project:${p.id}`, "Live") : "In review" })),
    ...projects.map((p): Line => ({ id: p.id, title: p.name, sub: `${p.location}. ${p.developer}`, more: `From ${pkr(p.from)}, ${p.progress}% built`, img: p.img, photos: photosFor(p.plans[0]?.unit ?? "", p.img), facts: [["Developer", p.developer], ["City", p.city], ["Place", p.location], ["Approval (NOC)", p.approved ? p.noc : "Not issued yet"], ["Kinds", p.types.join(", ")], ["Built so far", `${p.progress}%`], ["Keys", p.keys.label], ["On booking", `${p.downPct}%`], ["Instalments", `${p.years} years`], ["Prices", priced(p.plans)], ...unitsOf(p.id)], href: `/projects/${p.id}`, status: at(marks, `project:${p.id}`, "Live") })),
  ];
  return (
    <Module
      title="Projects"
      sub="New projects wait here until the approval letter is checked."
      hint="Search projects"
      rows={rows}
      tabs={["In review", "Live", "Hidden"]}
      acts={{ "In review": [{ label: "Approve", to: "Live", main: true }], Live: [{ label: "Hide", to: "Hidden" }], Hidden: [{ label: "Show again", to: "Live", main: true }] }}
      onAct={(l, to) => {
        if (l.status === "In review") developer.editProject(l.id, { status: "Live" });
        mark(`project:${l.id}`, to);
      }}
    />
  );
}

const HOMES = new Map<string, number>();
for (const l of listings) HOMES.set(`${l.city}/${l.society}`, (HOMES.get(`${l.city}/${l.society}`) ?? 0) + 1);
const TOP_SOCIETIES = AREAS.map((a) => ({ id: `${a.city}/${a.slug}`, name: a.name, sub: a.cityName, value: HOMES.get(`${a.cityName}/${a.name}`) ?? 0 })).sort((a, b) => b.value - a.value).slice(0, 6);
export function AdminWanted() {
  const marks = useMarks();
  const rows = wanted.map((r): Line => ({ id: r.id, title: r.title, sub: `${r.purpose === "BUY" ? "Buy" : "Rent"}, ${r.budget}. ${r.ago}`, more: `${r.responses} agents replied`, facts: [["Wants to", r.purpose === "BUY" ? "Buy" : "Rent"], ["Place", r.place], ["Budget", r.budget], ["Needs", r.tags.join(", ") || "Nothing special"], ["Posted", r.ago], ["Agents who replied", String(r.responses)]], status: at(marks, `wanted:${r.id}`, "Open"), group: r.purpose === "BUY" ? "Buy" : "Rent" }));
  return <Module title="Wanted" sub="What buyers and tenants posted for agents to answer." hint="Search wanted posts" rows={rows} tabs={["Open", "Hidden", "Done"]} acts={{ Open: [{ label: "Hide", to: "Hidden" }, { label: "Found a home", to: "Done" }], Hidden: [{ label: "Show again", to: "Open", main: true }], Done: [{ label: "Open again", to: "Open" }] }} onAct={(l, to) => mark(`wanted:${l.id}`, to)} />;
}

export function AdminAuctions() {
  const marks = useMarks();
  const sent = useRequests().filter((r) => r.kind === "bid");
  const lot = (id?: string) => LOTS.find((l) => l.id === id);
  const bids = [
    ...sent.map((r): Line => ({ id: r.id, title: `${r.name}, ${bidPrice(r.amount ?? 0)}`, sub: `${r.about}. ${showPhone(r.phone)}, ${day(r.at)}`, status: r.status, phone: r.phone })),
    ...BIDS.map((b): Line => ({ id: b.id, title: `${b.name}, ${bidPrice(b.amount)}`, sub: `${lot(b.lot)?.title}, ${lot(b.lot)?.society}. ${b.ago}`, status: at(marks, `bid:${b.id}`, "New") })),
  ];
  const lots = LOTS.map((l): Line => ({ id: l.id, title: l.title, sub: `${l.society}, ${l.city}. Starts at ${bidPrice(l.reserve)}`, more: `${l.bids} bids, highest ${bidPrice(l.current)}`, img: l.img, photos: photosFor(l.kind, l.img), facts: [["Lot", l.id], ["Posted by", `${l.by.name} (${l.by.as.toLowerCase()})`], ["Papers seen", l.verified ? "Yes" : "Not yet"], ["Place", `${l.place}, ${l.society}`], ["Size", l.area], ["Started at", bidPrice(l.reserve)], ["Highest offer", bidPrice(l.current)], ["Owner hopes for", bidPrice(l.demand)], ["Bids", String(l.bids)], ["Smallest raise", bidPrice(l.step)]], status: at(marks, `lot:${l.id}`, "Live") }));
  return (
    <div className="space-y-[30px]">
      <div>
        <Module title="Auctions" hint="Search lots" rows={lots} tabs={["Live", "Hidden"]} acts={{ Live: [{ label: "Hide", to: "Hidden" }], Hidden: [{ label: "Show again", to: "Live", main: true }] }} onAct={(l, to) => mark(`lot:${l.id}`, to)} />
      </div>
      <div>
        <Module title="Bids" sub="Call each bidder and check their ID before the auction ends." hint="Search bids" rows={bids} tabs={["New", "Contacted", "Done"]} acts={STEPS} onAct={(l, to) => (sent.some((r) => r.id === l.id) ? setRequest(l.id, to as SiteRequest["status"]) : mark(`bid:${l.id}`, to))} />
      </div>
    </div>
  );
}

export function AdminBlog() {
  const marks = useMarks();
  const rows = ARTICLES.map((a): Line => ({ id: a.slug, title: a.title, sub: `${a.author}, ${a.date}`, img: a.img, href: articlePath(a), status: at(marks, `post:${a.slug}`, "Published"), group: KIND_META[a.kind].label, facts: [["Writer", a.author], ["Date", a.date], ["Kind", KIND_META[a.kind].label]] }));
  return <Module title="Blog and news" hint="Search posts" rows={rows} tabs={Object.values(KIND_META).map((k) => k.label)} by="group" acts={{ Published: [{ label: "Take down", to: "Draft" }], Draft: [{ label: "Publish", to: "Published", main: true }] }} onAct={(l, to) => mark(`post:${l.id}`, to)} />;
}

const PAID = (
  [
    ["Enclave Properties", "Featured listing, 30 days", 4_500, "Paid"], ["Ravi Builders", "Project page, 3 months", 45_000, "Paid"], ["Sapphire Estate", "Top of search, 7 days", 2_500, "Due"],
    ["Grand Associates", "Agency page, 1 year", 60_000, "Paid"], ["Capital Realtors", "Featured listing, 30 days", 4_500, "Overdue"], ["Zarar Developers", "Homepage banner, 1 month", 80_000, "Due"],
  ] as const
).map(([title, what, amount, status], i) => ({ id: `INV-${1042 - i}`, title, what, amount, status: status as string, at: `${24 - i * 2} Dec` }));
export function AdminPayments() {
  const marks = useMarks();
  const rows = PAID.map((p) => ({ ...p, status: at(marks, `pay:${p.id}`, p.status) }));
  const sum = (s: string) => `PKR ${rows.filter((r) => r.status === s).reduce((t, r) => t + r.amount, 0).toLocaleString("en-US")}`;
  return (
    <>
      <Module title="Payments" sub={`December: ${sum("Paid")} received, ${sum("Due")} due, ${sum("Overdue")} overdue`} hint="Search by name or number" rows={rows.map((p): Line => ({ id: p.id, title: p.title, sub: `${p.what}. ${p.id}, ${p.at}`, more: `PKR ${p.amount.toLocaleString("en-US")}`, status: p.status, facts: [["Bill", p.id], ["Customer", p.title], ["For", p.what], ["Date", p.at], ["Amount", `PKR ${p.amount.toLocaleString("en-US")}`]] }))} tabs={["Paid", "Due", "Overdue"]} acts={{ Due: [{ label: "Mark as paid", to: "Paid", main: true }], Overdue: [{ label: "Mark as paid", to: "Paid", main: true }] }} onAct={(l, to) => mark(`pay:${l.id}`, to)} />
      <SampleNote />
    </>
  );
}

const CITY_COUNT = Object.entries(listings.reduce<Record<string, number>>((m, l) => ({ ...m, [l.city]: (m[l.city] ?? 0) + 1 }), {})).sort((a, b) => b[1] - a[1]);
export function AdminFigures() {
  const [period, setPeriod] = useState<Period>("Month");
  const views = series(period, 420, 9);
  const asks = series(period, 42, 4);
  return (
    <div className="space-y-[16px] lg:space-y-[20px]">
      <PageTitle title="Figures">
        <Pills label="Period" value={period} options={PERIODS} onChange={setPeriod} />
      </PageTitle>
      <div className="grid grid-cols-2 gap-[12px] lg:grid-cols-4 lg:gap-[20px]">
        <Kpi icon={House} label="Listings" value={String(listings.length)} href="/admin/listings" />
        <Kpi icon={Building2} label="Projects" value={String(projects.length)} href="/admin/projects" />
        <Kpi icon={BadgeCheck} label="Societies" value={String(AREAS.length)} href="/admin/societies" />
        <Kpi icon={MessageCircle} label="Enquiries" value={total(asks.now).toLocaleString("en-US")} sub={`This ${period.toLowerCase()}`} href="/admin/enquiries" />
      </div>
      <div className="grid gap-[16px] lg:grid-cols-2 lg:gap-[20px]">
        <Card title="Property views">
          <TrendChart {...views} unit="Views" />
          <Stats items={[["Views", total(views.now).toLocaleString("en-US")], ["On a phone", "78%"], ["From search", "64%"], ["Saved a home", "9%"]]} />
        </Card>
        <Card title="Enquiries">
          <TrendChart {...asks} unit="Enquiries" />
          <Stats items={[["Enquiries", total(asks.now).toLocaleString("en-US")], ["WhatsApp", "71%"], ["Calls", "29%"], ["Average reply", "11 min"]]} />
        </Card>
        <Card title="Listings by city">
          <Split items={[...CITY_COUNT.slice(0, 5), ["Other", CITY_COUNT.slice(5).reduce((t, [, n]) => t + n, 0)]]} />
        </Card>
        <Card title="Busiest societies">
          <Ranking unit="listings" items={TOP_SOCIETIES} />
        </Card>
      </div>
      <SampleNote />
    </div>
  );
}

const JOBS = ["Owner", "Manager", "Checks listings", "Writes the blog", "Answers requests"] as const;
const CAN: Record<(typeof JOBS)[number], string> = { Owner: "Everything, and who is on the team", Manager: "Everything except payments and the team", "Checks listings": "Listings, agents, projects and reports", "Writes the blog": "Blog and news only", "Answers requests": "Requests, enquiries, visits and bids" };
const TEAM = [["Owner account", "Owner"], ["Areeba Khan", "Checks listings"], ["Danish Malik", "Answers requests"], ["Hira Saleem", "Writes the blog"]] as const;
export function AdminTeam() {
  const marks = useMarks();
  return (
    <>
      <PageTitle title="Team" sub="Choose what each person can open in this dashboard." />
      <Card className="max-w-[820px]">
        <ul>
          {TEAM.map(([name, first], i) => {
            const job = at(marks, `team:${name}`, first) as (typeof JOBS)[number];
            return (
              <li key={name} className="flex flex-wrap items-center gap-x-[14px] gap-y-[8px] border-t border-line py-[13px] first:border-0 first:pt-0 last:pb-0">
                <Initials name={name} className="size-[42px] text-[14px]" />
                <span className="min-w-0 flex-1 basis-[180px]">
                  <span className="block text-[14.5px] font-semibold text-ink">{name}</span>
                  <span className="block text-[13px] text-muted">{CAN[job]}</span>
                </span>
                {i === 0 ? <span className="text-[14px] text-ink">Owner</span> : <Dropdown<string> label={`Role of ${name}`} className="w-[190px]" align="right" value={job} onChange={(to) => mark(`team:${name}`, to)} options={JOBS.slice(1).map((j) => ({ value: j, label: j }))} />}
              </li>
            );
          })}
        </ul>
      </Card>
      <SampleNote />
    </>
  );
}
