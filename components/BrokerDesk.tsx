import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  BarChart3,
  Check,
  ChevronDown,
  Clock3,
  FileText,
  Home,
  Layers,
  LayoutDashboard,
  MoreHorizontal,
  Settings,
  UserCircle2,
  Users,
  Wallet,
} from "lucide-react";
import { CountUp } from "./Motion";
import { delay } from "./motion-utils";

const plans = [
  {
    name: "Solo",
    price: "PKR 2,500",
    features: ["Up to 50 listings", "Lead management", "Basic reporting"],
  },
  {
    name: "Agency",
    price: "PKR 4,000",
    popular: true,
    features: ["Up to 200 listings", "Team management", "Commission tracking", "Advanced reporting"],
  },
  {
    name: "Pro",
    price: "PKR 8,000",
    features: ["Unlimited listings", "Multiple branches", "Performance analytics", "Custom branding"],
  },
];

const sectors = [
  { name: "DHA Lahore", v: 248, w: 100 },
  { name: "Bahria Rwp", v: 201, w: 80 },
  { name: "Gulberg Isb", v: 134, w: 52 },
  { name: "Clifton KHI", v: 92, w: 34 },
];

export function LaptopMockup() {
  return (
    <div className="relative w-[620px]">
      {/* screen */}
      <div className="rounded-t-[22px] border-[10px] border-b-[14px] border-[#111827] bg-[#111827] shadow-[0_40px_80px_-30px_rgba(0,0,0,0.7)]">
        <div className="flex h-[372px] overflow-hidden rounded-[6px] bg-[#f3f6fb]">
          {/* sidebar */}
          <div className="w-[146px] bg-[#0f2a52] px-[10px] py-[16px] text-white">
            <div className="flex items-center gap-[6px] px-[4px]">
              <Image src="/brand/zamulk-logo-white.png" alt="" width={151} height={138} className="h-[30px] w-auto" />
              <div className="leading-tight">
                <div className="text-[12px] font-bold tracking-wide">ZAMULK</div>
                <div className="text-[8.5px] text-white/70">Broker Desk</div>
              </div>
            </div>
            <div className="mt-[18px] space-y-[3px] text-[10.5px]">
              {[
                { i: LayoutDashboard, t: "Dashboard", a: true },
                { i: Users, t: "Leads" },
                { i: Home, t: "Listings" },
                { i: Wallet, t: "Commissions" },
                { i: UserCircle2, t: "Teams" },
                { i: FileText, t: "Reports" },
                { i: Settings, t: "Settings" },
              ].map(({ i: I, t, a }) => (
                <div
                  key={t}
                  className={`flex items-center gap-[8px] rounded-[7px] px-[9px] py-[7px] ${a ? "bg-brand-600 font-semibold" : "text-white/80"}`}
                >
                  <I className="size-[13px]" strokeWidth={2} />
                  {t}
                </div>
              ))}
            </div>
          </div>
          {/* main */}
          <div className="flex-1 p-[16px]">
            <div className="flex items-center justify-between">
              <div className="text-[14.5px] font-bold text-ink">Dashboard</div>
              <div className="flex items-center gap-[6px] rounded-[6px] border border-line bg-white px-[9px] py-[4px] text-[9px] text-ink/80">
                Last 30 days <ChevronDown className="size-[10px]" />
              </div>
            </div>
            <div className="mt-[12px] grid grid-cols-[1.05fr_1fr] gap-[10px]">
              <div className="rounded-[9px] bg-white p-[11px] shadow-soft">
                <div className="text-[10.5px] font-semibold text-ink">Property Register by Sector</div>
                <div className="mt-[10px] space-y-[8px]">
                  {sectors.map((s, i) => (
                    <div key={s.name} className="flex items-center gap-[8px] text-[8.5px] text-ink/80">
                      <span className="w-[54px]">{s.name}</span>
                      <span className="h-[7px] flex-1 rounded-full bg-[#edf2f8]">
                        <span className="grow-x block h-full rounded-full bg-brand-600" style={{ width: `${s.w}%`, ...delay(700 + i * 90) }} />
                      </span>
                      <span className="w-[18px] text-right">{s.v}</span>
                    </div>
                  ))}
                </div>
              </div>
              <div className="rounded-[9px] bg-white p-[11px] shadow-soft">
                <div className="text-[10.5px] font-semibold text-ink">Leads Pipeline</div>
                <div className="mt-[10px] grid grid-cols-4 gap-[5px]">
                  {[
                    ["New", "124"],
                    ["Viewing", "56"],
                    ["Offer", "21"],
                    ["Closed", "18"],
                  ].map(([k, v], i) => (
                    <div
                      key={k}
                      className={`rounded-[6px] px-[4px] py-[6px] text-center ${i === 3 ? "bg-[#e7f6ec]" : "bg-[#eef4fc]"}`}
                    >
                      <div className="text-[7.5px] text-muted">{k}</div>
                      <div className="mt-[3px] text-[12.5px] font-bold text-ink">
                        <CountUp to={Number(v)} duration={1200} />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
            <div className="mt-[10px] rounded-[9px] bg-white p-[11px] shadow-soft">
              <div className="text-[10.5px] font-semibold text-ink">Commission Summary</div>
              <div className="mt-[9px] grid grid-cols-3 gap-[8px]">
                {[
                  ["Earned", "PKR 1,140,000"],
                  ["Pending", "PKR 320,000"],
                  ["Paid", "PKR 820,000"],
                ].map(([k, v]) => (
                  <div key={k} className="rounded-[7px] border border-line px-[9px] py-[8px]">
                    <div className="text-[8px] text-muted">{k}</div>
                    <div className="mt-[3px] text-[11px] font-bold text-ink">
                      <CountUp to={Number(v.replace(/\D/g, ""))} prefix="PKR " duration={1400} />
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <div className="mt-[10px] grid grid-cols-3 gap-[8px]">
              {[BarChart3, Clock3, Layers].map((I, idx) => (
                <div key={idx} className="flex h-[52px] items-center gap-[8px] rounded-[9px] bg-white px-[10px] shadow-soft">
                  <I className="size-[16px] text-brand-600" />
                  <div className="h-[6px] flex-1 rounded-full bg-[#edf2f8]" />
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
      {/* base */}
      <div className="relative mx-[-46px] h-[22px] rounded-b-[18px] bg-[linear-gradient(180deg,#e7ebf1,#aab3c0)] shadow-[0_18px_30px_-10px_rgba(0,0,0,0.6)]">
        <div className="mx-auto h-[8px] w-[120px] rounded-b-[10px] bg-[#9aa3b1]" />
      </div>
    </div>
  );
}

export function PhoneMockup() {
  return (
    <div className="w-[190px] rounded-[34px] border-[8px] border-[#111827] bg-[#111827] shadow-[0_30px_60px_-20px_rgba(0,0,0,0.7)]">
      <div className="relative h-[372px] overflow-hidden rounded-[26px] bg-[#f3f6fb]">
        <div className="flex items-center justify-between bg-[#0f2a52] px-[14px] pt-[8px] text-[8px] font-semibold text-white">
          <span>9:41</span>
          <span className="h-[14px] w-[56px] rounded-full bg-black" />
          <span>●●●</span>
        </div>
        <div className="flex items-center gap-[8px] bg-[#0f2a52] px-[14px] pt-[10px] pb-[14px]">
          <Image src="/brand/zamulk-logo-white.png" alt="" width={151} height={138} className="h-[30px] w-auto" />
          <div className="leading-tight text-white">
            <div className="text-[12.5px] font-bold">ZAMULK</div>
            <div className="text-[9px] text-white/75">Broker Desk</div>
          </div>
        </div>
        <div className="space-y-[8px] p-[10px]">
          {[
            { i: Users, k: "Leads", v: "124" },
            { i: Layers, k: "Listings", v: "586" },
            { i: Clock3, k: "Commission", v: "PKR 1,140,000" },
          ].map(({ i: I, k, v }) => (
            <div key={k} className="flex items-center gap-[10px] rounded-[10px] bg-white px-[10px] py-[9px] shadow-soft">
              <I className="size-[18px] text-brand-600" strokeWidth={2} />
              <div>
                <div className="text-[9px] text-muted">{k}</div>
                <div className="text-[12px] font-bold text-ink">
                  <CountUp to={Number(v.replace(/\D/g, ""))} prefix={v.startsWith("PKR") ? "PKR " : ""} duration={1300} />
                </div>
              </div>
            </div>
          ))}
        </div>
        <div className="absolute inset-x-0 bottom-0 grid grid-cols-4 border-t border-line bg-white py-[8px] text-center text-[7.5px] text-muted">
          {[Home, Users, Home, MoreHorizontal].map((I, idx) => (
            <div key={idx} className={idx === 0 ? "text-brand-600" : ""}>
              <I className="mx-auto size-[13px]" />
              {["Home", "Leads", "Listings", "More"][idx]}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function BrokerDesk() {
  return (
    <section
      id="broker-desk"
      className="relative overflow-hidden bg-[radial-gradient(120%_120%_at_80%_10%,#14407e_0%,#0c2a5a_42%,#0a1f44_100%)]"
    >
      {/* neon light curves (generated asset matching the design) */}
      <Image
        src="/img/broker-neon-bg.jpg"
        alt=""
        fill
        sizes="100vw"
        className="pointer-events-none object-cover object-[70%_50%]"
      />
      <div className="glow-breathe pointer-events-none absolute right-[180px] bottom-[-160px] h-[380px] w-[680px] rounded-full bg-[#2a84f0]/20 blur-[90px]" />

      <div className="relative mx-auto flex max-w-[1440px] flex-col px-[18px] pt-[44px] pb-[48px] sm:px-[32px] lg:h-[660px] lg:flex-row lg:items-center lg:px-[38px] lg:py-0">
        <div className="w-full shrink-0 lg:w-[520px] xl:w-[630px]">
          <div data-reveal>
          <div className="eyebrow text-[#4fa8f8]!">Zamulk 2.0 · Broker Desk</div>
          <h2 className="font-display mt-[12px] text-[28px] leading-[1.08] font-extrabold text-white lg:mt-[14px] lg:text-[40px] lg:leading-[1.04]">
            Run your agency <br className="hidden sm:block" />
            from your phone.
          </h2>
          <p className="mt-[12px] text-[14.5px] leading-[1.45] text-white/85 lg:mt-[16px] lg:text-[16.5px] lg:leading-[1.35]">
            Every WhatsApp and portal enquiry lands in one lead inbox, <br className="hidden lg:block" />scored by AI, with listings, deals and commissions beside it.
          </p>
          <ul className="mt-[16px] flex flex-wrap gap-[8px]">
            {["AI lead scoring", "WhatsApp lead capture", "Works on any Android phone"].map((t) => (
              <li key={t} className="rounded-full border border-white/20 bg-white/8 px-[12px] py-[5px] text-[12.5px] font-semibold text-white/90">
                {t}
              </li>
            ))}
          </ul>
          </div>

          <div className="swipe-row -mx-[18px] mt-[30px] flex gap-[10px] overflow-x-auto px-[18px] pt-[18px] pb-[4px] sm:mx-0 sm:grid sm:grid-cols-3 sm:overflow-visible sm:px-0 lg:gap-[12px] lg:pt-0">
            {plans.map((p, i) => (
              <div
                key={p.name}
                data-reveal="soft"
                style={delay(200 + i * 70)}
                className={`relative w-[200px] shrink-0 rounded-[14px] bg-white px-[15px] pt-[18px] pb-[18px] sm:w-auto ${
                  p.popular ? "ring-[3px] ring-[#7cc0ff] shadow-[0_0_30px_rgba(80,163,251,0.55)]" : ""
                }`}
              >
                {p.popular && (
                  <span className="absolute -top-[16px] left-1/2 -translate-x-1/2 rounded-full bg-brand-600 px-[16px] py-[5px] text-[13.5px] font-semibold whitespace-nowrap text-white">
                    Most popular
                  </span>
                )}
                <div className="text-[15px] font-semibold text-ink">{p.name}</div>
                <div className="mt-[2px] text-[17px] font-bold tracking-[-0.01em] text-ink">
                  {p.price}
                  <span className="text-[14px] font-medium">/mo</span>
                </div>
                <ul className="mt-[10px] space-y-[5px]">
                  {p.features.map((f) => (
                    <li key={f} className="flex items-center gap-[7px] text-[13px] whitespace-nowrap text-[#2d3a4f]">
                      <Check className="size-[16px] shrink-0 text-brand-600" strokeWidth={3} />
                      {f}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          <Link
            href="/broker-desk#tour"
            data-reveal="soft"
            style={delay(420)}
            className="btn-primary mt-[24px] inline-flex h-[50px] items-center gap-3 rounded-[13px] px-[24px] text-[15px] font-semibold lg:mt-[28px] lg:h-[58px] lg:rounded-[14px] lg:px-[28px] lg:text-[16px]"
          >
            Book a free demo <ArrowRight className="size-[22px]" strokeWidth={2.4} />
          </Link>
        </div>

        <div data-reveal="device" style={delay(200)} className="relative mt-[40px] hidden self-start origin-top-left scale-[0.82] sm:block lg:mt-[10px] lg:ml-[24px] lg:self-center lg:scale-[0.66] xl:scale-[0.82] min-[1400px]:scale-100">
          <LaptopMockup />
          <div data-reveal="phone" style={delay(450)} className="absolute right-[-112px] bottom-[-14px]">
            <PhoneMockup />
          </div>
        </div>
        <div data-reveal="phone" className="mt-[34px] flex justify-center sm:hidden">
          <PhoneMockup />
        </div>
      </div>
    </section>
  );
}
