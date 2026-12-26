"use client";

import Image from "next/image";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import type { ReactNode } from "react";
import { CalendarDays, Calculator, Camera, CircleCheck, Eye, Heart, House, Map, MessageCircle, Search, Wallet } from "lucide-react";
import { Card, Greeting, Initials, Kpi, MoreLink, SampleNote, Stats, Status, TrendChart, series, total } from "../dash/kit";
import { HomeCard } from "../home/HomeListings";
import { PersonalShell } from "./PersonalShell";
import { SignedIn } from "./SignedIn";
import { EXAMPLES, account, useAccount } from "@/lib/account";
import { formatPKR, listings, type Listing } from "@/lib/listings";
import { BUY } from "@/lib/routes";
import { useShortlist } from "@/lib/shortlist";

const byId = (ids: string[]) => ids.map((id) => listings.find((l) => l.id === id)).filter((l): l is Listing => !!l);

/** One account for people who buy and sell: two tabs, one login. */
export function AccountPage() {
  const selling = useSearchParams().get("tab") === "selling";
  return (
    <SignedIn next={selling ? "/account?tab=selling" : "/account"}>
      <Inside selling={selling} />
    </SignedIn>
  );
}

function Inside({ selling }: { selling: boolean }) {
  const { user } = useAccount();
  if (!user) return null;
  return <PersonalShell at={selling ? "selling" : "buying"}>{selling ? <Selling name={user.name} /> : <Buying name={user.name} />}</PersonalShell>;
}

function Empty({ text, href, cta }: { text: string; href: string; cta: string }) {
  return (
    <div className="py-[22px] text-center">
      <p className="text-[14px] text-muted">{text}</p>
      <Link href={href} className="mt-[12px] inline-grid h-[40px] place-items-center rounded-full px-[18px] text-[14px] font-medium text-brand-700 ring-1 ring-brand-200 hover:bg-brand-50">
        {cta}
      </Link>
    </div>
  );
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
  { icon: Map, title: "See it on the map", sub: "Schools, mosques and roads nearby", href: "/search-on-maps" },
  { icon: Calculator, title: "Convert the area", sub: "Marla, kanal and square feet", href: "/calculate-area" },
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

function Buying({ name }: { name: string }) {
  const { visits } = useAccount();
  const { saved, leads, recent } = useShortlist();
  const homes = byId(saved);
  const seen = byId(recent).slice(0, 4);
  const more = listings.filter((l) => !saved.includes(l.id)).slice(0, 3);
  const asked = leads.map((l) => ({ ...l, home: listings.find((x) => x.id === l.id) })).filter((l) => l.home);
  return (
    <div className="space-y-[16px] lg:space-y-[20px]">
      <Greeting name={name}>
        <Link href={BUY} className="flex h-[42px] items-center gap-[8px] rounded-full bg-white px-[18px] text-[14px] font-medium text-ink ring-1 ring-line hover:ring-brand-400">
          <Search className="size-[16px]" /> Find a home
        </Link>
      </Greeting>
      <div className="grid grid-cols-3 gap-[10px] lg:gap-[20px]">
        <Kpi icon={Heart} label="Saved" value={String(homes.length)} />
        <Kpi icon={CalendarDays} label="Visits" value={String(visits.length)} />
        <Kpi icon={MessageCircle} label="Enquiries" value={String(asked.length)} />
      </div>
      <div className="grid grid-cols-1 items-start gap-[16px] lg:grid-cols-[minmax(0,1fr)_340px] lg:gap-[20px] xl:grid-cols-[minmax(0,1fr)_380px]">
        <div className="space-y-[16px] lg:space-y-[20px]">
        <Card id="saved" title="Saved homes">
          {homes.length ? (
            <div className="grid gap-[14px] sm:grid-cols-2 xl:grid-cols-3">
              {homes.map((l, i) => (
                <HomeCard key={l.id} l={l} i={i} />
              ))}
            </div>
          ) : (
            <Empty text="Tap the heart on any home to keep it here." href={BUY} cta="Browse homes" />
          )}
        </Card>
        <Card title="Homes you may like" action={<MoreLink href={BUY}>See all</MoreLink>}>
          <div className="grid gap-[14px] sm:grid-cols-2 xl:grid-cols-3">
            {more.map((l, i) => (
              <HomeCard key={l.id} l={l} i={i} />
            ))}
          </div>
        </Card>
        </div>
        <div className="space-y-[16px] lg:space-y-[20px]">
          <Card id="visits" title="Visits">
            {visits.length ? (
              <ul>
                {visits.map((v) => {
                  const l = listings.find((x) => x.id === v.id);
                  return (
                    l && (
                      <Row key={v.id} l={l}>
                        {v.day}, {v.time} ·{" "}
                        <button onClick={() => account.cancelVisit(v.id)} className="text-brand-600 hover:underline">
                          Cancel
                        </button>
                      </Row>
                    )
                  );
                })}
              </ul>
            ) : (
              <p className="text-[14px] text-muted">Book a visit from any property page.</p>
            )}
          </Card>
          <Card id="enquiries" title="Enquiries">
            {asked.length ? (
              <ul>
                {asked.slice(0, 4).map((e) => (
                  <Row key={e.at} l={e.home!}>
                    {e.via === "whatsapp" ? "WhatsApp" : "Call"} to {e.home!.agency}
                  </Row>
                ))}
              </ul>
            ) : (
              <p className="text-[14px] text-muted">Agents you contact show up here.</p>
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
                {seen.map((l) => (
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

function Selling({ name }: { name: string }) {
  const mine = useAccount().listings;
  const all = [...mine, ...EXAMPLES];
  const s = series("Month", 18, 2);
  const sum = (k: "views" | "enquiries") => all.reduce((t, l) => t + l[k], 0);
  return (
    <div className="space-y-[16px] lg:space-y-[20px]">
      <Greeting name={name} />
      <div className="grid grid-cols-3 gap-[10px] lg:gap-[20px]">
        <Kpi icon={House} label="Live" value={String(all.filter((l) => l.status === "Live").length)} />
        <Kpi icon={Eye} label="Views" value={sum("views").toLocaleString("en-US")} trend={s.now.slice(0, 8)} />
        <Kpi icon={MessageCircle} label="Enquiries" value={String(sum("enquiries"))} trend={[1, 2, 2, 4, 3, 5, 4, 6]} />
      </div>
      <div className="grid grid-cols-1 items-start gap-[16px] lg:grid-cols-[minmax(0,1fr)_340px] lg:gap-[20px] xl:grid-cols-[minmax(0,1fr)_380px]">
      <div className="space-y-[16px] lg:space-y-[20px]">
      <Card title="My properties" action={<MoreLink href="/add-property">Add property</MoreLink>}>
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
