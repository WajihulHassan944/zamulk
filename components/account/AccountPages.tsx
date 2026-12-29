"use client";

import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { CalendarDays, Calculator, Camera, CircleCheck, Eye, Gavel, Heart, House, MessageCircle, Tag, Wallet } from "lucide-react";
import { Card, Greeting, Initials, Kpi, MoreLink, Nothing, PageTitle, SampleNote, Stats, Status, TrendChart, series, total } from "../dash/kit";
import { HomeCard } from "../home/HomeListings";
import { WhatsAppIcon } from "../icons";
import { requestContact } from "../LeadGate";
import { EXAMPLES, account, useAccount } from "@/lib/account";
import { formatPKR, listings, type Listing } from "@/lib/listings";
import { BUY } from "@/lib/routes";
import { useShortlist } from "@/lib/shortlist";

const byId = (ids: string[]) => ids.map((id) => listings.find((l) => l.id === id)).filter((l): l is Listing => !!l);
/** Visits and enquiries, each with the home it is about. */
function useMine() {
  const { visits } = useAccount();
  const { saved, leads, recent } = useShortlist();
  const home = (id: string) => listings.find((l) => l.id === id);
  return {
    homes: byId(saved),
    seen: byId(recent),
    visits: visits.flatMap((v) => (home(v.id) ? [{ ...v, home: home(v.id)! }] : [])),
    asked: leads.flatMap((l) => (home(l.id) ? [{ ...l, home: home(l.id)! }] : [])),
  };
}

function Row({ l, children }: { l: Listing; children: ReactNode }) {
  return (
    <li className="flex items-center gap-[12px] border-t border-line py-[11px] first:border-0 first:pt-0 last:pb-0">
      <span className="relative h-[48px] w-[64px] shrink-0 overflow-hidden rounded-[10px]">
        <Image src={l.img} alt="" fill sizes="64px" className="object-cover" />
      </span>
      <span className="min-w-0 flex-1">
        <Link href={l.path} className="block truncate text-[14px] font-medium text-ink hover:text-brand-600">
          {l.title}
        </Link>
        <span className="block truncate text-[13px] text-muted">{children}</span>
      </span>
    </li>
  );
}

const BEFORE = [
  { icon: Wallet, title: "Check the price", sub: "What similar homes sell for", href: "/property-assessment" },
  { icon: Calculator, title: "Work out the full cost", sub: "Taxes, fees and instalments", href: "/account/calculators" },
  { icon: Gavel, title: "Bid in the auction room", sub: "Checked property, highest bid wins", href: "/account/auction" },
];
const TIPS = [
  { icon: Camera, title: "Add 8 or more photos", sub: "Front, rooms, kitchen and street" },
  { icon: Wallet, title: "Keep the price current", sub: "Check it against the area each month" },
  { icon: CircleCheck, title: "Confirm it is still for sale", sub: "Once a week keeps the listing live" },
];
/** Example enquiries, so a seller can see where they will appear. */
const ASKED = [
  { name: "Usman Baig", msg: "Can I visit the 10 Marla house on Sunday?", ago: "12 min" },
  { name: "Hira Tahir", msg: "Is the E-11 flat furnished?", ago: "2 h" },
  { name: "Fahad Raza", msg: "What is your final price for the house?", ago: "Yesterday" },
];


