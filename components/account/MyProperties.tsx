"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { Camera, CircleCheck, Eye, MessageCircle, Plus, Tag } from "lucide-react";
import { Card, Initials, MoreLink, Nothing, PageTitle, SampleNote, Stats, Status, TrendChart, series, total } from "../dash/kit";
import { Facts } from "../dash/Facts";
import { PhotoSet } from "../ui/Photos";
import { Sheet } from "../ui/Sheet";
import { EXAMPLES, account, useAccount, type MyListing } from "@/lib/account";
import { PEOPLE } from "@/lib/enquiries";
import { formatPKR } from "@/lib/listings";
import { photosFor } from "@/lib/photoSets";
import { propertyRows } from "@/lib/property";
import { readMoney } from "@/lib/search";

const TIPS = [
  { icon: Camera, title: "Clear photos", sub: "Four or more, taken in daylight" },
  { icon: Tag, title: "The right price", sub: "Close to what others ask nearby" },
  { icon: CircleCheck, title: "Get it verified", sub: "Buyers trust the green tick" },
];
const month = (l: MyListing) => (l.purpose === "Rent" ? " a month" : "");

/** What the person has listed: small cards, each with its own views and enquiries below. Also the developer's listings page. */
export function MyProperties({ add = "/account/add" }: { add?: string }) {
  const mine = useAccount().listings;
  const all = [...mine, ...EXAMPLES];
  const [open, setOpen] = useState<string | null>(null);
  const shown = all.find((l) => l.id === open);
  const s = series("Month", 18, 2);
  const ago = (h: number) => (h < 1 ? `${Math.round(h * 60)} min` : h < 24 ? `${h} h` : "Yesterday");
  return (
    <>
      <PageTitle title="My properties" sub="Open one to see everything about it, or to change it.">
        <Link href={add} className="btn-primary flex h-[42px] items-center gap-[7px] rounded-full px-[18px] text-[14px] font-semibold">
          <Plus className="size-[17px]" /> Add property
        </Link>
      </PageTitle>
      {all.length ? (
        <ul className="grid grid-cols-2 gap-x-[12px] gap-y-[20px] sm:grid-cols-3 lg:gap-x-[18px] lg:gap-y-[26px] xl:grid-cols-5">
          {all.map((l) => (
            <li key={l.id} className="min-w-0">
              <button type="button" onClick={() => setOpen(l.id)} className="group block w-full overflow-hidden rounded-[16px] bg-white text-left ring-1 ring-line/80 transition hover:shadow-card hover:ring-brand-400">
                <span className="relative block aspect-[4/3] overflow-hidden bg-page">
                  <Image src={l.img} alt="" fill sizes="(min-width: 1280px) 220px, (min-width: 640px) 30vw, 46vw" unoptimized={l.img.startsWith("data:")} className="object-cover transition duration-500 group-hover:scale-[1.04]" />
                  <span className="absolute top-[8px] left-[8px] rounded-full bg-white">
                    <Status>{l.status}</Status>
                  </span>
                </span>
                <span className="block px-[12px] pt-[10px] pb-[12px]">
                  <span className="block truncate text-[15px] font-semibold text-ink">
                    {formatPKR(l.price)}
                    <span className="text-[12px] font-normal text-muted">{month(l)}</span>
                  </span>
                  <span className="mt-[1px] block truncate text-[13.5px] text-ink">{l.title}</span>
                  <span className="block truncate text-[12.5px] text-muted">{l.place}</span>
                </span>
              </button>
              <p className="mt-[8px] flex flex-wrap gap-x-[10px] gap-y-[3px] px-[2px] text-[12.5px] whitespace-nowrap text-muted sm:gap-x-[14px]">
                <span className="flex items-center gap-[5px]">
                  <Eye aria-hidden className="size-[14px]" strokeWidth={1.9} /> <b className="font-semibold text-ink tabular-nums">{l.views.toLocaleString("en-US")}</b> views
                </span>
                <span className="flex items-center gap-[5px]">
                  <MessageCircle aria-hidden className="size-[13px]" strokeWidth={1.9} /> <b className="font-semibold text-ink tabular-nums">{l.enquiries}</b> asked
                </span>
              </p>
            </li>
          ))}
        </ul>
      ) : (
        <Card>
          <Nothing text="Nothing listed yet." href={add} cta="Add a property" />
        </Card>
      )}

      <div className="mt-[26px] grid grid-cols-1 items-start gap-[16px] lg:grid-cols-[minmax(0,1fr)_340px] lg:gap-[20px]">
        <Card title="Views">
          <TrendChart {...s} unit="Views" />
          <Stats items={[["This month", total(s.now).toLocaleString("en-US")], ["Last month", total(s.before).toLocaleString("en-US")], ["Best day", String(Math.max(...s.now))], ["Average a day", String(Math.round(total(s.now) / s.now.length))]]} />
        </Card>
        <div className="space-y-[16px] lg:space-y-[20px]">
          <Card title="People asking" action={add === "/account/add" && <MoreLink href="/account/enquiries?tab=people">See all</MoreLink>}>
            <ul>
              {PEOPLE.slice(0, 3).map((m) => (
                <li key={m.id} className="flex items-center gap-[12px] border-t border-line py-[11px] first:border-0 first:pt-0 last:pb-0">
                  <Initials name={m.name} className="size-[40px] text-[13.5px]" />
                  <span className="min-w-0 flex-1">
                    <span className="block text-[14px] font-semibold text-ink">{m.name}</span>
                    <span className="line-clamp-2 text-[13px] leading-snug text-muted">{m.said.findLast((x) => !x.me)?.text}</span>
                  </span>
                  <span className="shrink-0 self-start pt-[2px] text-[12.5px] text-muted">{ago(m.hours)}</span>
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
      {shown && <Opened key={shown.id} l={shown} own={mine.includes(shown)} onClose={() => setOpen(null)} />}
    </>
  );
}

function Opened({ l, own, onClose }: { l: MyListing; own: boolean; onClose: () => void }) {
  const [price, setPrice] = useState("");
  const [sure, setSure] = useState(false);
  const typed = readMoney(price) ?? 0;
  const done = l.purpose === "Rent" ? "Mark as rented" : "Mark as sold";
  const btn = "h-[44px] rounded-[11px] border border-line px-[16px] text-[14px] font-medium text-ink transition hover:border-brand-400";
  return (
    <Sheet title={`${l.title}, ${l.id}`} onClose={onClose}>
      <PhotoSet photos={l.photos ?? photosFor(l.details?.kind ?? l.title, l.img)} title={l.title} />
      <div className="mt-[16px] flex items-start justify-between gap-[12px]">
        <div>
          <p className="font-display text-[24px] leading-none font-bold text-ink">
            {formatPKR(l.price)}
            <span className="text-[14px] font-medium text-muted">{month(l)}</span>
          </p>
          <p className="mt-[6px] text-[14px] text-muted">{l.place}</p>
        </div>
        <Status>{l.status}</Status>
      </div>
      <p className="mt-[12px] text-[14px] text-ink">
        {l.views.toLocaleString("en-US")} views and {l.enquiries} enquiries since {l.added}.
      </p>
      {l.status === "Rejected" && <p className="mt-[12px] rounded-[12px] bg-[#fdf0ef] px-[14px] py-[10px] text-[13.5px] text-[#8f1f16]">Not approved{l.why ? `: ${l.why}` : ""}. Remove it and add it again once it is corrected.</p>}
      {l.details && <Facts rows={propertyRows(l.details)} className="mt-[12px] border-t border-line pt-[4px]" />}
      {own ? (
        <div className="mt-[18px] space-y-[12px]">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!typed) return;
              account.editListing(l.id, { price: typed });
              setPrice("");
            }}
            className="flex gap-[8px]"
          >
            <input value={price} onChange={(e) => setPrice(e.target.value)} aria-label="New price" placeholder="New price, e.g. 3.1 crore" className="h-[44px] min-w-0 flex-1 rounded-[11px] border border-[#d6e0ec] px-[13px] text-[16px] text-ink outline-none focus:border-brand-400 focus:ring-4 focus:ring-brand-400/15 sm:text-[14.5px]" />
            <button disabled={!typed} className="btn-primary h-[44px] shrink-0 rounded-[11px] px-[18px] text-[14px] font-semibold disabled:opacity-50">
              Change price
            </button>
          </form>
          <div className="flex flex-wrap gap-[8px]">
            {l.status !== "Sold" && (
              <button type="button" onClick={() => account.setStatus(l.id, "Sold")} className={btn}>
                {done}
              </button>
            )}
            <button type="button" onClick={() => (sure ? (account.removeListing(l.id), onClose()) : setSure(true))} className={sure ? "h-[44px] rounded-[11px] bg-[#b42318] px-[16px] text-[14px] font-medium text-white" : btn}>
              {sure ? "Yes, remove it" : "Remove listing"}
            </button>
          </div>
        </div>
      ) : (
        <p className="mt-[16px] text-[13px] text-muted">This is an example listing. Yours can be changed here.</p>
      )}
    </Sheet>
  );
}
