"use client";

import Link from "next/link";
import { useRef, useState, type ReactNode } from "react";
import { BadgeCheck, CheckCircle2, ImagePlus, Minus, Plus, Video, X } from "lucide-react";
import { Dropdown } from "../ui/Dropdown";
import { PhotoSet } from "../ui/Photos";
import { TownSelect } from "../ui/TownSelect";
import { account, useAccount } from "@/lib/account";
import { GROUPS, groupOf, kindOf } from "@/lib/kinds";
import { shrink } from "@/lib/photo";
import { AGE_CHOICES, FACING_CHOICES, FLOOR_CHOICES, NEW_PROPERTY, ROAD_CHOICES, asks, propertyRows, type PropertyDetails } from "@/lib/property";
import { pkr, rateFor, RATES_NOTE } from "@/lib/rates";
import { areasIn, placeAt } from "@/lib/search";
import { townName } from "@/lib/towns";

const STEPS = ["The property", "What it has", "Price and photos", "Check and publish"];
const UNITS = [{ value: "Marla", label: "Marla" }, { value: "Kanal", label: "Kanal" }, { value: "sq ft", label: "Sq ft" }, { value: "sq yd", label: "Sq yd" }];
const MARLA: Record<string, number> = { Marla: 1, Kanal: 20, "sq ft": 1 / 225, "sq yd": 1 / 25 };
const MIN_PHOTOS = 4;
const MAX_PHOTOS = 12;
const OTHER = "other";

const field = "h-[46px] w-full rounded-[11px] border border-[#d6e0ec] bg-white px-[13px] text-[16px] text-ink outline-none transition placeholder:text-muted focus:border-brand-400 focus:ring-4 focus:ring-brand-400/15 sm:text-[15px]";
const pickBox = `${field} flex items-center gap-[8px] text-left`;
const digits = (v: string) => Number(v.replace(/\D/g, ""));
const flip = (all: string[], one: string) => (all.includes(one) ? all.filter((x) => x !== one) : [...all, one]);

