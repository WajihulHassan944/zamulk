import { useId } from "react";

/**
 * The Zamulk mark, flat two-tone, standing on a quiet base: the centrepiece of the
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
      {/* base: a quiet, flat disc (no glow) */}
      <div aria-hidden className="absolute bottom-[14px] left-1/2 h-[46px] w-[250px] -translate-x-1/2">
        <div className="absolute inset-x-[10px] bottom-[-6px] h-[22px] rounded-[50%] bg-[radial-gradient(closest-side,rgb(14_23_38/0.10),transparent)]" />
        <div className="absolute inset-0 rounded-[50%] border border-[#d6e6fa] bg-[linear-gradient(180deg,#ffffff,#eef5ff)]" />
        <div className="absolute inset-x-[34px] top-[9px] h-[26px] rounded-[50%] border border-dashed border-[#bcd7fb]" />
        <div key={pulse} className="zm-flare absolute inset-x-[40px] top-[8px] h-[28px] rounded-[50%] bg-[radial-gradient(closest-side,rgb(24_117_229/0.16),transparent)]" />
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
            <linearGradient id={`fill${id}`} x1="0" x2="0" y1="0" y2="1">
              <stop offset="0" stopColor="#1875e5" />
              <stop offset="1" stopColor="#1875e5" />
            </linearGradient>
            <linearGradient id={`leg${id}`} x1="0" x2="0" y1="0" y2="1">
              <stop offset="0" stopColor="#8cc1f7" />
              <stop offset="1" stopColor="#8cc1f7" />
            </linearGradient>
            <linearGradient id={`sheen${id}`} gradientUnits="userSpaceOnUse" x1="12" y1="14" x2="78" y2="96">
              <stop offset="0" stopColor="#fff" stopOpacity="0.9" />
              <stop offset="0.55" stopColor="#fff" stopOpacity="0.12" />
              <stop offset="1" stopColor="#fff" stopOpacity="0" />
            </linearGradient>
            <filter id={`shadow${id}`} x="-30%" y="-30%" width="160%" height="170%">
              <feDropShadow dx="0" dy="4" stdDeviation="4" floodColor="#0e1726" floodOpacity="0.10" />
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
      <div className="absolute inset-x-0 top-[150px] text-center text-[30px] leading-none font-extrabold tracking-[0.09em] text-[#0b2a5b]">ZAMULK</div>
    </div>
  );
}
