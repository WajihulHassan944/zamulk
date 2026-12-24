"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef, useState, type ReactNode } from "react";
import { CheckCircle2, ImagePlus, Minus, Plus, X } from "lucide-react";
import { Dropdown } from "../ui/Dropdown";
import { account, useAccount } from "@/lib/account";
import { pkr, rateFor, RATES_NOTE } from "@/lib/rates";
import { SEARCH_CITIES, TYPES, areasIn } from "@/lib/search";

const STEPS = ["The property", "Price and photos", "Check and publish"];
const UNITS = [{ value: "Marla", label: "Marla" }, { value: "Kanal", label: "Kanal" }, { value: "sq ft", label: "Sq ft" }, { value: "sq yd", label: "Sq yd" }];
const MARLA: Record<string, number> = { Marla: 1, Kanal: 20, "sq ft": 1 / 225, "sq yd": 1 / 25 };
const FALLBACK: Record<string, string> = { house: "house-5", flat: "flat-2", plot: "plot-1", shop: "shop-1", farmhouse: "house-13" };
const MAX_PHOTOS = 8;
const OTHER = "other";

const field = "h-[46px] w-full rounded-[11px] border border-[#d6e0ec] px-[13px] text-[15px] text-ink outline-none transition placeholder:text-muted focus:border-brand-400 focus:ring-4 focus:ring-brand-400/15";

/** Shrinks a photo in the browser, so it can be kept until there is a server to send it to. */
async function shrink(file: File) {
  const bmp = await createImageBitmap(file);
  const k = Math.min(1, 640 / bmp.width);
  const c = document.createElement("canvas");
  c.width = Math.round(bmp.width * k);
  c.height = Math.round(bmp.height * k);
  c.getContext("2d")!.drawImage(bmp, 0, 0, c.width, c.height);
  return c.toDataURL("image/jpeg", 0.75);
}