/** List a property in four short steps. It asks for everything people can filter by, so the right buyers find it; only the basics are required. */
export function AddPropertyPage({ inside }: { /** in a dashboard, which has its own frame */ inside?: boolean }) {
  const { user } = useAccount();
  const [step, setStep] = useState(0);
  const [purpose, setPurpose] = useState<"Sell" | "Rent">("Sell");
  const [d, setD] = useState<PropertyDetails>({ ...NEW_PROPERTY, beds: 3, baths: 3 });
  const [size, setSize] = useState("");
  const [price, setPrice] = useState("");
  const [photos, setPhotos] = useState<string[]>([]);
  const [photoError, setPhotoError] = useState("");
  const [done, setDone] = useState(false);
  const file = useRef<HTMLInputElement>(null);
  const set = (next: Partial<PropertyDetails>) => setD((was) => ({ ...was, ...next }));

  const rent = purpose === "Rent";
  const group = groupOf(d.kind)!;
  const ask = asks(d.kind);
  const societies = areasIn(d.city);
  const known = d.area && d.area !== OTHER ? placeAt(d.city, d.area)?.area : undefined;
  const plan = !rent && d.pay === "installments";
  const more = Math.max(0, MIN_PHOTOS - photos.length);
  const priceN = digits(price);
  const sizeN = Number(size);
  const cityName = townName(d.city) ?? "";
  const areaName = known?.name ?? d.areaName.trim();
  const title = `${sizeN ? `${size} ${d.unit} ` : ""}${kindOf(d.kind)!.label.toLowerCase()}`.replace(/^./, (c) => c.toUpperCase());
  const missing = [
    !d.city ? "Choose the city" : !areaName ? "Add the society or area" : sizeN > 0 ? "" : "Add the size",
    "",
    !priceN ? (rent ? "Add the rent" : "Add the price") : plan && !(d.down && d.monthly) ? "Add the booking amount and the monthly amount" : more ? `Add ${more} more ${more === 1 ? "photo" : "photos"}` : "",
    "",
  ][step];

  const rate = d.kind === "house" || (d.kind === "plot" && !rent) ? rateFor(d.city, areaName, rent ? "rent" : d.kind === "plot" ? "plots" : "homes") : null;
  const typical = rate && sizeN ? rate.v * sizeN * MARLA[d.unit] : 0;
  /** Only what this kind of property is asked about, tidied up. */
  const full: PropertyDetails = {
    ...d,
    size: sizeN,
    cityName,
    areaName,
    beds: ask.rooms ? d.beds : 0,
    baths: ask.rooms ? d.baths : 0,
    storeys: ask.storeys ? d.storeys : 0,
    floor: ask.floor ? d.floor : "",
    age: ask.age ? d.age : "",
    facing: ask.facing ? d.facing : "",
    road: ask.facing ? d.road : "",
    street: ask.address ? d.street.trim() : "",
    no: ask.address ? d.no.trim() : "",
    tags: d.tags.filter((t) => ask.tags.includes(t)),
    has: d.has.filter((h) => ask.has.some(([, all]) => all.includes(h))),
    ballot: ask.plot ? d.ballot : "",
    poss: ask.plot ? d.poss : "",
    pay: rent ? "" : d.pay || "cash",
    down: plan ? d.down : 0,
    monthly: plan ? d.monthly : 0,
    note: d.note.trim(),
    tour: d.tour.trim(),
  };

  const addPhotos = async (files: FileList | null) => {
    setPhotoError("");
    try {
      const next = await Promise.all([...(files ?? [])].slice(0, MAX_PHOTOS - photos.length).map((f) => shrink(f, 800)));
      setPhotos((p) => [...p, ...next]);
    } catch {
      setPhotoError("One of those files isn’t a photo we can read. Please use JPG or PNG.");
    }
  };
  const publish = () => {
    const now = new Date();
    account.addListing({
      id: `ZM-${String(now.getTime()).slice(-5)}`,
      title,
      place: [full.block, areaName, cityName].filter(Boolean).join(", "),
      price: priceN,
      purpose,
      img: photos[0],
      photos,
      details: full,
      status: "In review",
      views: 0,
      enquiries: 0,
      added: now.toLocaleDateString("en-GB", { day: "numeric", month: "short" }),
    });
    setDone(true);
    window.scrollTo({ top: 0 });
  };
  const again = () => {
    setStep(0);
    setSize("");
    setPrice("");
    set({ no: "", street: "", note: "", tour: "", tags: [], has: [] });
    setPhotos([]);
    setDone(false);
  };
  const go = (to: number) => {
    setStep(to);
    window.scrollTo({ top: 0 });
  };

  const Box = inside ? "div" : "main";
  if (done)
    return (
      <Box className="mx-auto grid min-h-[60vh] max-w-[480px] place-content-center px-[16px] py-[48px] text-center">
        <CheckCircle2 className="mx-auto size-[52px] text-verified" strokeWidth={1.6} />
        <h1 className="font-display mt-[14px] text-[26px] font-bold text-ink">Sent for review</h1>
        <p className="mt-[8px] text-[15px] text-muted">We check every listing before it goes live. You can follow it in your dashboard.</p>
        <div className="mt-[22px] flex justify-center gap-[10px]">
          <Link href={user?.role === "agent" ? "/desk/listings" : user?.role === "developer" ? "/developer/listings" : "/account/listings"} className="btn-primary grid h-[46px] place-items-center rounded-[11px] px-[22px] text-[14.5px] font-semibold">
            My listings
          </Link>
          <button onClick={again} className="h-[46px] rounded-[11px] border border-line px-[22px] text-[14.5px] font-semibold text-ink hover:border-brand-400">
            Add another
          </button>
        </div>
      </Box>
    );

  return (
    <Box className={inside ? "max-w-[760px] rounded-[20px] bg-white p-[18px] ring-1 ring-line/80 sm:p-[30px]" : "mx-auto max-w-[700px] px-[16px] pt-[24px] pb-[48px] lg:pt-[40px] lg:pb-[72px]"}>
      <h1 className="font-display text-[26px] leading-tight font-bold text-ink lg:text-[32px]">List your property</h1>
      <div className="mt-[14px] flex items-center gap-[12px]">
        <div className="flex flex-1 gap-[6px]" aria-hidden>
          {STEPS.map((s, i) => (
            <span key={s} className={`h-[4px] flex-1 rounded-full transition-colors duration-300 ${i <= step ? "bg-brand-600" : "bg-line"}`} />
          ))}
        </div>
        <span className="text-[13px] text-muted">
          Step {step + 1} of {STEPS.length}
        </span>
      </div>

      <form
        key={step}
        className="pop-in mt-[24px]"
        onSubmit={(e) => {
          e.preventDefault();
          if (missing) return;
          if (step === STEPS.length - 1) return publish();
          go(step + 1);
        }}
      >
        <h2 className="text-[19px] font-semibold text-ink">{STEPS[step]}</h2>

        {step === 0 && (
          <div className="mt-[16px] space-y-[20px]">
            <Field label="I want to">
              <Choice
                value={purpose}
                onChange={(v) => {
                  setPurpose(v as "Sell" | "Rent");
                  // Nobody rents a plot here, so the search does not offer it either
                  if (v === "Rent" && group === "plots") set({ kind: "house" });
                }}
                options={[["Sell", "Sell"], ["Rent", "Rent out"]]}
              />
            </Field>
            <Field label="Property type">
              <div role="group" aria-label="Kind of property" className="flex rounded-[12px] bg-page p-[4px]">
                {GROUPS.filter((g) => !rent || g.value !== "plots").map((g) => (
                  <button key={g.value} type="button" aria-pressed={group === g.value} onClick={() => group !== g.value && set({ kind: g.kinds[0].value })} className={`h-[40px] flex-1 rounded-[9px] text-[14.5px] font-medium transition ${group === g.value ? "bg-white text-ink shadow-soft" : "text-ink/60 hover:text-ink"}`}>
                    {g.label}
                  </button>
                ))}
              </div>
              <div className="mt-[10px]">
                <Choice value={d.kind} onChange={(kind) => set({ kind })} options={GROUPS.find((g) => g.value === group)!.kinds.map((k) => [k.value, k.label] as const)} />
              </div>
            </Field>
            <div className="grid gap-[14px] sm:grid-cols-2">
              <Field label="City">
                <TownSelect value={d.city} onChange={(city) => set({ city, area: "", areaName: "", block: "" })} buttonClass={pickBox} />
              </Field>
              {societies.length > 0 && (
                <Field label="Society or area">
                  <Dropdown label="Society or area" value={d.area} onChange={(area) => set({ area, areaName: "", block: "" })} find="Type a society" buttonClass={pickBox} options={[{ value: "", label: "Choose an area" }, { value: OTHER, label: "Not in this list" }, ...societies]} />
                </Field>
              )}
            </div>
            {d.city && (d.area === OTHER || !societies.length) && (
              <Field label="Name of the area">
                <input value={d.areaName} onChange={(e) => set({ areaName: e.target.value })} aria-label="Name of the area" className={field} />
              </Field>
            )}
            {ask.address && areaName && (
              <div className="grid grid-cols-2 gap-[14px] sm:grid-cols-3">
                <div className="max-sm:col-span-2">
                  <Field label="Block or sector" optional>
                    {known && known.blocks.length > 0 ? (
                      <Dropdown label="Block or sector" value={d.block} onChange={(block) => set({ block })} find="Type a block" buttonClass={pickBox} options={[{ value: "", label: "Choose" }, ...known.blocks.map((b) => ({ value: b, label: b }))]} />
                    ) : (
                      <input value={d.block} onChange={(e) => set({ block: e.target.value })} aria-label="Block or sector" className={field} />
                    )}
                  </Field>
                </div>
                <Field label="Street" optional>
                  <input value={d.street} onChange={(e) => set({ street: e.target.value.slice(0, 20) })} placeholder="12" aria-label="Street" className={field} />
                </Field>
                <Field label={group === "plots" ? "Plot number" : group === "homes" ? "House number" : "Unit number"} optional>
                  <input value={d.no} onChange={(e) => set({ no: e.target.value.slice(0, 20) })} placeholder="214" aria-label="Number" className={field} />
                </Field>
                <p className="col-span-full -mt-[6px] text-[12.5px] text-muted">People search by street too. The number itself is only shown to our team.</p>
              </div>
            )}
            <Field label="Size">
              <div className="grid grid-cols-[1fr_130px] gap-[10px]">
                <input value={size} onChange={(e) => setSize(e.target.value.replace(/[^\d.]/g, ""))} inputMode="decimal" placeholder="10" aria-label="Size" className={field} />
                <Dropdown label="Unit" value={d.unit} onChange={(unit) => set({ unit })} options={UNITS} align="right" buttonClass={pickBox} />
              </div>
            </Field>
            {ask.rooms && (
              <div className="grid grid-cols-2 gap-[14px]">
                <Counter label="Bedrooms" value={d.beds} onChange={(beds) => set({ beds })} />
                <Counter label="Bathrooms" value={d.baths} onChange={(baths) => set({ baths })} />
              </div>
            )}
          </div>
        )}

        {step === 1 && (
          <div className="mt-[4px]">
            <p className="text-[14px] text-muted">Tap what is true and skip what you don’t know. Buyers filter by these, so each one helps them find you.</p>
            <div className="mt-[20px] space-y-[22px]">
              {ask.plot && (
                <div className="grid gap-[18px] sm:grid-cols-2">
                  <Field label="Is it balloted?">
                    <Choice clear value={d.ballot} onChange={(ballot) => set({ ballot })} options={[["yes", "Balloted"], ["no", "Not balloted"]]} />
                  </Field>
                  <Field label="Possession">
                    <Choice clear value={d.poss} onChange={(poss) => set({ poss })} options={[["yes", "Given"], ["no", "Not yet"]]} />
                  </Field>
                </div>
              )}
              {ask.storeys && (
                <Field label="Storeys">
                  <Choice clear value={d.storeys ? String(d.storeys) : ""} onChange={(v) => set({ storeys: Number(v) })} options={[["1", "Single"], ["2", "Double"], ["3", "Triple"], ["4", "4 or more"]]} />
                </Field>
              )}
              {ask.floor && (
                <Field label="Which floor is it on?">
                  <Choice clear value={d.floor} onChange={(floor) => set({ floor })} options={FLOOR_CHOICES.map((f) => [f.value, f.label] as const)} />
                </Field>
              )}
              {ask.age && (
                <Field label="How old is it?">
                  <Choice clear value={d.age} onChange={(age) => set({ age })} options={AGE_CHOICES.map((a) => [a.value, a.label] as const)} />
                </Field>
              )}
              {ask.facing && (
                <div className="grid gap-[22px] sm:grid-cols-2">
                  <Field label="It faces">
                    <Choice clear value={d.facing} onChange={(facing) => set({ facing })} options={FACING_CHOICES.map((f) => [f.value, f.label] as const)} />
                  </Field>
                  <Field label="Road in front">
                    <Choice clear value={d.road} onChange={(road) => set({ road })} options={ROAD_CHOICES.map((r) => [r.value, r.label] as const)} />
                  </Field>
                </div>
              )}
              {ask.tags.length > 0 && (
                <Field label="Features">
                  <Several all={ask.tags} value={d.tags} onChange={(tags) => set({ tags })} />
                </Field>
              )}
              {ask.has.map(([label, all]) => (
                <Field key={label} label={label}>
                  <Several all={all} value={d.has} onChange={(has) => set({ has })} />
                </Field>
              ))}
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="mt-[16px] space-y-[22px]">
            <Field label={rent ? "Rent per month (PKR)" : "Price (PKR)"}>
              <input value={priceN ? priceN.toLocaleString("en-US") : ""} onChange={(e) => setPrice(e.target.value)} inputMode="numeric" placeholder={rent ? "120,000" : "32,500,000"} aria-label={rent ? "Rent per month" : "Price"} className={field} />
              {priceN > 0 && <p className="mt-[6px] text-[14px] font-medium text-ink">{pkr(priceN)}{rent ? " a month" : ""}</p>}
              {typical > 0 && (
                <p className="mt-[6px] text-[13px] leading-relaxed text-muted">
                  Similar {rent ? "rents" : "properties"} in {rate!.of}: about <b className="font-semibold text-ink">{pkr(typical)}</b>. {RATES_NOTE}
                </p>
              )}
            </Field>
            {!rent && (
              <div>
                <Field label="How can the buyer pay?">
                  <Choice value={d.pay || "cash"} onChange={(pay) => set({ pay })} options={[["cash", "Full payment"], ["installments", "Instalments"]]} />
                </Field>
                {plan && (
                  <div className="mt-[14px] grid gap-[14px] sm:grid-cols-2">
                    {([["On booking (PKR)", "down"], ["Each month (PKR)", "monthly"]] as const).map(([l, k]) => (
                      <Field key={k} label={l}>
                        <input value={d[k] ? d[k].toLocaleString("en-US") : ""} onChange={(e) => set({ [k]: digits(e.target.value) })} inputMode="numeric" aria-label={l} className={field} />
                      </Field>
                    ))}
                  </div>
                )}
              </div>
            )}
            <Field label="Photos">
              <p className={`-mt-[3px] mb-[9px] text-[13px] ${more ? "text-muted" : "text-verified-dark"}`} aria-live="polite">
                {more === MIN_PHOTOS ? `Add at least ${MIN_PHOTOS} photos. The first one is the cover.` : more ? `${photos.length} added, ${more} more to go.` : `${photos.length} photos added. You can add up to ${MAX_PHOTOS}.`}
              </p>
              <div className="grid grid-cols-3 gap-[10px] sm:grid-cols-4">
                {photos.map((p, i) => (
                  <span key={i} className="group relative aspect-[4/3] overflow-hidden rounded-[11px] bg-page">
                    {/* eslint-disable-next-line @next/next/no-img-element -- a photo still in the browser */}
                    <img src={p} alt={`Photo ${i + 1}`} className="size-full object-cover" />
                    {i === 0 ? (
                      <span className="absolute bottom-[6px] left-[6px] rounded-[6px] bg-white/95 px-[7px] py-[2px] text-[11.5px] font-medium text-ink">Cover</span>
                    ) : (
                      <button type="button" onClick={() => setPhotos((x) => [x[i], ...x.filter((_, k) => k !== i)])} className="absolute bottom-[6px] left-[6px] rounded-[6px] bg-white/95 px-[7px] py-[2px] text-[11.5px] font-medium text-brand-700 sm:opacity-0 sm:group-hover:opacity-100 sm:focus-visible:opacity-100">
                        Make cover
                      </button>
                    )}
                    <button type="button" onClick={() => setPhotos((x) => x.filter((_, k) => k !== i))} aria-label={`Remove photo ${i + 1}`} className="absolute top-[6px] right-[6px] grid size-[26px] place-items-center rounded-full bg-white text-ink shadow-soft">
                      <X className="size-[14px]" />
                    </button>
                  </span>
                ))}
                {photos.length < MAX_PHOTOS && (
                  <button type="button" onClick={() => file.current?.click()} className="grid aspect-[4/3] place-content-center justify-items-center gap-[4px] rounded-[11px] border border-dashed border-brand-400 bg-brand-50/50 text-[13px] font-medium text-brand-700 transition hover:bg-brand-50">
                    <ImagePlus className="size-[20px]" /> Add photos
                  </button>
                )}
              </div>
              <input ref={file} type="file" accept="image/*" multiple hidden onChange={(e) => (addPhotos(e.target.files), (e.target.value = ""))} />
              {photoError && <p role="alert" className="mt-[8px] text-[13px] text-[#b42318]">{photoError}</p>}
            </Field>
            <Field label="Video tour link" optional>
              <div className="relative">
                <Video aria-hidden className="absolute top-1/2 left-[13px] size-[17px] -translate-y-1/2 text-ink/55" strokeWidth={1.8} />
                <input value={d.tour} onChange={(e) => set({ tour: e.target.value })} type="url" inputMode="url" placeholder="https://youtube.com/…" aria-label="Video tour link" className={`${field} pl-[40px]`} />
              </div>
            </Field>
            <Field label="Anything else buyers should know?" optional>
              <textarea value={d.note} onChange={(e) => set({ note: e.target.value })} rows={3} placeholder="Near the park, solar installed two years ago" aria-label="Description" className={`${field} !h-auto py-[11px]`} />
            </Field>
            <label className="flex cursor-pointer items-start gap-[12px] rounded-[14px] bg-[#f1fbf5] p-[15px]">
              <input type="checkbox" checked={d.check} onChange={(e) => set({ check: e.target.checked })} className="mt-[3px] size-[18px] shrink-0 accent-[#1f9a62]" />
              <span className="text-[14px] leading-[1.5] text-ink">
                <span className="flex items-center gap-[6px] font-semibold">
                  Get it verified, free <BadgeCheck aria-hidden className="size-[17px] fill-verified text-white" />
                </span>
                <span className="text-ink/75">We check the papers and visit it. Without this it shows as “Not verified”.</span>
              </span>
            </label>
          </div>
        )}

        {step === 3 && (
          <div className="mt-[16px] rounded-[18px] border border-line p-[12px] sm:p-[16px]">
            <PhotoSet photos={photos} title={title} />
            <div className="px-[4px] pt-[16px] sm:px-[6px]">
              <div className="font-display text-[24px] font-bold text-ink">
                {pkr(priceN)}
                {rent && <span className="text-[14px] font-medium text-muted"> / month</span>}
              </div>
              <div className="mt-[4px] text-[16px] font-medium text-ink">
                {title} for {rent ? "rent" : "sale"}
              </div>
              <div className="mt-[2px] text-[14px] text-muted">
                {areaName}, {cityName}
              </div>
              <dl className="mt-[14px] grid gap-x-[28px] border-t border-line pt-[6px] text-[14px] sm:grid-cols-2">
                {propertyRows(full).map(([k, v]) => (
                  <div key={k} className={`flex justify-between gap-[16px] border-b border-line/70 py-[9px] ${v.length > 34 ? "flex-col gap-y-[2px] sm:col-span-2" : ""}`}>
                    <dt className="shrink-0 text-muted">{k}</dt>
                    <dd className={`min-w-0 break-words text-ink ${v.length > 34 ? "leading-relaxed" : "text-right font-medium"}`}>{v}</dd>
                  </div>
                ))}
              </dl>
              <p className="py-[14px] text-[13px] text-muted">
                Buyers will contact {user?.name} on {user?.phone}.
              </p>
            </div>
          </div>
        )}

        <div className="mt-[26px] flex gap-[10px]">
          {step > 0 && (
            <button type="button" onClick={() => go(step - 1)} className="h-[48px] rounded-[12px] border border-line px-[22px] text-[15px] font-semibold text-ink hover:border-brand-400">
              Back
            </button>
          )}
          <button disabled={!!missing} className="btn-primary h-[48px] flex-1 rounded-[12px] text-[15px] font-semibold disabled:opacity-50">
            {step === STEPS.length - 1 ? "Publish for free" : "Continue"}
          </button>
        </div>
        {missing && <p className="mt-[10px] text-center text-[13px] text-muted">{missing} to go on.</p>}
      </form>
    </Box>
  );
}

