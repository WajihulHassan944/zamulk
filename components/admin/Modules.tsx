"use client";

/** Every admin page that is a list of things to look at and decide on. They share one layout, `Module`. */
import Image from "next/image";
import Link from "next/link";
import { BadgeCheck, Building2, ChevronRight, House, MessageCircle, Search } from "lucide-react";
import { useState } from "react";
import { Card, Initials, Kpi, Nothing, PERIODS, PageTitle, Pills, Ranking, SampleNote, Split, Stats, Status, TrendChart, series, total, type Period } from "../dash/kit";
import { Dropdown } from "../ui/Dropdown";
import { mark, useMarks } from "./data";
import { account, showPhone, useAccount } from "@/lib/account";
import { AREAS } from "@/lib/areas";
import { BUILDERS } from "@/lib/builders";
import { ARTICLES, KIND_META, articlePath } from "@/lib/content";
import { developer, useDeveloper } from "@/lib/developer";
import { listings } from "@/lib/listings";
import { makerOf } from "@/lib/makers";
import { LOTS, bidPrice } from "@/lib/market";
import { pkr, projects } from "@/lib/projects";
import { REQUEST_KINDS, setRequest, useRequests, type SiteRequest } from "@/lib/requests";
import { useShortlist } from "@/lib/shortlist";
import { requests as wanted } from "@/lib/wanted";

type Act = { label: string; to: string; main?: boolean };
type Line = { id: string; title: string; sub: string; more?: string; img?: string; person?: boolean; href?: string; status: string; group?: string; phone?: string };
const ALL = "All";

/** Search, one row of tabs, and the list. `acts` says what can be done with a row in each status. */
function Module({ title, sub, hint, rows, tabs, by = "status", acts, onAct, empty = "Nothing here right now.", children }: { title: string; sub?: string; hint: string; rows: Line[]; tabs: readonly string[]; by?: "status" | "group"; acts?: Record<string, Act[]>; onAct?: (l: Line, to: string) => void; empty?: string; children?: React.ReactNode }) {
  const [tab, setTab] = useState(ALL);
  const [text, setText] = useState("");
  const [most, setMost] = useState(25);
  const q = text.toLowerCase().trim();
  const list = rows.filter((l) => (tab === ALL || l[by] === tab) && (!q || `${l.title} ${l.sub} ${l.more ?? ""}`.toLowerCase().includes(q)));
  return (
    <>
      <PageTitle title={title} sub={sub} />
      {children}
      <Card>
        <div className="mb-[16px] flex flex-wrap items-center gap-[10px]">
          <label className="flex h-[42px] w-full items-center gap-[9px] rounded-full bg-page px-[15px] focus-within:ring-2 focus-within:ring-brand-400 sm:w-[270px]">
            <Search className="size-[16px] shrink-0 text-muted" />
            <input value={text} onChange={(e) => (setText(e.target.value), setMost(25))} aria-label={hint} placeholder={hint} className="w-full min-w-0 bg-transparent text-[14px] text-ink outline-none placeholder:text-muted" />
          </label>
          <div role="group" aria-label="Show" className="swipe-row -mx-[18px] flex max-w-[calc(100%+36px)] gap-[6px] overflow-x-auto px-[18px] py-[2px] sm:mx-0 sm:max-w-full sm:flex-wrap sm:px-0">
            {[ALL, ...tabs].map((t) => {
              const n = t === ALL ? rows.length : rows.filter((l) => l[by] === t).length;
              return (
                <button key={t} type="button" aria-pressed={tab === t} onClick={() => (setTab(t), setMost(25))} className={`h-[36px] shrink-0 rounded-full px-[14px] text-[13.5px] whitespace-nowrap transition ${tab === t ? "bg-navy-800 font-medium text-white" : "text-ink/75 ring-1 ring-line hover:ring-brand-400"}`}>
                  {t} <span className={tab === t ? "text-white/70" : "text-muted"}>{n}</span>
                </button>
              );
            })}
          </div>
        </div>
        {list.length ? (
          <ul>
            {list.slice(0, most).map((l) => (
              <li key={l.id} className="flex flex-wrap items-center gap-x-[14px] gap-y-[10px] border-t border-line py-[13px] last:pb-0">
                {l.img ? (
                  <span className={`relative shrink-0 overflow-hidden bg-page ${l.person ? "size-[42px] rounded-full" : "h-[54px] w-[74px] rounded-[10px]"}`}>
                    <Image src={l.img} alt="" fill sizes="74px" unoptimized={l.img.startsWith("data:")} className="object-cover" />
                  </span>
                ) : (
                  l.person && <Initials name={l.title} className="size-[42px] text-[14px]" />
                )}
                <span className="min-w-0 flex-1 basis-[180px]">
                  {l.href ? (
                    <Link href={l.href} prefetch={false} className="block truncate text-[14.5px] font-semibold text-ink hover:text-brand-600">
                      {l.title}
                    </Link>
                  ) : (
                    <span className="block truncate text-[14.5px] font-semibold text-ink">{l.title}</span>
                  )}
                  <span className="block text-[13px] leading-snug text-muted">{l.sub}</span>
                  {l.more && <span className="block text-[13px] text-ink">{l.more}</span>}
                </span>
                <Status>{l.status}</Status>
                <span className="flex flex-wrap gap-[8px]">
                  {l.phone && (
                    <a href={`https://wa.me/${l.phone.replace(/\D/g, "")}`} target="_blank" rel="noreferrer" className="grid h-[36px] place-items-center rounded-full bg-white px-[15px] text-[13.5px] text-ink ring-1 ring-line hover:ring-brand-400">
                      WhatsApp
                    </a>
                  )}
                  {acts?.[l.status]?.map((a) => (
                    <button key={a.to} type="button" onClick={() => onAct?.(l, a.to)} aria-label={`${a.label}: ${l.title}`} className={`h-[36px] rounded-full px-[15px] text-[13.5px] ${a.main ? "btn-primary font-medium" : "bg-white text-ink ring-1 ring-line hover:ring-brand-400"}`}>
                      {a.label}
                    </button>
                  ))}
                </span>
              </li>
            ))}
          </ul>
        ) : (
          <Nothing text={q ? `Nothing found for “${text}”.` : empty} />
        )}
        {list.length > most && (
          <button type="button" onClick={() => setMost(most + 50)} className="mt-[14px] h-[38px] rounded-full px-[16px] text-[13.5px] text-ink ring-1 ring-line hover:ring-brand-400">
            Show more ({list.length - most})
          </button>
        )}
      </Card>
    </>
  );
}