/** List a property in three short steps. */
export function AddPropertyPage() {
  const { user } = useAccount();
  const [step, setStep] = useState(0);
  const [purpose, setPurpose] = useState<"Sell" | "Rent">("Sell");
  const [type, setType] = useState("house");
  const [city, setCity] = useState("");
  const [area, setArea] = useState("");
  const [areaText, setAreaText] = useState("");
  const [size, setSize] = useState("");
  const [unit, setUnit] = useState("Marla");
  const [beds, setBeds] = useState(3);
  const [baths, setBaths] = useState(3);
  const [price, setPrice] = useState("");
  const [note, setNote] = useState("");
  const [photos, setPhotos] = useState<string[]>([]);
  const [photoError, setPhotoError] = useState("");
  const [done, setDone] = useState(false);
  const file = useRef<HTMLInputElement>(null);

  const rent = purpose === "Rent";
  const homeType = type === "house" || type === "flat" || type === "farmhouse";
  const cityName = SEARCH_CITIES.find((c) => c.slug === city)?.name ?? "";
  const societies = areasIn(city);
  const areaName = area && area !== OTHER ? societies.find((a) => a.value === area)!.label : areaText.trim();
  const typeName = TYPES.find((t) => t.value === type)!.label;
  const priceN = Number(price.replace(/\D/g, ""));
  const sizeN = Number(size);
  const title = `${sizeN ? `${size} ${unit} ` : ""}${typeName.toLowerCase()}`.replace(/^./, (c) => c.toUpperCase());
  const ready = [!!city && !!areaName && sizeN > 0, priceN > 0, true][step];

  const rate = type === "house" || (type === "plot" && !rent) ? rateFor(city, areaName, rent ? "rent" : type === "plot" ? "plots" : "homes") : null;
  const typical = rate && sizeN ? rate.v * sizeN * MARLA[unit] : 0;

  const addPhotos = async (files: FileList | null) => {
    setPhotoError("");
    try {
      const next = await Promise.all([...(files ?? [])].slice(0, MAX_PHOTOS - photos.length).map(shrink));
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
      place: `${areaName}, ${cityName}`,
      price: priceN,
      purpose,
      img: photos[0] ?? `/img/px/${FALLBACK[type]}.webp`,
      status: "In review",
      views: 0,
      enquiries: 0,
      added: now.toLocaleDateString("en-GB", { day: "numeric", month: "short" }),
    });
    setDone(true);
  };
  const again = () => {
    setStep(0);
    setSize("");
    setPrice("");
    setNote("");
    setPhotos([]);
    setDone(false);
  };

  if (done)
    return (
      <main className="mx-auto grid min-h-[60vh] max-w-[480px] place-content-center px-[16px] py-[48px] text-center">
        <CheckCircle2 className="mx-auto size-[52px] text-verified" strokeWidth={1.6} />
        <h1 className="font-display mt-[14px] text-[26px] font-bold text-ink">Sent for review</h1>
        <p className="mt-[8px] text-[15px] text-muted">We check every listing before it goes live. You can follow it in your dashboard.</p>
        <div className="mt-[22px] flex justify-center gap-[10px]">
          <Link href={user?.role === "agent" ? "/desk/listings" : "/account?tab=selling"} className="btn-primary grid h-[46px] place-items-center rounded-[11px] px-[22px] text-[14.5px] font-semibold">
            My listings
          </Link>
          <button onClick={again} className="h-[46px] rounded-[11px] border border-line px-[22px] text-[14.5px] font-semibold text-ink hover:border-brand-400">
            Add another
          </button>
        </div>
      </main>
    );

  return (
    <main className="mx-auto max-w-[640px] px-[16px] pt-[24px] pb-[48px] lg:pt-[40px] lg:pb-[72px]">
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
          if (!ready) return;
          if (step === STEPS.length - 1) return publish();
          setStep(step + 1);
          window.scrollTo({ top: 0 });
        }}
      >
        <h2 className="text-[19px] font-semibold text-ink">{STEPS[step]}</h2>

        {step === 0 && (
          <div className="mt-[16px] space-y-[18px]">
            <Field label="I want to">
              <Choice value={purpose} onChange={(v) => setPurpose(v as "Sell" | "Rent")} options={[["Sell", "Sell"], ["Rent", "Rent out"]]} />
            </Field>
            <Field label="Property type">
              <Choice value={type} onChange={setType} options={TYPES.map((t) => [t.value, t.label])} />
            </Field>
            <div className="grid gap-[14px] sm:grid-cols-2">
              <Field label="City">
                <Dropdown label="City" value={city} onChange={(v) => (setCity(v), setArea(""))} options={[{ value: "", label: "Choose a city" }, ...SEARCH_CITIES.map((c) => ({ value: c.slug, label: c.name }))]} />
              </Field>
              {societies.length > 0 && (
                <Field label="Society or area">
                  <Dropdown label="Society or area" value={area} onChange={setArea} options={[{ value: "", label: "Choose an area" }, ...societies, { value: OTHER, label: "Another area" }]} />
                </Field>
              )}
            </div>
            {city && (area === OTHER || !societies.length) && (
              <Field label="Name of the area">
                <input value={areaText} onChange={(e) => setAreaText(e.target.value)} aria-label="Name of the area" className={field} />
              </Field>
            )}
            <Field label="Size">
              <div className="grid grid-cols-[1fr_130px] gap-[10px]">
                <input value={size} onChange={(e) => setSize(e.target.value.replace(/[^\d.]/g, ""))} inputMode="decimal" placeholder="10" aria-label="Size" className={field} />
                <Dropdown label="Unit" value={unit} onChange={setUnit} options={UNITS} align="right" />
              </div>
            </Field>
            {homeType && (
              <div className="grid grid-cols-2 gap-[14px]">
                <Counter label="Bedrooms" value={beds} onChange={setBeds} />
                <Counter label="Bathrooms" value={baths} onChange={setBaths} />
              </div>
            )}
          </div>
        )}

        {step === 1 && (
          <div className="mt-[16px] space-y-[20px]">
            <Field label={rent ? "Rent per month (PKR)" : "Price (PKR)"}>
              <input value={priceN ? priceN.toLocaleString("en-US") : ""} onChange={(e) => setPrice(e.target.value)} inputMode="numeric" placeholder={rent ? "120,000" : "32,500,000"} aria-label={rent ? "Rent per month" : "Price"} className={field} />
              {priceN > 0 && <p className="mt-[6px] text-[14px] font-medium text-ink">{pkr(priceN)}{rent ? " a month" : ""}</p>}
              {typical > 0 && (
                <p className="mt-[6px] text-[13px] leading-relaxed text-muted">
                  Similar {rent ? "rents" : "properties"} in {rate!.of}: about <b className="font-semibold text-ink">{pkr(typical)}</b>. {RATES_NOTE}
                </p>
              )}
            </Field>
            <Field label={`Photos (up to ${MAX_PHOTOS})`}>
              <div className="grid grid-cols-3 gap-[10px] sm:grid-cols-4">
                {photos.map((p, i) => (
                  <span key={i} className="relative aspect-[4/3] overflow-hidden rounded-[11px] bg-page">
                    {/* eslint-disable-next-line @next/next/no-img-element -- a photo still in the browser */}
                    <img src={p} alt={`Photo ${i + 1}`} className="size-full object-cover" />
                    {i === 0 && <span className="absolute bottom-[6px] left-[6px] rounded-[6px] bg-white/95 px-[7px] py-[2px] text-[11.5px] font-medium text-ink">Cover</span>}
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
            <Field label="Anything else buyers should know? (optional)">
              <textarea value={note} onChange={(e) => setNote(e.target.value)} rows={3} placeholder="Corner plot, near the park, solar installed" aria-label="Description" className={`${field} !h-auto py-[11px]`} />
            </Field>
          </div>
        )}

        {step === 2 && (
          <div className="mt-[16px] overflow-hidden rounded-[16px] border border-line">
            <div className="relative aspect-[16/9] bg-page">
              {photos[0] ? (
                /* eslint-disable-next-line @next/next/no-img-element -- a photo still in the browser */
                <img src={photos[0]} alt="Cover photo" className="size-full object-cover" />
              ) : (
                <Image src={`/img/px/${FALLBACK[type]}.webp`} alt="Example photo" fill sizes="640px" className="object-cover" />
              )}
              {!photos[0] && <span className="absolute bottom-[10px] left-[10px] rounded-[8px] bg-white/95 px-[10px] py-[4px] text-[12.5px] text-ink">Example photo. Add your own for more enquiries.</span>}
            </div>
            <div className="p-[18px]">
              <div className="font-display text-[24px] font-bold text-ink">{pkr(priceN)}{rent && <span className="text-[14px] font-medium text-muted"> / month</span>}</div>
              <div className="mt-[4px] text-[16px] font-medium text-ink">{title} for {rent ? "rent" : "sale"}</div>
              <div className="mt-[2px] text-[14px] text-muted">{areaName}, {cityName}</div>
              {homeType && <div className="mt-[8px] text-[14px] text-ink">{beds} bed · {baths} bath</div>}
              {note && <p className="mt-[10px] text-[14px] leading-relaxed text-ink/80">{note}</p>}
              <p className="mt-[14px] border-t border-line pt-[12px] text-[13px] text-muted">Buyers will contact {user?.name} on {user?.phone}.</p>
            </div>
          </div>
        )}

        <div className="mt-[26px] flex gap-[10px]">
          {step > 0 && (
            <button type="button" onClick={() => setStep(step - 1)} className="h-[48px] rounded-[12px] border border-line px-[22px] text-[15px] font-semibold text-ink hover:border-brand-400">
              Back
            </button>
          )}
          <button disabled={!ready} className="btn-primary h-[48px] flex-1 rounded-[12px] text-[15px] font-semibold disabled:opacity-50">
            {step === STEPS.length - 1 ? "Publish for free" : "Continue"}
          </button>
        </div>
      </form>
    </main>
  );
}

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="min-w-0">
      <div className="mb-[7px] text-[13.5px] font-medium text-ink">{label}</div>
      {children}
    </div>
  );
}

function Choice({ value, options, onChange }: { value: string; options: readonly (readonly [string, string])[]; onChange: (v: string) => void }) {
  return (
    <div className="flex flex-wrap gap-[8px]">
      {options.map(([v, l]) => (
        <button key={v} type="button" onClick={() => onChange(v)} aria-pressed={value === v} className={`h-[42px] rounded-full border px-[18px] text-[14px] transition ${value === v ? "border-brand-600 bg-brand-50 font-medium text-brand-700" : "border-line text-ink hover:border-brand-400"}`}>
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
