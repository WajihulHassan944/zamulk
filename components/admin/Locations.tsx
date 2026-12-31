"use client";

import { useState } from "react";
import { MapPin, Plus } from "lucide-react";
import { Module, type Line } from "./Module";
import { Pills } from "../dash/kit";
import { Dropdown } from "../ui/Dropdown";
import { Field, Labelled } from "../ui/Field";
import { Sheet } from "../ui/Sheet";
import { TownSelect } from "../ui/TownSelect";
import { AREAS } from "@/lib/areas";
import { listings } from "@/lib/listings";
import { locations, useLocations } from "@/lib/locations";
import { makerOf } from "@/lib/makers";
import { TOWNS, townOf } from "@/lib/towns";

const count = (key: (l: (typeof listings)[number]) => string) => listings.reduce((m, l) => m.set(key(l), (m.get(key(l)) ?? 0) + 1), new Map<string, number>());
const IN_CITY = count((l) => l.city);
const IN_SOCIETY = count((l) => `${l.city}/${l.society}`);
const many = (n: number, one: string, more = `${one}s`) => `${n} ${n === 1 ? one : more}`;
const ACTS = { Published: [{ label: "Hide", to: "Hidden" }], Added: [{ label: "Hide", to: "Hidden" }], Hidden: [{ label: "Show again", to: "Published", main: true }] };

/** "33.65, 73.08", or a Google Maps link that holds the place. Null when it is neither. */
function spot(text: string) {
  const m = /(-?\d{1,2}\.\d+)\s*,\s*(-?\d{1,3}\.\d+)/.exec(decodeURIComponent(text.replace(/%(?![0-9a-f]{2})/gi, "%25")));
  if (!m) return null;
  const at = { lat: Number(m[1]), lng: Number(m[2]) };
  return at.lat > 23 && at.lat < 38 && at.lng > 60 && at.lng < 78 ? at : null;
}
const split = (t: string) => [...new Set(t.split(/[,\n]/).map((x) => x.trim()).filter(Boolean))];

