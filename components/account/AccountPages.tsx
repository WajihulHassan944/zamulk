"use client";

import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { CalendarDays, Calculator, Gavel, Heart, MessageCircle, Tag, Wallet } from "lucide-react";
import { Card, Greeting, Kpi, MoreLink, Nothing, PageTitle, Status } from "../dash/kit";
import { Finish } from "../dash/Finish";
import { HomeCard } from "../home/HomeListings";
import { EXAMPLES, account, useAccount } from "@/lib/account";
import { useAskedIds } from "@/lib/asked";
import { formatPKR, listings, type Listing } from "@/lib/listings";
import { PERSON, answersOf } from "@/lib/profile";
import { BUY } from "@/lib/routes";
import { useShortlist } from "@/lib/shortlist";

const byId = (ids: string[]) => ids.map((id) => listings.find((l) => l.id === id)).filter((l): l is Listing => !!l);
/** Visits and enquiries, each with the home it is about. */
function useMine() {
  const { visits } = useAccount();
  const { saved, recent } = useShortlist();
  const home = (id: string) => listings.find((l) => l.id === id);
  return {
    homes: byId(saved),
    seen: byId(recent),
    visits: visits.flatMap((v) => (home(v.id) ? [{ ...v, home: home(v.id)! }] : [])),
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
  { icon: Gavel, title: "Bid in the auction room", sub: "The highest offer wins", href: "/account/auction" },
];
export function Overview() {
  const { user, listings: listed } = useAccount();
  const { homes, seen, visits } = useMine();
  const asked = useAskedIds().length;
  const mine = [...listed, ...EXAMPLES];
  if (!user) return null;
  return (
    <div className="space-y-[16px] lg:space-y-[20px]">
      <Greeting name={user.name} />
      <Finish pages={PERSON} v={answersOf(PERSON, user)} href="/account/settings#about" why="It helps us find the right homes and buyers for you." />
      <div className="grid grid-cols-2 gap-[10px] lg:grid-cols-4 lg:gap-[20px]">
        <Kpi icon={Heart} label="Saved homes" value={String(homes.length)} href="/account/saved" />
        <Kpi icon={CalendarDays} label="Visits" value={String(visits.length)} href="/account/visits" />
        <Kpi icon={MessageCircle} label="Enquiries" value={String(asked)} href="/account/enquiries" />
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
