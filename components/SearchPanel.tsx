"use client";

import { useState } from "react";
import { ChevronDown, Home, Layers, MapPin, Maximize2, Search } from "lucide-react";

const tabs = ["Buy", "Rent", "Wanted", "Projects"] as const;

function Field({
  label,
  icon,
  value,
  className,
}: {
  label: string;
  icon: React.ReactNode;
  value: string;
  className?: string;
}) {
  return (
    <div className={className}>
      <div className="mb-[10px] text-[16px] font-semibold text-ink">{label}</div>
      <button
        type="button"
        className="flex h-[58px] w-full items-center gap-3 rounded-[12px] border border-[#dbe3ee] bg-white px-4 text-left text-[15.5px] font-medium text-ink shadow-[0_1px_2px_rgb(15_42_82/0.05)] transition hover:border-brand-400"
      >
        <span className="text-ink/80">{icon}</span>
        <span className="flex-1 truncate">{value}</span>
        <ChevronDown className="size-[18px] text-ink/70" strokeWidth={2.2} />
      </button>
    </div>
  );
}

export function SearchPanel() {
  const [active, setActive] = useState<(typeof tabs)[number]>("Buy");

  return (
    <div className="rounded-[22px] bg-white/95 p-[26px] pb-[24px] shadow-[0_2px_6px_rgb(15_42_82/0.05),0_30px_70px_-24px_rgb(15_42_82/0.35)] backdrop-blur">
      <div className="inline-flex rounded-[12px] bg-[#eef3fa] p-[4px]" role="tablist">
        {tabs.map((t) => (
          <button
            key={t}
            role="tab"
            aria-selected={active === t}
            onClick={() => setActive(t)}
            className={`h-[46px] w-[136px] rounded-[10px] text-[19px] font-semibold transition ${
              active === t ? "btn-primary" : "text-ink hover:text-brand-600"
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      <div className="mt-[22px] flex items-end gap-[18px]">
        <Field
          className="w-[324px]"
          label="Location"
          icon={<MapPin className="size-[19px]" strokeWidth={2} />}
          value="Bahria Town Phase 8, Rawalpindi"
        />
        <Field
          className="w-[194px]"
          label="Type"
          icon={<Home className="size-[19px]" strokeWidth={2} />}
          value="Any property"
        />
        <Field
          className="w-[186px]"
          label="Budget (PKR)"
          icon={<Layers className="size-[19px]" strokeWidth={2} />}
          value="Any budget"
        />
        <Field
          className="w-[176px]"
          label="Area (Marla)"
          icon={<Maximize2 className="size-[17px]" strokeWidth={2} />}
          value="Any area"
        />
        <button
          type="button"
          className="btn-primary flex h-[58px] w-[160px] items-center justify-center gap-2 rounded-[12px] text-[19px] font-semibold"
        >
          <Search className="size-[20px]" strokeWidth={2.4} />
          Search
        </button>
      </div>

      <div className="mt-[22px] flex items-center gap-[10px] text-[15px]">
        <span className="text-muted">
          Try:{" "}
          <button className="font-semibold text-brand-600 hover:underline">5 marla house under 2 crore</button>
        </span>
        <div className="ml-4 flex gap-[10px]">
          {["DHA Lahore", "Gulberg Islamabad", "Clifton Karachi"].map((c) => (
            <button
              key={c}
              className="h-[34px] rounded-full border border-[#dbe3ee] bg-[#f6f8fb] px-4 text-[14px] font-medium text-ink/85 transition hover:border-brand-400 hover:text-brand-600"
            >
              {c}
            </button>
          ))}
        </div>
        <span className="ml-auto text-[14.5px] text-muted">
          12,400+ verified listings <span className="mx-1">·</span> 850 agencies <span className="mx-1">·</span> avg.
          reply 18 min
        </span>
      </div>
    </div>
  );
}