/** Every city, society and block people can choose. What is added here shows in the search, the filters and Add property. */
export function AdminLocations() {
  const [what, setWhat] = useState<"Cities" | "Societies">("Cities");
  const [add, setAdd] = useState<"city" | "society" | null>(null);
  const places = useLocations();
  const off = (key: string) => places.hidden.includes(key);
  const newCity = new Set(places.cities.map((c) => c.slug));
  const newSociety = new Set(places.societies.map((s) => `${s.city}/${s.slug}`));
  const societies = AREAS.reduce((m, a) => m.set(a.city, (m.get(a.city) ?? 0) + 1), new Map<string, number>());

  const cities = TOWNS.map((t): Line & { n: number } => {
    const n = IN_CITY.get(t.name) ?? 0;
    const s = societies.get(t.slug) ?? 0;
    return { id: t.slug, title: t.name, sub: t.province, more: [n && many(n, "listing"), s && many(s, "society", "societies")].filter(Boolean).join(", ") || undefined, status: off(t.slug) ? "Hidden" : newCity.has(t.slug) ? "Added" : "Published", group: t.province, n: n + (newCity.has(t.slug) ? 1e6 : 0), facts: [["Province", t.province], ["Listings", String(n)], ["Societies", String(s)], ["On the map", `${t.lat.toFixed(4)}, ${t.lng.toFixed(4)}`]] };
  }).sort((a, b) => b.n - a.n);
  const all = AREAS.map((a): Line & { n: number } => {
    const id = `${a.city}/${a.slug}`;
    const n = IN_SOCIETY.get(`${a.cityName}/${a.name}`) ?? 0;
    return { id, title: a.name, sub: `${a.cityName}${makerOf(a) ? `. Made by ${makerOf(a)!.name}` : ""}`, more: `${many(n, "listing")}, ${many(a.blocks.length, "block")}`, status: off(id) || off(a.city) ? "Hidden" : newSociety.has(id) ? "Added" : "Published", group: a.cityName, n: n + (newSociety.has(id) ? 1e6 : 0), facts: [["City", a.cityName], ["Listings", String(n)], ["On the map", `${a.lat.toFixed(4)}, ${a.lng.toFixed(4)}`]] };
  }).sort((a, b) => b.n - a.n);

  return (
    <>
      <Module
        key={what}
        title="Locations"
        notes={what}
        sub="A city or society missing? Add it here and it shows in the search, the filters and Add property straight away."
        hint={what === "Cities" ? "Search cities" : "Search societies"}
        top={
          <div className="flex flex-wrap items-center gap-[10px]">
            <Pills label="Show" value={what} options={["Cities", "Societies"] as const} onChange={setWhat} />
            <button type="button" onClick={() => setAdd(what === "Cities" ? "city" : "society")} className="btn-primary flex h-[42px] items-center gap-[7px] rounded-full px-[18px] text-[14px] font-semibold">
              <Plus className="size-[17px]" /> {what === "Cities" ? "Add a city" : "Add a society"}
            </button>
          </div>
        }
        rows={what === "Cities" ? cities : all}
        tabs={what === "Cities" ? [...new Set(TOWNS.map((t) => t.province))] : [...new Set(all.map((l) => l.group!))]}
        by="group"
        acts={ACTS}
        onAct={(l, to) => locations.hide(l.id, to === "Hidden")}
        extra={(l, close) => (
          <>
            {what === "Societies" && <EditSociety key={l.id} id={l.id} />}
            {(newCity.has(l.id) || newSociety.has(l.id)) && (
              <button type="button" onClick={() => (close(), locations.remove(l.id))} className="mt-[14px] text-[14px] font-medium text-[#b42318] hover:underline">
                Remove {l.title}
              </button>
            )}
          </>
        )}
      />
      {add === "city" && <AddCity onClose={() => setAdd(null)} />}
      {add === "society" && <AddSociety onClose={() => setAdd(null)} />}
    </>
  );
}

function EditSociety({ id }: { id: string }) {
  const a = AREAS.find((x) => `${x.city}/${x.slug}` === id)!;
  const [name, setName] = useState(a.name);
  const [blocks, setBlocks] = useState(a.blocks.join(", "));
  const [saved, setSaved] = useState(false);
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (!name.trim()) return;
        locations.edit(a.city, a.slug, name, split(blocks));
        setSaved(true);
      }}
      className="mt-[18px] space-y-[14px]"
    >
      <Field label="Name" value={name} onChange={(e) => (setName(e.target.value), setSaved(false))} />
      <Labelled label="Blocks, phases or sectors">
        <textarea value={blocks} onChange={(e) => (setBlocks(e.target.value), setSaved(false))} rows={3} aria-label="Blocks, phases or sectors" className="block w-full resize-none rounded-[10px] border border-line px-[13px] py-[10px] text-[14.5px] leading-relaxed text-ink outline-none focus:border-brand-500" />
      </Labelled>
      <button disabled={!name.trim()} className="h-[42px] rounded-[11px] border border-line px-[18px] text-[14px] font-medium text-ink hover:border-brand-400 disabled:opacity-50">
        {saved ? "Saved" : "Save changes"}
      </button>
    </form>
  );
}

const SPOT_HINT = "Paste a Google Maps link or numbers like 33.65, 73.08.";
function Spot({ value, onChange, bad, without }: { value: string; onChange: (v: string) => void; bad: boolean; without: string }) {
  const at = spot(value);
  return (
    <div>
      <Field label="Place on the map (optional)" value={value} onChange={(e) => onChange(e.target.value)} placeholder="33.6500, 73.0800" hint={value ? undefined : `${SPOT_HINT} ${without}`} error={bad ? `We can’t read a place in Pakistan from that. ${SPOT_HINT}` : undefined} />
      {at && (
        <p className="mt-[5px] flex items-center gap-[6px] text-[12.5px] text-verified-dark">
          <MapPin className="size-[14px]" /> Found: {at.lat}, {at.lng}
        </p>
      )}
    </div>
  );
}

