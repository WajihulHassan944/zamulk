import { useId } from "react";

/**
 * The Zamulk mark as a glossy glass emblem on a lit pedestal: the centrepiece of the
 * "Under one roof" stage. Drawn in vector (traced from the brand logo) so it stays crisp
 * at any scale. `pulse` changes whenever the active service changes, replaying a soft flare.
 */
export function ZamulkEmblem({ pulse }: { pulse: string }) {
  const id = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const u = (k: string) => `url(#${k}${id})`;

  // Brand-mark geometry (logo coordinate space, 151 × 138).
  const legs = (
    <>
      <line x1="32.5" y1="22.7" x2="32.5" y2="90" strokeWidth="21.6" strokeLinecap="butt" mask={u("gap")} />
      <circle cx="32.5" cy="22.7" r="10.8" stroke="none" />
      <g clipPath={u("cut")}>
        <line x1="20" y1="115" x2="85" y2="9" strokeWidth="24" />
        <line x1="67" y1="91" x2="114" y2="10" strokeWidth="22" />
      </g>
    </>
  );
  const roofLeg = <line x1="108.2" y1="30.9" x2="122.5" y2="51.2" strokeWidth="24" clipPath={u("cut")} />;

  return (
    <div className="zm-emblem relative h-full w-full" role="img" aria-label="Zamulk">
      {/* pedestal */}
      <div aria-hidden className="absolute bottom-[8px] left-1/2 h-[58px] w-[270px] -translate-x-1/2">
        <div className="zm-ped-glow absolute -inset-x-[40px] -inset-y-[26px] rounded-[50%] bg-[radial-gradient(closest-side,rgb(67_179_243/0.5),rgb(24_117_229/0.16)_55%,transparent)] blur-[6px]" />
        <div className="absolute inset-x-[6px] bottom-0 h-[42px] rounded-[50%] bg-[linear-gradient(180deg,#b9d8fb,#7fb2f0)] shadow-[0_18px_30px_-14px_rgb(24_117_229/0.55)]" />
        <div className="absolute inset-x-0 top-0 h-[44px] rounded-[50%] border border-white/90 bg-[radial-gradient(120%_90%_at_50%_30%,#ffffff,#eaf3ff_55%,#cfe2fb)] shadow-[inset_0_-3px_8px_rgb(24_117_229/0.22)]" />
        <div className="zm-ring absolute inset-x-[22px] top-[7px] h-[30px] rounded-[50%] border-[1.5px] border-[#5cb8ff] shadow-[0_0_16px_rgb(67_179_243/0.7),inset_0_0_10px_rgb(67_179_243/0.45)]" />
        <div key={pulse} className="zm-flare absolute inset-x-[30px] top-[4px] h-[34px] rounded-[50%] bg-[radial-gradient(closest-side,rgb(120_200_255/0.9),transparent)]" />
      </div>

      {/* mark */}
      <div className="zm-float absolute -top-[6px] left-1/2 w-[168px]">
        <svg viewBox="6 9 130 112" className="block h-auto w-full overflow-visible" aria-hidden>
          <defs>
            <clipPath id={`cut${id}`}>
              <rect x="0" y="24" width="151" height="120" />
            </clipPath>
            <mask id={`gap${id}`} maskUnits="userSpaceOnUse" x="0" y="0" width="151" height="138">
              <rect width="151" height="138" fill="#fff" />
              <line x1="20" y1="115" x2="85" y2="9" stroke="#000" strokeWidth="31" strokeLinecap="round" />
            </mask>
            <linearGradient id={`fill${id}`} gradientUnits="userSpaceOnUse" x1="10" y1="12" x2="70" y2="124">
              <stop offset="0" stopColor="#6cbcff" />
              <stop offset="0.45" stopColor="#3590f5" />
              <stop offset="1" stopColor="#1657c9" />
            </linearGradient>
            <linearGradient id={`leg${id}`} gradientUnits="userSpaceOnUse" x1="100" y1="22" x2="128" y2="64">
              <stop offset="0" stopColor="#d4e9ff" />
              <stop offset="1" stopColor="#78aef5" />
            </linearGradient>
            <linearGradient id={`sheen${id}`} gradientUnits="userSpaceOnUse" x1="12" y1="14" x2="78" y2="96">
              <stop offset="0" stopColor="#fff" stopOpacity="0.9" />
              <stop offset="0.55" stopColor="#fff" stopOpacity="0.12" />
              <stop offset="1" stopColor="#fff" stopOpacity="0" />
            </linearGradient>
            <filter id={`shadow${id}`} x="-30%" y="-30%" width="160%" height="170%">
              <feDropShadow dx="0" dy="7" stdDeviation="7" floodColor="#1f6fe0" floodOpacity="0.38" />
            </filter>
            <mask id={`shape${id}`} maskUnits="userSpaceOnUse" x="0" y="0" width="151" height="138">
              <g stroke="#fff" fill="#fff" strokeLinecap="round">
                {roofLeg}
                {legs}
              </g>
            </mask>
          </defs>

          <g filter={u("shadow")} strokeLinecap="round" fill="none">
            <g stroke={u("leg")}>{roofLeg}</g>
            <g stroke={u("fill")} fill={u("fill")}>
              {legs}
            </g>
          </g>
          {/* glass sheen: a narrower, lighter pass of the same strokes, nudged towards the light */}
          <g transform="translate(-1.6 -1.6)" stroke={u("sheen")} fill="none" strokeLinecap="round" opacity="0.38" mask={u("shape")}>
            <line x1="30.5" y1="22.7" x2="30.5" y2="74" strokeWidth="6" />
            <g clipPath={u("cut")}>
              <line x1="20" y1="115" x2="85" y2="9" strokeWidth="7" />
              <line x1="67" y1="91" x2="114" y2="10" strokeWidth="6" />
            </g>
          </g>
          {/* slow light sweep across the glass */}
          <g mask={u("shape")}>
            <rect className="zm-shine" x="-40" y="0" width="22" height="140" fill="#fff" opacity="0.55" />
          </g>
          {/* the logo's 4-pane window */}
          <g fill={u("fill")}>
            <rect x="99.3" y="72.7" width="3.9" height="3.9" rx="0.9" />
            <rect x="103.9" y="72.7" width="3.9" height="3.9" rx="0.9" />
            <rect x="99.3" y="77.4" width="3.9" height="3.9" rx="0.9" />
            <rect x="103.9" y="77.4" width="3.9" height="3.9" rx="0.9" />
          </g>
        </svg>
      </div>

      {/* wordmark standing on the pedestal, with a faint reflection */}
      <div className="absolute inset-x-0 top-[148px] text-center text-[33px] leading-none font-extrabold tracking-[0.09em] text-[#0b2a5b] [text-shadow:0_1px_0_#fff]">ZAMULK</div>
      <div aria-hidden className="zm-reflect absolute inset-x-0 top-[182px] text-center text-[33px] leading-none font-extrabold tracking-[0.09em] text-[#0b2a5b]">
        ZAMULK
      </div>
    </div>
  );
}