const day = (at: number) => new Date(at).toLocaleDateString("en-GB", { day: "numeric", month: "short" });
const ROLE = { member: "Customer", agent: "Agent", developer: "Developer" } as const;
const PEOPLE: Line[] = (
  [
    ["Hamza Sheikh", "Rawalpindi", "Customer", "24 Dec"], ["Nadia Iqbal", "Lahore", "Customer", "23 Dec"], ["Usman Tariq", "Islamabad", "Agent", "21 Dec"], ["Ayesha Noor", "Karachi", "Customer", "20 Dec"],
    ["Omar Farooq", "Lahore", "Developer", "18 Dec"], ["Sadia Rauf", "Faisalabad", "Customer", "16 Dec"], ["Imran Qureshi", "Multan", "Customer", "12 Dec"], ["Bilal Aslam", "Peshawar", "Agent", "9 Dec"],
  ] as const
).map(([title, city, group, at], i) => ({ id: `p${i}`, title, sub: `${group}, ${city}. Joined ${at}`, person: true, status: "Active", group }));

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
  return {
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
  const rows = ([["Requests from the site", w.requests, "requests"], ["Auction bids", w.bids, "auctions"], ["Visits to confirm", w.visits, "visits"], ["Reported listings", w.reports, "reports"], ["New projects", w.projects, "projects"], ["Developers to check", w.developers, "developers"]] as const).filter(([, n]) => n > 0);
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
const requestLine = (r: SiteRequest): Line => ({ id: r.id, title: r.name, sub: `${REQUEST_KINDS[r.kind]}, ${day(r.at)}. ${showPhone(r.phone)}`, more: r.about, person: true, status: r.status, group: REQUEST_KINDS[r.kind], phone: r.phone });

export function AdminRequests() {
  const rows = useRequests().filter((r) => r.kind !== "bid").map(requestLine);
  return <Module title="Requests" sub="Forms people sent for 360 tours, overseas help and investment plans." hint="Search requests" rows={rows} tabs={[REQUEST_KINDS.tour, REQUEST_KINDS.overseas, REQUEST_KINDS.plan]} by="group" acts={STEPS} onAct={(l, to) => setRequest(l.id, to as SiteRequest["status"])} empty="No requests yet. They appear here when someone sends a form on the site." />;
}

export function AdminEnquiries() {
  const marks = useMarks();
  const { leads, lead } = useShortlist();
  const real = leads.flatMap((e, i): Line[] => {
    const l = listings.find((x) => x.id === e.id);
    return l ? [{ id: `${e.id}-${e.at}`, title: lead?.name || `Buyer ${i + 1}`, sub: `${e.via === "whatsapp" ? "WhatsApp" : "Call"} to ${l.agency}, ${day(e.at)}`, more: `${l.title}, ${l.society}`, person: true, status: "New", group: e.via === "whatsapp" ? "WhatsApp" : "Call" }] : [];
  });
  const sample = ["Nadia Iqbal", "Tariq Mehmood", "Ayesha Noor", "Imran Qureshi", "Rabia Anwar", "Junaid Akhtar"].map((title, i): Line => {
    const l = listings[(i * 11 + 3) % listings.length];
    const via = i % 3 === 1 ? "Call" : "WhatsApp";
    return { id: `se${i}`, title, sub: `${via} to ${l.agency}, ${26 - i} Dec`, more: `${l.title}, ${l.society}`, person: true, status: i > 3 ? "Contacted" : "New", group: via };
  });
  const rows = [...real, ...sample].map((l) => ({ ...l, status: at(marks, `enquiry:${l.id}`, l.status) }));
  return <Module title="Enquiries" sub="Every call and WhatsApp message buyers send agents through the site." hint="Search by name, agency or property" rows={rows} tabs={["WhatsApp", "Call"]} by="group" acts={STEPS} onAct={(l, to) => mark(`enquiry:${l.id}`, to)} />;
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
  ].map(({ id, who, home, when }): Line => ({ id, title: `${who}, ${when}`, sub: `${home.title}, ${home.society}, ${home.city}`, more: home.agency, img: home.img, href: home.path, status: at(marks, `visit:${id}`, "Waiting") }));
  return <Module title="Visits" hint="Search visits" rows={rows} tabs={["Waiting", "Confirmed", "Cancelled"]} acts={{ Waiting: [{ label: "Cancel", to: "Cancelled" }, { label: "Confirm", to: "Confirmed", main: true }], Confirmed: [{ label: "Cancel", to: "Cancelled" }], Cancelled: [{ label: "Bring back", to: "Waiting" }] }} onAct={(l, to) => mark(`visit:${l.id}`, to)} />;
}