function AddCity({ onClose }: { onClose: () => void }) {
  const provinces = [...new Set(TOWNS.map((t) => t.province))];
  const [f, setF] = useState({ name: "", province: provinces[0], near: "", at: "" });
  const [error, setError] = useState<"" | "name" | "taken" | "at" | "near">("");
  const set = (p: Partial<typeof f>) => (setF({ ...f, ...p }), setError(""));
  const save = () => {
    const at = spot(f.at) ?? townOf(f.near);
    if (f.name.trim().length < 2) return setError("name");
    if (f.at.trim() && !spot(f.at)) return setError("at");
    if (!at) return setError("near");
    if (!locations.addCity(f.name, f.province, at)) return setError("taken");
    onClose();
  };
  return (
    <Sheet title="Add a city" onClose={onClose} footer={<button type="button" onClick={save} className="btn-primary h-[46px] w-full rounded-[11px] text-[15px] font-semibold">Add city</button>}>
      <div className="space-y-[16px]">
        <Field label="City or town" value={f.name} onChange={(e) => set({ name: e.target.value })} error={error === "name" ? "Enter the name." : error === "taken" ? "This city is already on the list. If it is hidden, show it again." : undefined} />
        <Labelled label="Province">
          <Dropdown label="Province" value={f.province} onChange={(province) => set({ province })} options={provinces.map((p) => ({ value: p, label: p }))} />
        </Labelled>
        <Labelled label="Closest big city">
          <TownSelect first="Choose" value={f.near} onChange={(near) => set({ near })} />
          {error === "near" && <p className="mt-[5px] text-[12.5px] text-[#b42318]">Choose the closest city, or give its place on the map.</p>}
        </Labelled>
        <Spot value={f.at} onChange={(at) => set({ at })} bad={error === "at"} without="Without it, the map opens on the closest big city." />
      </div>
    </Sheet>
  );
}

function AddSociety({ onClose }: { onClose: () => void }) {
  const [f, setF] = useState({ city: "", name: "", blocks: "", at: "" });
  const [error, setError] = useState<"" | "name" | "city" | "taken" | "at">("");
  const set = (p: Partial<typeof f>) => (setF({ ...f, ...p }), setError(""));
  const save = () => {
    if (!f.city) return setError("city");
    if (f.name.trim().length < 2) return setError("name");
    if (f.at.trim() && !spot(f.at)) return setError("at");
    if (!locations.addSociety(f.city, f.name, split(f.blocks), spot(f.at) ?? undefined)) return setError("taken");
    onClose();
  };
  return (
    <Sheet title="Add a society" onClose={onClose} footer={<button type="button" onClick={save} className="btn-primary h-[46px] w-full rounded-[11px] text-[15px] font-semibold">Add society</button>}>
      <div className="space-y-[16px]">
        <Labelled label="City">
          <TownSelect first="Choose a city" value={f.city} onChange={(city) => set({ city })} />
          {error === "city" && <p className="mt-[5px] text-[12.5px] text-[#b42318]">Choose the city it is in.</p>}
        </Labelled>
        <Field label="Society or area" value={f.name} onChange={(e) => set({ name: e.target.value })} error={error === "name" ? "Enter the name." : error === "taken" ? "This society is already on the list for that city." : undefined} />
        <Field label="Blocks, phases or sectors (optional)" value={f.blocks} onChange={(e) => set({ blocks: e.target.value })} placeholder="Block A, Block B, Executive" hint="Put a comma between them." />
        <Spot value={f.at} onChange={(at) => set({ at })} bad={error === "at"} without="Without it, the map opens on the city." />
      </div>
    </Sheet>
  );
}