function Several({ all, value, onChange }: { all: readonly string[]; value: string[]; onChange: (v: string[]) => void }) {
  return (
    <div className="flex flex-wrap gap-[8px]">
      {all.map((x) => {
        const on = value.includes(x);
        return (
          <button key={x} type="button" aria-pressed={on} onClick={() => onChange(flip(value, x))} className={`h-[40px] rounded-full border px-[15px] text-[14px] transition ${on ? "border-brand-600 bg-brand-50 font-medium text-brand-700" : "border-line text-ink hover:border-brand-400"}`}>
            {x}
          </button>
        );
      })}
    </div>
  );
}

function Field({ label, optional, children }: { label: string; optional?: boolean; children: ReactNode }) {
  return (
    <div className="min-w-0">
      <div className="mb-[7px] text-[13.5px] font-medium text-ink">
        {label}
        {optional && <span className="font-normal text-muted"> (optional)</span>}
      </div>
      {children}
    </div>
  );
}

function Choice({ value, options, onChange, clear }: { /** a second tap takes the answer back */ clear?: boolean; value: string; options: readonly (readonly [string, string])[]; onChange: (v: string) => void }) {
  return (
    <div className="flex flex-wrap gap-[8px]">
      {options.map(([v, l]) => (
        <button key={v} type="button" onClick={() => onChange(clear && value === v ? "" : v)} aria-pressed={value === v} className={`h-[40px] rounded-full border px-[16px] text-[14px] transition ${value === v ? "border-brand-600 bg-brand-50 font-medium text-brand-700" : "border-line text-ink hover:border-brand-400"}`}>
          {l}
        </button>
      ))}
    </div>
  );
}

function Counter({ label, value, onChange }: { label: string; value: number; onChange: (n: number) => void }) {
  const btn = "grid size-[36px] place-items-center rounded-[9px] text-ink transition hover:bg-page disabled:opacity-30";
  return (
    <Field label={label}>
      <div className="flex h-[46px] items-center justify-between rounded-[11px] border border-[#d6e0ec] px-[5px]">
        <button type="button" onClick={() => onChange(value - 1)} disabled={value <= 1} aria-label={`Fewer ${label.toLowerCase()}`} className={btn}>
          <Minus className="size-[16px]" />
        </button>
        <span className="text-[15px] font-medium text-ink tabular-nums">{value}</span>
        <button type="button" onClick={() => onChange(value + 1)} disabled={value >= 12} aria-label={`More ${label.toLowerCase()}`} className={btn}>
          <Plus className="size-[16px]" />
        </button>
      </div>
    </Field>
  );
}
