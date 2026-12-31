"use client";

import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { decide, edit, useQueue } from "./data";
import { Module, type Line } from "./Module";
import { showPhone, useAccount } from "@/lib/account";
import { detailRows } from "@/lib/details";
import { kindOf } from "@/lib/kinds";
import { formatPKR, listings } from "@/lib/listings";
import { locations, useLocations } from "@/lib/locations";
import { photosFor } from "@/lib/photoSets";
import { pkr } from "@/lib/projects";
import { propertyRows } from "@/lib/property";
import { readMoney } from "@/lib/search";

const NO = ["The photos are not clear", "The price looks wrong", "The address is missing", "It is already listed", "Papers are missing"];
const month = (rent: boolean) => (rent ? " a month" : "");
/** What is on the site already. Worked out once: only hiding changes it. */
const SITE = listings.map((l): Line => ({
  id: l.id,
  title: `${l.title}, ${formatPKR(l.price)}${month(l.purpose === "rent")}`,
  sub: `${l.society}, ${l.city}. ${l.agency}`,
  img: l.img,
  photos: photosFor(l.kind, l.img),
  href: l.path,
  status: "Live",
  facts: [
    ["Number on the site", String(l.num)], ["For", l.purpose === "rent" ? "Rent" : "Sale"], ["Price", formatPKR(l.price) + month(l.purpose === "rent")], ["Type", kindOf(l.kind)?.label ?? l.type], ["Size", l.area],
    ["City", l.city], ["Society", l.society], ["Block", l.block], ...(l.beds ? [["Bedrooms", String(l.beds)] as [string, string]] : []), ...(l.baths ? [["Bathrooms", String(l.baths)] as [string, string]] : []),
    ...detailRows(l), ...(l.plan ? [["Instalments", `${pkr(l.plan.down)} on booking, then ${pkr(l.plan.monthly)} for ${l.plan.months} months`] as [string, string]] : []),
    ["Posted by", l.agency], ["Checked by Zamulk", l.verified ? "Yes" : "No"], ["Last confirmed", l.confirmedHours < 24 ? `${l.confirmedHours} h ago` : `${Math.round(l.confirmedHours / 24)} days ago`], ["Features", l.tags.join(", ") || "None"],
  ],
}));

/** Every listing: what is waiting, and everything on the site. */
export function AdminListings() {
  const q = useSearchParams().get("q") ?? "";
  const queue = useQueue();
  const { accounts } = useAccount().everyone;
  const hidden = useLocations().hidden;
  const sent = queue.map((l): Line => {
    const owner = accounts.find((u) => u.phone === l.owner);
    return {
      id: l.id,
      title: `${l.title}, ${formatPKR(l.price)}${month(l.purpose === "Rent")}`,
      sub: `${l.place}. ${l.by}, ${l.added}`,
      more: l.status === "Rejected" && l.why ? `Reason: ${l.why}` : undefined,
      img: l.img,
      photos: l.photos ?? photosFor(l.details?.kind ?? l.title, l.img),
      status: l.status,
      phone: owner?.phone,
      facts: [
        ["Listing", l.id], ["For", l.purpose === "Rent" ? "Rent" : "Sale"], ["Sent", l.added], ["Posted by", l.by],
        ...(owner ? ([["Owner’s name", owner.name], ["Mobile", showPhone(owner.phone)], ["Lives in", owner.overseas || owner.city || "Pakistan"]] as [string, string][]) : []),
        ["Views", l.views.toLocaleString("en-US")], ["Enquiries", String(l.enquiries)], ...(l.details ? propertyRows(l.details) : []),
      ],
    };
  });
  const rows = [...sent, ...SITE.map((l) => (hidden.includes(l.id) ? { ...l, status: "Hidden" } : l))];
  return (
    <Module
      key={q}
      title="Listings"
      sub="Open one to see every detail and photo before you decide."
      hint="Search by place, number or seller"
      first={q}
      start={q ? undefined : "In review"}
      rows={rows}
      tabs={["In review", "Live", "Rejected", "Hidden", ...(rows.some((r) => r.status === "Sold") ? ["Sold"] : [])]}
      acts={{
        "In review": [{ label: "Reject", to: "Rejected", ask: NO }, { label: "Approve", to: "Live", main: true }],
        Live: [{ label: "Hide", to: "Hidden" }],
        Hidden: [{ label: "Show again", to: "Live", main: true }],
        Rejected: [{ label: "Look again", to: "In review" }],
      }}
      onAct={(l, to, why) => {
        const mine = queue.some((x) => x.id === l.id);
        if (!mine) return locations.hide(l.id, to === "Hidden");
        decide(l.id, to === "Hidden" ? "In review" : (to as "Live" | "Rejected" | "In review"), why);
      }}
      extra={(l) => {
        const mine = queue.find((x) => x.id === l.id);
        return mine && <Edit key={mine.id} id={mine.id} title={mine.title} price={mine.price} />;
      }}
    />
  );
}

/** The team can put right a small mistake instead of sending the listing back. */
function Edit({ id, title, price }: { id: string; title: string; price: number }) {
  const [f, setF] = useState({ title, price: formatPKR(price).replace(/^PKR\s*/, "") });
  const [saved, setSaved] = useState(false);
  const typed = readMoney(f.price) ?? 0;
  const input = "mt-[6px] h-[44px] w-full rounded-[11px] border border-[#d6e0ec] px-[13px] text-[16px] text-ink outline-none focus:border-brand-400 focus:ring-4 focus:ring-brand-400/15 sm:text-[14.5px]";
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (!f.title.trim() || !typed) return;
        edit(id, { title: f.title.trim(), price: typed });
        setSaved(true);
      }}
      className="mt-[18px] grid items-end gap-[10px] sm:grid-cols-[1.2fr_1fr_auto]"
    >
      <label className="text-[14px] font-medium text-ink">
        Title
        <input value={f.title} onChange={(e) => (setF({ ...f, title: e.target.value }), setSaved(false))} className={`${input} font-normal`} />
      </label>
      <label className="text-[14px] font-medium text-ink">
        Price
        <input value={f.price} onChange={(e) => (setF({ ...f, price: e.target.value }), setSaved(false))} className={`${input} font-normal`} />
      </label>
      <button disabled={!f.title.trim() || !typed} className="h-[44px] rounded-[11px] border border-line px-[16px] text-[14px] font-medium text-ink hover:border-brand-400 disabled:opacity-50">
        {saved ? "Saved" : "Save"}
      </button>
    </form>
  );
}
