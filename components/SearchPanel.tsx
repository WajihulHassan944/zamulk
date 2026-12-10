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
      <div className="mb-[6px] text-[12.5px] font-semibold text-ink lg:mb-[8px] lg:text-[14px]">{label}</div>
      <button
        type="button"
        className="flex h-[46px] w-full items-center gap-[10px] rounded-[11px] border border-[#dbe3ee] bg-white px-[12px] text-left text-[13.5px] lg:h-[52px] lg:gap-3 lg:px-4 lg:text-[14px] font-medium text-ink shadow-[0_1px_2px_rgb(15_42_82/0.05)] transition duration-200 hover:border-brand-400 focus-visible:border-brand-400 focus-visible:ring-4 focus-visible:ring-brand-400/20 focus-visible:outline-none"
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
    <div className="rounded-[18px] bg-white/95 p-[14px] lg:rounded-[20px] lg:p-[22px] lg:pb-[20px] shadow-[0_2px_6px_rgb(15_42_82/0.05),0_30px_70px_-24px_rgb(15_42_82/0.35)] backdrop-blur">
      <div className="relative flex w-full rounded-[12px] bg-[#eef3fa] p-[4px] lg:w-[504px]" role="tablist">
        <span
          aria-hidden="true"
          className="btn-primary absolute top-[4px] left-[4px] h-[38px] w-[calc((100%-8px)/4)] rounded-[10px] lg:h-[42px] transition-transform duration-[280ms] ease-[cubic-bezier(0.65,0,0.35,1)]"
          style={{ transform: `translateX(${tabs.indexOf(active) * 100}%)` }}
        />
        {tabs.map((t) => (
          <button
            key={t}
            role="tab"
            aria-selected={active === t}
            onClick={() => setActive(t)}
            className={`relative h-[38px] flex-1 rounded-[10px] text-[14px] font-semibold lg:h-[42px] lg:text-[15px] transition-colors duration-200 ${
              active === t ? "text-white" : "text-ink hover:text-brand-600"
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      <div className="mt-[14px] grid grid-cols-2 items-end gap-[10px] lg:mt-[18px] lg:flex lg:gap-[16px]">
        <Field
          className="col-span-2 lg:flex-[318_1_0%]"
          label="Location"
          icon={<MapPin className="size-[19px]" strokeWidth={2} />}
          value="Bahria Town Phase 8, Rawalpindi"
        />
        <Field
          className="lg:flex-[194_1_0%]"
          label="Type"
          icon={<Home className="size-[19px]" strokeWidth={2} />}
          value="Any property"
        />
        <Field
          className="lg:flex-[186_1_0%]"
          label="Budget (PKR)"
          icon={<Layers className="size-[19px]" strokeWidth={2} />}
          value="Any budget"
        />
        <Field
          className="lg:flex-[176_1_0%]"
          label="Area (Marla)"
          icon={<Maximize2 className="size-[17px]" strokeWidth={2} />}
          value="Any area"
        />
        <button
          type="button"
          className="btn-primary flex h-[46px] items-center justify-center lg:h-[52px] lg:w-[150px] lg:shrink-0 gap-2 rounded-[11px] text-[15px] font-semibold"
        >
          <Search className="size-[20px]" strokeWidth={2.4} />
          Search
        </button>
      </div>

      <div className="mt-[14px] flex flex-wrap items-center gap-[8px] text-[13px] lg:mt-[18px] lg:gap-[10px] lg:text-[14px]">
        <span className="text-muted">
          Try:{" "}
          <button className="font-semibold text-brand-600 hover:underline">5 marla house under 2 crore</button>
        </span>
        <div className="swipe-row -mx-[14px] flex w-[calc(100%+28px)] gap-[8px] overflow-x-auto px-[14px] lg:mx-0 lg:ml-4 lg:w-auto lg:gap-[10px] lg:overflow-visible lg:px-0">
          {["DHA Lahore", "Gulberg Islamabad", "Clifton Karachi"].map((c) => (
            <button
              key={c}
              className="h-[32px] shrink-0 rounded-full border border-[#dbe3ee] bg-[#f6f8fb] px-4 text-[13.5px] font-medium text-ink/85 transition duration-200 hover:border-brand-200 hover:bg-brand-50 hover:text-brand-600"
            >
              {c}
            </button>
          ))}
        </div>
        <span className="ml-auto hidden text-[14px] text-muted min-[1400px]:inline">
          12,400+ verified listings <span className="mx-1">·</span> 850 agencies <span className="mx-1">·</span> avg.
          reply 18 min
        </span>
      </div>
    </div>
  );
}