export function AdminReported() {
  const marks = useMarks();
  return <Module title="Reported listings" sub="Buyers tell us when a listing is sold, wrong or repeated." hint="Search reports" rows={REPORTED.map((r) => ({ ...r, status: at(marks, `report:${r.id}`, r.status) }))} tabs={["New", "Hidden", "Done"]} acts={{ New: [{ label: "Hide listing", to: "Hidden" }, { label: "It’s fine", to: "Done", main: true }], Hidden: [{ label: "Show again", to: "Done" }], Done: [{ label: "Open again", to: "New" }] }} onAct={(l, to) => mark(`report:${l.id}`, to)} />;
}

export function AdminUsers() {
  const marks = useMarks();
  const mine = useAccount().everyone.accounts.map((u): Line => ({ id: u.phone, title: u.name, sub: `${ROLE[u.role]}. ${showPhone(u.phone)}`, img: u.agency?.photo ?? u.company?.photo, person: true, status: "Active", group: ROLE[u.role], phone: u.phone }));
  return <Module title="Users" sub="Everyone with an account." hint="Search by name, city or number" rows={[...mine, ...PEOPLE].map((l) => ({ ...l, status: at(marks, `user:${l.id}`, l.status) }))} tabs={["Customer", "Agent", "Developer"]} by="group" acts={{ Active: [{ label: "Block", to: "Blocked" }], Blocked: [{ label: "Unblock", to: "Active", main: true }] }} onAct={(l, to) => mark(`user:${l.id}`, to)} />;
}