export function Overview() {
  const { user, listings: listed } = useAccount();
  const { homes, seen, visits, asked } = useMine();
  const mine = [...listed, ...EXAMPLES];
  if (!user) return null;
  return (
    <div className="space-y-[16px] lg:space-y-[20px]">
      <Greeting name={user.name} />
      <div className="grid grid-cols-2 gap-[10px] lg:grid-cols-4 lg:gap-[20px]">
        <Kpi icon={Heart} label="Saved homes" value={String(homes.length)} href="/account/saved" />
        <Kpi icon={CalendarDays} label="Visits" value={String(visits.length)} href="/account/visits" />
        <Kpi icon={MessageCircle} label="Enquiries" value={String(asked.length)} href="/account/enquiries" />
        <Kpi icon={Tag} label="My properties" value={String(mine.length)} href="/account/listings" />
      </div>
      <div className="grid grid-cols-1 items-start gap-[16px] lg:grid-cols-[minmax(0,1fr)_340px] lg:gap-[20px] xl:grid-cols-[minmax(0,1fr)_380px]">
        <div className="space-y-[16px] lg:space-y-[20px]">
          <Card title="Saved homes" action={homes.length > 3 && <MoreLink href="/account/saved">See all</MoreLink>}>
            {homes.length ? (
              <div className="grid gap-[14px] sm:grid-cols-2 xl:grid-cols-3">
                {homes.slice(0, 3).map((l, i) => (
                  <HomeCard key={l.id} l={l} i={i} />
                ))}
              </div>
            ) : (
              <Nothing text="Tap the heart on any home to keep it here." href={BUY} cta="Browse homes" />
            )}
          </Card>
          <Card title="My properties" action={<MoreLink href="/account/listings">See all</MoreLink>}>
            <ul>
              {mine.slice(0, 3).map((l) => (
                <li key={l.id} className="flex items-center gap-[14px] border-t border-line py-[12px] first:border-0 first:pt-0 last:pb-0">
                  <span className="relative h-[54px] w-[74px] shrink-0 overflow-hidden rounded-[10px] bg-page">
                    <Image src={l.img} alt="" fill sizes="74px" unoptimized={l.img.startsWith("data:")} className="object-cover" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[14.5px] font-medium text-ink">
                      {l.title}, {formatPKR(l.price)}
                    </span>
                    <span className="block truncate text-[13px] text-muted">{l.place}</span>
                  </span>
                  <Status>{l.status}</Status>
                </li>
              ))}
            </ul>
          </Card>
        </div>
        <div className="space-y-[16px] lg:space-y-[20px]">
          <Card title="Next visits" action={visits.length > 0 && <MoreLink href="/account/visits">See all</MoreLink>}>
            {visits.length ? (
              <ul>
                {visits.slice(0, 3).map((v) => (
                  <Row key={v.id} l={v.home}>
                    {v.day}, {v.time}
                  </Row>
                ))}
              </ul>
            ) : (
              <p className="text-[14px] text-muted">Book a visit from any property page.</p>
            )}
          </Card>
          <Card title="Before you buy">
            <ul className="space-y-[4px]">
              {BEFORE.map(({ icon: I, title, sub, href }) => (
                <li key={title}>
                  <Link href={href} className="-mx-[8px] flex items-center gap-[12px] rounded-[12px] p-[8px] transition hover:bg-page">
                    <span className="grid size-[40px] shrink-0 place-items-center rounded-[11px] bg-brand-50 text-brand-600">
                      <I className="size-[18px]" strokeWidth={1.8} />
                    </span>
                    <span className="min-w-0">
                      <span className="block text-[14px] font-semibold text-ink">{title}</span>
                      <span className="block truncate text-[13px] text-muted">{sub}</span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </Card>
          {seen.length > 0 && (
            <Card title="Recently viewed">
              <ul>
                {seen.slice(0, 4).map((l) => (
                  <Row key={l.id} l={l}>
                    {formatPKR(l.price)} · {l.society}
                  </Row>
                ))}
              </ul>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}

export function SavedHomes() {
  const { homes } = useMine();
  return (
    <>
      <PageTitle title="Saved homes" sub={homes.length ? "Tap the heart again to take one off." : undefined} />
      <Card>
        {homes.length ? (
          <div className="grid gap-[14px] sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {homes.map((l, i) => (
              <HomeCard key={l.id} l={l} i={i} />
            ))}
          </div>
        ) : (
          <Nothing text="Tap the heart on any home to keep it here." href={BUY} cta="Browse homes" />
        )}
      </Card>
    </>
  );
}

const act = "flex h-[38px] items-center gap-[7px] rounded-full bg-white px-[15px] text-[13.5px] text-ink ring-1 ring-line transition hover:ring-brand-400";
/** One home with the date or message beside it, and what you can do about it. */
function Line({ l, when, tag, children }: { l: Listing; when: string; tag: string; children: ReactNode }) {
  return (
    <li className="flex flex-wrap items-center gap-x-[16px] gap-y-[11px] border-t border-line py-[15px] first:border-0 first:pt-0 last:pb-0">
      <span className="relative h-[70px] w-[98px] shrink-0 overflow-hidden rounded-[11px] bg-page">
        <Image src={l.img} alt="" fill sizes="98px" className="object-cover" />
      </span>
      <span className="min-w-0 flex-1 basis-[190px]">
        <Link href={l.path} className="block truncate text-[15px] font-semibold text-ink hover:text-brand-600">
          {l.title}
        </Link>
        <span className="block truncate text-[13px] text-muted">
          {l.society}, {l.city} · {formatPKR(l.price)}
        </span>
        <span className="mt-[2px] block text-[13.5px] font-medium text-ink">{when}</span>
      </span>
      <Status>{tag}</Status>
      <span className="flex gap-[8px] max-sm:w-full">{children}</span>
    </li>
  );
}

export function Visits() {
  const { visits } = useMine();
  return (
    <>
      <PageTitle title="Visits" sub={visits.length ? "The agent confirms each one on WhatsApp." : undefined} />
      <Card>
        {visits.length ? (
          <ul>
            {visits.map((v) => (
              <Line key={v.id} l={v.home} when={`${v.day}, ${v.time}`} tag="Booked">
                <Link href={`${v.home.path}#visit`} className={act}>
                  Change time
                </Link>
                <button type="button" onClick={() => account.cancelVisit(v.id)} className={act}>
                  Cancel
                </button>
              </Line>
            ))}
          </ul>
        ) : (
          <Nothing text="No visits yet. Open any home and choose a day and time." href={BUY} cta="Browse homes" />
        )}
      </Card>
    </>
  );
}

const ago = (at: number) => new Date(at).toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" });
export function Enquiries() {
  const { asked } = useMine();
  return (
    <>
      <PageTitle title="Enquiries" sub={asked.length ? "Agents you have called or messaged." : undefined} />
      <Card>
        {asked.length ? (
          <ul>
            {asked.map((e) => (
              <Line key={e.at} l={e.home} when={`${e.via === "whatsapp" ? "WhatsApp" : "Call"} to ${e.home.agency}, ${ago(e.at)}`} tag="Contacted">
                <button type="button" onClick={() => requestContact({ id: e.home.id, agency: e.home.agency, title: e.home.title, via: "whatsapp" })} className={act}>
                  <WhatsAppIcon className="size-[16px] text-[#1faa53]" /> Message again
                </button>
              </Line>
            ))}
          </ul>
        ) : (
          <Nothing text="Agents you call or message from a property page show up here." href={BUY} cta="Browse homes" />
        )}
      </Card>
    </>
  );
}

/** Also the developer's listings page, with its own Add property link. */
export function MyProperties({ add = "/account/add" }: { add?: string }) {
  const mine = useAccount().listings;
  const all = [...mine, ...EXAMPLES];
  const s = series("Month", 18, 2);
  const sum = (k: "views" | "enquiries") => all.reduce((t, l) => t + l[k], 0);
  return (
    <div className="space-y-[16px] lg:space-y-[20px]">
      <PageTitle title="My properties" sub="Everything you have listed on Zamulk, and who is asking about it." />
      <div className="grid grid-cols-3 gap-[10px] lg:gap-[20px]">
        <Kpi icon={House} label="Live" value={String(all.filter((l) => l.status === "Live").length)} />
        <Kpi icon={Eye} label="Views" value={sum("views").toLocaleString("en-US")} trend={s.now.slice(0, 8)} />
        <Kpi icon={MessageCircle} label="Enquiries" value={String(sum("enquiries"))} trend={[1, 2, 2, 4, 3, 5, 4, 6]} />
      </div>
      <div className="grid grid-cols-1 items-start gap-[16px] lg:grid-cols-[minmax(0,1fr)_340px] lg:gap-[20px] xl:grid-cols-[minmax(0,1fr)_380px]">
      <div className="space-y-[16px] lg:space-y-[20px]">
      <Card title="Listed" action={<MoreLink href={add}>Add property</MoreLink>}>
        <ul>
          {all.map((l) => (
            <li key={l.id} className="flex flex-wrap items-center gap-x-[14px] gap-y-[8px] border-t border-line py-[13px] first:border-0 first:pt-0 last:pb-0">
              <span className="relative h-[58px] w-[80px] shrink-0 overflow-hidden rounded-[11px] bg-page">
                <Image src={l.img} alt="" fill sizes="80px" unoptimized={l.img.startsWith("data:")} className="object-cover" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[15px] font-medium text-ink">{l.title}</span>
                <span className="block truncate text-[13px] text-muted">{l.place}</span>
              </span>
              <span className="text-[14px] font-semibold text-ink max-sm:order-last max-sm:w-full max-sm:pl-[94px] sm:w-[120px]">
                {formatPKR(l.price)}
                {l.purpose === "Rent" && <span className="text-[12px] font-normal text-muted"> /mo</span>}
              </span>
              <span className="hidden w-[170px] text-[13px] text-muted xl:block">
                {l.views} views · {l.enquiries} enquiries
              </span>
              <span className="text-right sm:w-[88px]">
                <Status>{l.status}</Status>
              </span>
            </li>
          ))}
        </ul>
      </Card>
      <Card title="Views">
        <TrendChart {...s} unit="Views" />
        <Stats items={[["This month", total(s.now).toLocaleString("en-US")], ["Last month", total(s.before).toLocaleString("en-US")], ["Best day", String(Math.max(...s.now))], ["Average a day", String(Math.round(total(s.now) / s.now.length))]]} />
      </Card>
      </div>
      <div className="space-y-[16px] lg:space-y-[20px]">
        <Card title="People asking">
          <ul>
            {ASKED.map((m) => (
              <li key={m.name} className="flex items-center gap-[12px] border-t border-line py-[11px] first:border-0 first:pt-0 last:pb-0">
                <Initials name={m.name} className="size-[40px] text-[13.5px]" />
                <span className="min-w-0 flex-1">
                  <span className="block text-[14px] font-semibold text-ink">{m.name}</span>
                  <span className="line-clamp-2 text-[13px] leading-snug text-muted">{m.msg}</span>
                </span>
                <span className="shrink-0 self-start pt-[2px] text-[12.5px] text-muted">{m.ago}</span>
              </li>
            ))}
          </ul>
        </Card>
        <Card title="Sell faster">
          <ul className="space-y-[14px]">
            {TIPS.map(({ icon: I, title, sub }) => (
              <li key={title} className="flex items-center gap-[12px]">
                <span className="grid size-[40px] shrink-0 place-items-center rounded-[11px] bg-brand-50 text-brand-600">
                  <I className="size-[18px]" strokeWidth={1.8} />
                </span>
                <span className="min-w-0">
                  <span className="block text-[14px] font-semibold text-ink">{title}</span>
                  <span className="block truncate text-[13px] text-muted">{sub}</span>
                </span>
              </li>
            ))}
          </ul>
        </Card>
      </div>
      </div>
      <SampleNote />
    </div>
  );
}
