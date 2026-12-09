import Image from "next/image";
import { CalendarDays, Check, ChevronRight, Home, ImageIcon, MapPin, ShieldCheck } from "lucide-react";
import { delay } from "./motion-utils";

const steps = [
  { icon: CalendarDays, title: "Request visit", text: ["Tell us the property", "and preferred date."] },
  { icon: Home, title: "We inspect", text: ["Our local team visits", "and verifies the property."] },
  {
    icon: ImageIcon,
    title: "Get dated\nphoto report",
    text: ["Detailed photos, video", "and a short summary."],
  },
];

export function Overseas() {
  return (
    <section
      id="overseas"
      className="relative overflow-hidden bg-[linear-gradient(100deg,#f7faff_0%,#f1f6fd_55%,#e6f0fc_100%)]"
    >
      <div className="relative z-10 mx-auto h-[440px] max-w-[1440px] px-[55px] pt-[34px]">
        <div data-reveal>
        <div className="flex items-center gap-3">
          <span className="eyebrow">For overseas Pakistanis</span>
          <span className="h-[2px] w-[42px] bg-brand-600" />
        </div>
        <h2 className="font-display mt-[14px] text-[36px] leading-[1.02] font-extrabold text-ink">
          Your property, checked
          <br />
          by people you trust.
        </h2>
        <p className="mt-[16px] text-[15px] leading-[1.3] text-[#4b5a70]">
          Invest with confidence from anywhere in the world. We
          <br />
          visit, inspect and send you a dated photo report.
        </p>
        </div>

        <div data-reveal="fade" className="mt-[24px] flex items-start">
          {steps.map(({ icon: Icon, title, text }, i) => (
            <div key={title} className="flex items-start">
              {i > 0 && (
                <ChevronRight className="child-right mx-[12px] mt-[44px] size-[20px] text-ink/70" strokeWidth={2} style={delay(180 + i * 120)} />
              )}
              <div className="child-up w-[178px]" style={delay(120 + i * 120)}>
                <div className="grid size-[56px] place-items-center rounded-[14px] bg-[#dcebfd]">
                  <Icon className="size-[25px] text-brand-600" strokeWidth={1.9} />
                </div>
                <div className="mt-[12px] text-[15px] leading-[1.05] font-bold whitespace-pre-line text-ink">{title}</div>
                <div className="mt-[6px] text-[14px] leading-[1.3] whitespace-nowrap text-muted">
                  {text[0]}
                  <br />
                  {text[1]}
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* report card */}
        <div data-reveal="report" style={delay(150)} className="absolute top-[44px] left-[735px] w-[458px] -rotate-[4deg] rounded-[22px] border border-white bg-white/95 p-[18px] shadow-[0_30px_60px_-24px_rgba(15,42,82,0.35)]">
          <div className="flex items-center gap-3 pl-[10px]">
            <ShieldCheck className="size-[40px] fill-brand-400 text-white" strokeWidth={1.6} />
            <span className="text-[15px] font-bold text-ink">Property Inspection Report</span>
          </div>
          <div className="mt-[14px] grid grid-cols-[1.75fr_1fr] gap-[8px]">
            <div className="relative h-[190px] overflow-hidden rounded-[10px]">
              <Image src="/img/inspection-house.jpg" alt="Inspected house exterior" fill sizes="280px" className="object-cover" />
            </div>
            <div className="grid gap-[8px]">
              <div className="relative overflow-hidden rounded-[10px]">
                <Image src="/img/interior-1.jpg" alt="Living room" fill sizes="140px" className="object-cover" />
              </div>
              <div className="relative overflow-hidden rounded-[10px]">
                <Image src="/img/interior-2.jpg" alt="Lounge" fill sizes="140px" className="object-cover" />
              </div>
            </div>
          </div>
          <div className="mt-[14px] flex items-end justify-between px-[8px]">
            <div className="space-y-[6px] text-[14px] text-ink">
              <div className="flex items-center gap-[10px]">
                <CalendarDays className="size-[17px] text-ink/70" /> Visited: 22 Nov 2026
              </div>
              <div className="flex items-center gap-[10px]">
                <MapPin className="size-[17px] text-ink/70" /> Bahria Town Phase 8
              </div>
            </div>
            <span className="child-scale mb-[18px] inline-flex items-center gap-[6px] rounded-[8px] bg-[#e3f6e9] px-[12px] py-[5px] text-[14px] font-semibold text-verified-dark" style={delay(900)}>
              <Check className="draw-check size-[16px]" strokeWidth={3} style={delay(1150)} /> Verified
            </span>
          </div>
        </div>

      </div>
      {/* airplane window (generated photo asset) */}
      <div
        data-reveal="fade"
        className="settle-img absolute top-0 right-0 h-full w-[330px] overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_26%),linear-gradient(to_top,transparent,black_12%)] [mask-composite:intersect]"
      >
        {/* tilted + slight side-on perspective, oversized so the cabin wall covers the corners */}
        <div className="absolute top-[-26%] right-[-25%] bottom-[3%] left-[16%] origin-top-left [transform:perspective(900px)_rotateY(-16deg)_rotate(7deg)]">
          <Image
            src="/img/plane-window.jpg"
            alt="Lahore and Minar-e-Pakistan seen from an airplane window"
            fill
            sizes="420px"
            className="object-cover object-[50%_40%]"
          />
        </div>
      </div>
    </section>
  );
}