export function AdminDevelopers() {
  const marks = useMarks();
  const signedUp = useAccount().everyone.accounts.flatMap((u): Line[] => (u.company ? [{ id: `own-${u.phone}`, title: u.company.name, sub: `${u.name}. ${u.company.office}`, img: u.company.photo, person: true, status: u.company.verified ? "Verified" : "Waiting", group: "Signed up", phone: u.phone }] : []));
  const rows = [
    ...signedUp,
    ...BUILDERS.map((b): Line => ({ id: b.slug, title: b.name, sub: `${b.kind}. ${b.cities.join(", ")}`, more: b.societies.length ? `${b.societies.length} ${b.societies.length === 1 ? "society" : "societies"}` : `${b.projects.length} ${b.projects.length === 1 ? "project" : "projects"}`, person: true, href: `/developers/${b.slug}`, status: at(marks, `developer:${b.slug}`, b.projects.length ? "Verified" : "Published"), group: b.societies.length ? "Societies" : "Projects" })),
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
  const added = useDeveloper().projects.filter((p) => !projects.some((x) => x.id === p.id));
  const rows = [
    ...added.map((p): Line => ({ id: p.id, title: p.name, sub: `${p.place}. Sent by a developer`, more: p.plans.map((u) => `${u.unit} ${pkr(u.price)}`).join(", "), img: p.img, status: p.status === "Live" ? at(marks, `project:${p.id}`, "Live") : "In review" })),
    ...projects.map((p): Line => ({ id: p.id, title: p.name, sub: `${p.location}. ${p.developer}`, more: `From ${pkr(p.from)}, ${p.progress}% built`, img: p.img, href: `/projects/${p.id}`, status: at(marks, `project:${p.id}`, "Live") })),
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
const SOCIETY_ROWS = AREAS.map((a): Line => {
  const n = HOMES.get(`${a.cityName}/${a.name}`) ?? 0;
  return { id: `${a.city}/${a.slug}`, title: a.name, sub: `${a.cityName}${makerOf(a) ? `. Made by ${makerOf(a)!.name}` : ""}`, more: `${n} ${n === 1 ? "listing" : "listings"}`, status: "Published", group: a.cityName };
}).sort((a, b) => parseInt(b.more!) - parseInt(a.more!));
const SOCIETY_CITIES = [...new Set(SOCIETY_ROWS.map((l) => l.group!))];
export function AdminSocieties() {
  const marks = useMarks();
  return <Module title="Societies" sub="Hidden societies don’t show in search or on the map." hint="Search societies" rows={SOCIETY_ROWS.map((l) => ({ ...l, status: at(marks, `society:${l.id}`, l.status) }))} tabs={SOCIETY_CITIES} by="group" acts={{ Published: [{ label: "Hide", to: "Hidden" }], Hidden: [{ label: "Show again", to: "Published", main: true }] }} onAct={(l, to) => mark(`society:${l.id}`, to)} />;
}

export function AdminWanted() {
  const marks = useMarks();
  const rows = wanted.map((r): Line => ({ id: r.id, title: r.title, sub: `${r.purpose === "BUY" ? "Buy" : "Rent"}, ${r.budget}. ${r.ago}`, more: `${r.responses} agents replied`, status: at(marks, `wanted:${r.id}`, "Open"), group: r.purpose === "BUY" ? "Buy" : "Rent" }));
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
  const lots = LOTS.map((l): Line => ({ id: l.id, title: l.title, sub: `${l.society}, ${l.city}. Starts at ${bidPrice(l.reserve)}`, more: `${l.bids} bids, highest ${bidPrice(l.current)}`, img: l.img, status: at(marks, `lot:${l.id}`, "Live") }));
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
  const rows = ARTICLES.map((a): Line => ({ id: a.slug, title: a.title, sub: `${a.author}, ${a.date}`, img: a.img, href: articlePath(a), status: at(marks, `post:${a.slug}`, "Published"), group: KIND_META[a.kind].label }));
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
      <Module title="Payments" sub={`December: ${sum("Paid")} received, ${sum("Due")} due, ${sum("Overdue")} overdue`} hint="Search by name or number" rows={rows.map((p): Line => ({ id: p.id, title: p.title, sub: `${p.what}. ${p.id}, ${p.at}`, more: `PKR ${p.amount.toLocaleString("en-US")}`, status: p.status }))} tabs={["Paid", "Due", "Overdue"]} acts={{ Due: [{ label: "Mark as paid", to: "Paid", main: true }], Overdue: [{ label: "Mark as paid", to: "Paid", main: true }] }} onAct={(l, to) => mark(`pay:${l.id}`, to)} />
      <SampleNote />
    </>
  );
}

const CITY_COUNT = Object.entries(listings.reduce<Record<string, number>>((m, l) => ({ ...m, [l.city]: (m[l.city] ?? 0) + 1 }), {})).sort((a, b) => b[1] - a[1]);
const TOP_SOCIETIES = SOCIETY_ROWS.slice(0, 6).map((l) => ({ id: l.id, name: l.title, sub: l.group!, value: parseInt(l.more!) }));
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
