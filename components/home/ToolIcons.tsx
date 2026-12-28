/**
 * Tool icons: drawn by hand on a 48px grid, two tones each.
 * The light tone fills the main body, the dark tone draws the structure (2px, round joins).
 * Built to read at 34px and to keep the same visual weight side by side.
 */
type P = { dark: string; light: string };
const S = { fill: "none", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round" } as const;

export function IconAssessment({ dark, light }: P) {
  return (
    <svg viewBox="0 0 48 48" aria-hidden="true">
      <path d="M9 23 24 11l15 12v17a2 2 0 0 1-2 2H11a2 2 0 0 1-2-2z" fill={light} />
      <g stroke={dark} {...S}>
        <path d="M6 25 24 10.5 42 25" />
        <path d="M10 22.5V40a2 2 0 0 0 2 2h24a2 2 0 0 0 2-2V22.5" />
        <path d="m15 35.5 6-6 4 2.5 7.5-8.5" />
        <path d="M28.5 23.5h4v4" />
      </g>
    </svg>
  );
}

export function IconMaps({ dark, light }: P) {
  return (
    <svg viewBox="0 0 48 48" aria-hidden="true">
      <path d="M19 8.5 29 12.5v27L19 35.5z" fill={light} />
      <g stroke={dark} {...S}>
        <path d="M8 12.5 19 8.5l10 4 11-4v27l-11 4-10-4-11 4z" />
        <path d="M19 8.5v27M29 12.5v27" />
      </g>
      <g stroke={dark} {...S} strokeWidth={1.5}>
        <path d="M11 27c2.5-1 4.5.5 5.5-2.5" />
        <path d="M32 19c2 1.5 4.5.5 5 3.5" />
      </g>
    </svg>
  );
}

export function IconCalculator({ dark, light }: P) {
  return (
    <svg viewBox="0 0 48 48" aria-hidden="true">
      <rect x="8" y="7" width="20" height="33" rx="3" fill={light} />
      <rect x="12" y="11" width="12" height="7" rx="1.5" fill="#fff" />
      <g stroke={dark} {...S}>
        <rect x="8" y="7" width="20" height="33" rx="3" />
        <rect x="12" y="11" width="12" height="7" rx="1.5" />
      </g>
      <g fill={dark}>
        <circle cx="13.5" cy="25" r="1.6" />
        <circle cx="18" cy="25" r="1.6" />
        <circle cx="22.5" cy="25" r="1.6" />
        <circle cx="13.5" cy="31" r="1.6" />
        <circle cx="18" cy="31" r="1.6" />
        <circle cx="22.5" cy="31" r="1.6" />
      </g>
      <rect x="32" y="12" width="8" height="29" rx="1.5" fill="#fff" stroke={dark} strokeWidth="2" />
      <g stroke={dark} {...S} strokeWidth={1.5}>
        <path d="M32 17.5h3.5M32 23h2.5M32 28.5h3.5M32 34h2.5" />
      </g>
    </svg>
  );
}

export function IconConverter({ dark, light }: P) {
  return (
    <svg viewBox="0 0 48 48" aria-hidden="true">
      <rect x="7" y="8" width="15" height="15" rx="3" fill={light} />
      <rect x="26" y="25" width="15" height="15" rx="3" fill={light} />
      <g stroke={dark} {...S}>
        <rect x="7" y="8" width="15" height="15" rx="3" />
        <rect x="26" y="25" width="15" height="15" rx="3" />
        <path d="M27 13h10.5l-3-3M37.5 13l-3 3" />
        <path d="M21 35H10.5l3-3M10.5 35l3 3" />
      </g>
      <g stroke={dark} {...S} strokeWidth={1.5}>
        <path d="M11.5 15.5h6M30.5 32.5h6M33.5 29.5v6" />
      </g>
    </svg>
  );
}

export function IconPlot({ dark, light }: P) {
  return (
    <svg viewBox="0 0 48 48" aria-hidden="true">
      <path d="M12 12h26v22H12z" fill={light} />
      <path d="M12 12h26v22H12z" stroke={dark} {...S} strokeDasharray="3.5 3.5" />
      <g stroke={dark} {...S}>
        <path d="M12 40h26M12 38v4M38 38v4" />
        <path d="M6 12v22M4 12h4M4 34h4" />
      </g>
      <g stroke={dark} {...S} strokeWidth={1.5}>
        <path d="M19 26.5 25 19l6 7.5M21 26.5v-3.5h8v3.5" />
      </g>
    </svg>
  );
}

export function IconBell({ dark, light }: P) {
  return (
    <svg viewBox="0 0 48 48" aria-hidden="true">
      <path d="M13 32V22a11 11 0 0 1 22 0v10l3 4H10z" fill={light} />
      <g stroke={dark} {...S}>
        <path d="M13 32V22a11 11 0 0 1 22 0v10l3 4H10z" />
        <path d="M20 40a4.2 4.2 0 0 0 8 0" />
        <path d="M24 8v3" />
      </g>
      <circle cx="35.5" cy="12.5" r="5" fill="#fff" stroke={dark} strokeWidth="2" />
      <path d="M35.5 10.5v2.3l1.4 1" stroke={dark} {...S} strokeWidth={1.5} />
    </svg>
  );
}

export function IconPin({ dark, light }: P) {
  return (
    <svg viewBox="0 0 48 48" aria-hidden="true">
      <path d="M7 36l9-4 8 4 8-4 9 4" stroke={dark} {...S} strokeWidth={1.5} />
      <path d="M24 33s-11-9.2-11-17.5a11 11 0 0 1 22 0C35 23.8 24 33 24 33z" fill={light} />
      <g stroke={dark} {...S}>
        <path d="M24 33s-11-9.2-11-17.5a11 11 0 0 1 22 0C35 23.8 24 33 24 33z" />
        <path d="M7 41h34" />
      </g>
      <g stroke={dark} {...S} strokeWidth={1.5}>
        <path d="M19.5 17.5 24 13.5l4.5 4M21 17v4h6v-4" />
      </g>
    </svg>
  );
}

export function IconReports({ dark, light }: P) {
  return (
    <svg viewBox="0 0 48 48" aria-hidden="true">
      <rect x="10" y="27" width="6" height="13" rx="1.5" fill={light} />
      <rect x="21" y="21" width="6" height="19" rx="1.5" fill={light} />
      <rect x="32" y="15" width="6" height="25" rx="1.5" fill={light} />
      <g stroke={dark} {...S}>
        <rect x="10" y="27" width="6" height="13" rx="1.5" />
        <rect x="21" y="21" width="6" height="19" rx="1.5" />
        <rect x="32" y="15" width="6" height="25" rx="1.5" />
        <path d="M7 41.5h34" />
        <path d="m9 20 8-6 6 3.5L34.5 8" />
        <path d="M30 8h4.5v4.5" />
      </g>
    </svg>
  );
}

export function IconOverseas({ dark, light }: P) {
  return (
    <svg viewBox="0 0 48 48" aria-hidden="true">
      <circle cx="21" cy="21" r="13" fill={light} />
      <g stroke={dark} {...S}>
        <circle cx="21" cy="21" r="13" />
        <ellipse cx="21" cy="21" rx="5.5" ry="13" />
      </g>
      <g stroke={dark} {...S} strokeWidth={1.5}>
        <path d="M8 21h26M10 14.5h22M10 27.5h12" />
      </g>
      <rect x="27" y="25" width="14" height="17" rx="2.5" fill="#fff" stroke={dark} strokeWidth="2" />
      <g stroke={dark} {...S} strokeWidth={1.5}>
        <path d="M30.5 29.5h7" />
      </g>
      <path d="m30.5 35.5 2.5 2.5 4.5-5" stroke={dark} {...S} />
    </svg>
  );
}

export function IconVision({ dark, light }: P) {
  return (
    <svg viewBox="0 0 48 48" aria-hidden="true">
      <path d="M12 14h4l2.5-3.5h11L32 14h4a4 4 0 0 1 4 4v13a4 4 0 0 1-4 4H12a4 4 0 0 1-4-4V18a4 4 0 0 1 4-4z" fill={light} />
      <circle cx="24" cy="24.5" r="6" fill="#fff" />
      <g stroke={dark} {...S}>
        <path d="M12 14h4l2.5-3.5h11L32 14h4a4 4 0 0 1 4 4v13a4 4 0 0 1-4 4H12a4 4 0 0 1-4-4V18a4 4 0 0 1 4-4z" />
        <circle cx="24" cy="24.5" r="6" />
      </g>
      <circle cx="24" cy="24.5" r="2.2" fill={dark} />
      <g stroke={dark} {...S} strokeWidth={1.5}>
        <path d="M11 39.5c7 4 19 4 26 0" />
        <path d="m33.5 38.6 3.6.9-1 3.5" />
      </g>
    </svg>
  );
}

export function IconCrm({ dark, light }: P) {
  return (
    <svg viewBox="0 0 48 48" aria-hidden="true">
      <path d="M9 9h5v24H9a3 3 0 0 1-3-3V12a3 3 0 0 1 3-3z" fill={light} />
      <g stroke={dark} {...S}>
        <rect x="6" y="9" width="36" height="24" rx="3" />
        <path d="M14 9v24M24 33v6M17 40h14" />
      </g>
      <g stroke={dark} {...S} strokeWidth={1.5}>
        <path d="M14 14.5h28M19 20h3M25 20h12M19 26h3M25 26h8" />
      </g>
    </svg>
  );
}

export function IconShield({ dark, light }: P) {
  return (
    <svg viewBox="0 0 48 48" aria-hidden="true">
      <path d="M24 6 39 11.5v11c0 9.5-6.4 16.4-15 19.5-8.6-3.1-15-10-15-19.5v-11z" fill={light} />
      <g stroke={dark} {...S}>
        <path d="M24 6 39 11.5v11c0 9.5-6.4 16.4-15 19.5-8.6-3.1-15-10-15-19.5v-11z" />
        <path d="m17.5 24 4.5 4.5 8.5-9" />
      </g>
    </svg>
  );
}

export function IconBroker({ dark, light }: P) {
  return (
    <svg viewBox="0 0 48 48" aria-hidden="true">
      <circle cx="20" cy="16" r="7" fill={light} />
      <path d="M7 40c0-7.7 5.8-13 13-13s13 5.3 13 13z" fill={light} />
      <g stroke={dark} {...S}>
        <circle cx="20" cy="16" r="7" />
        <path d="M7 40c0-7.7 5.8-13 13-13 3 0 5.7.9 7.8 2.5" />
      </g>
      <circle cx="35" cy="34" r="7.5" fill="#fff" stroke={dark} strokeWidth="2" />
      <path d="m31.8 34.2 2.3 2.3 4.2-4.5" stroke={dark} {...S} />
    </svg>
  );
}

export function IconFast({ dark, light }: P) {
  return (
    <svg viewBox="0 0 48 48" aria-hidden="true">
      <circle cx="27" cy="27" r="14" fill={light} />
      <g stroke={dark} {...S}>
        <circle cx="27" cy="27" r="14" />
        <path d="M27 19v8l5 3.5" />
        <path d="M23 7h8M27 7v6M38.5 14.5l2.5-2.5" />
      </g>
      <g stroke={dark} {...S} strokeWidth={1.5}>
        <path d="M5 22h6M3 28h6M6 34h5" />
      </g>
    </svg>
  );
}

export function IconExpired({ dark, light }: P) {
  return (
    <svg viewBox="0 0 48 48" aria-hidden="true">
      <rect x="8" y="10" width="32" height="30" rx="4" fill={light} />
      <path d="M8 18h32v-4a4 4 0 0 0-4-4H12a4 4 0 0 0-4 4z" fill="#fff" />
      <g stroke={dark} {...S}>
        <rect x="8" y="10" width="32" height="30" rx="4" />
        <path d="M8 18h32M16 6v7M32 6v7" />
        <path d="m19.5 24.5 9 9M28.5 24.5l-9 9" />
      </g>
    </svg>
  );
}

export function IconProjects({ dark, light }: P) {
  return (
    <svg viewBox="0 0 48 48" aria-hidden="true">
      <rect x="9" y="23" width="13" height="18" rx="2" fill={light} />
      <rect x="25" y="29" width="13" height="12" rx="2" fill={light} />
      <g stroke={dark} {...S}>
        <rect x="9" y="23" width="13" height="18" rx="2" />
        <rect x="25" y="29" width="13" height="12" rx="2" />
        <path d="M33 29V8M13 11h29M33 8l-5 3M18 11v7" />
        <path d="M5 41h38" />
      </g>
      <g stroke={dark} {...S} strokeWidth={1.5}>
        <path d="M13 28h5M13 33h5M29 34h5" />
        <path d="M16.5 18h3l-1.5 2.4z" />
      </g>
    </svg>
  );
}

export function IconHome({ dark, light }: P) {
  return (
    <svg viewBox="0 0 48 48" aria-hidden="true">
      <path d="M10 22 24 10.5 38 22v18H10z" fill={light} />
      <g stroke={dark} {...S}>
        <path d="M6 24.5 24 9.5l18 15" />
        <path d="M10 21.5V40a1.5 1.5 0 0 0 1.5 1.5h25A1.5 1.5 0 0 0 38 40V21.5" />
        <path d="M20.5 41.5V31.5h7v10" />
        <path d="M31.5 11.5v5" />
      </g>
      <rect x="15" y="25" width="5" height="5" rx="1" fill="#fff" stroke={dark} strokeWidth="1.5" />
    </svg>
  );
}

export function IconKey({ dark, light }: P) {
  return (
    <svg viewBox="0 0 48 48" aria-hidden="true">
      <circle cx="17" cy="20" r="10" fill={light} />
      <g stroke={dark} {...S}>
        <circle cx="17" cy="20" r="10" />
        <path d="M24.5 26.5 39 41M33 35l3.5-3.5M37 39l3-3" />
      </g>
      <circle cx="14" cy="17" r="3" fill="#fff" stroke={dark} strokeWidth="2" />
    </svg>
  );
}

export function IconTarget({ dark, light }: P) {
  return (
    <svg viewBox="0 0 48 48" aria-hidden="true">
      <circle cx="22" cy="26" r="15" fill={light} />
      <circle cx="22" cy="26" r="8" fill="#fff" />
      <g stroke={dark} {...S}>
        <circle cx="22" cy="26" r="15" />
        <circle cx="22" cy="26" r="8" />
        <path d="M22 26 37 11M32 9.5l5 1.5 1.5 5" />
      </g>
      <circle cx="22" cy="26" r="2.2" fill={dark} />
    </svg>
  );
}

export function IconHouseBuild({ dark, light }: P) {
  return (
    <svg viewBox="0 0 48 48" aria-hidden="true">
      <path d="M8 24 24 11l16 13v16H8z" fill={light} />
      <g stroke={dark} {...S}>
        <path d="M5 26 24 10l19 16" />
        <path d="M9 23v17h30V23" />
        <path d="M19 40V30h10v10" />
        <path d="M33 6v9M30 8.5h6" />
      </g>
    </svg>
  );
}

/** A bill with a percent seal: the price plus taxes and fees. */
export function IconCost({ dark, light }: P) {
  return (
    <svg viewBox="0 0 48 48" aria-hidden="true">
      <path d="M9 7h23v33l-3.8-2.8-3.9 2.8-3.8-2.8-3.8 2.8-3.9-2.8L9 40z" fill={light} />
      <g stroke={dark} {...S}>
        <path d="M32 22V7H9v33l3.8-2.8 3.9 2.8 3.8-2.8 2.5 1.8" />
      </g>
      <g stroke={dark} {...S} strokeWidth={1.5}>
        <path d="M14.5 14h12M14.5 20h8M14.5 26h5" />
      </g>
      <circle cx="33" cy="33" r="8.5" fill="#fff" stroke={dark} strokeWidth="2" />
      <path d="m30 36 6-6" stroke={dark} {...S} />
      <circle cx="30.3" cy="30.4" r="1.4" fill={dark} />
      <circle cx="35.7" cy="35.6" r="1.4" fill={dark} />
    </svg>
  );
}

/** A house standing on a stack of coins: what it earns in rent. */
export function IconRent({ dark, light }: P) {
  return (
    <svg viewBox="0 0 48 48" aria-hidden="true">
      <path d="M8 19 19 10l11 9v14H8z" fill={light} />
      <g stroke={dark} {...S}>
        <path d="M5 21 19 9.5 33 21" />
        <path d="M8.5 18.5V39H22" />
        <path d="M15.5 39v-9h6" />
      </g>
      <path d="M26 28.5v10c0 1.9 3.6 3.5 8 3.5s8-1.6 8-3.5v-10z" fill="#fff" />
      <g stroke={dark} {...S}>
        <ellipse cx="34" cy="28.5" rx="8" ry="3.5" fill={light} />
        <path d="M26 28.5v10c0 1.9 3.6 3.5 8 3.5s8-1.6 8-3.5v-10" />
        <path d="M26 33.5c0 1.9 3.6 3.5 8 3.5s8-1.6 8-3.5" />
      </g>
    </svg>
  );
}

/** A bank front. */
export function IconBank({ dark, light }: P) {
  return (
    <svg viewBox="0 0 48 48" aria-hidden="true">
      <path d="M7 18.5 24 8l17 10.5z" fill={light} />
      <path d="M8 36h32v5H8z" fill={light} />
      <g stroke={dark} {...S}>
        <path d="M7 18.5 24 8l17 10.5z" />
        <path d="M12.5 18.5V36M20 18.5V36M28 18.5V36M35.5 18.5V36" />
        <path d="M8 36h32v5H8z" />
      </g>
      <circle cx="24" cy="14.3" r="1.6" fill={dark} />
    </svg>
  );
}

export function IconGavel({ dark, light }: P) {
  return (
    <svg viewBox="0 0 48 48" aria-hidden="true">
      <path d="m16.5 17.5 9-9 9 9-9 9z" fill={light} />
      <g stroke={dark} {...S}>
        <path d="m16.5 17.5 9-9 9 9-9 9z" />
        <path d="m13.5 14.5 6 6M28.5 5.500l9 9M22.5 23.500l6 6" />
        <path d="M21 22 7.5 35.500a2.8 2.8 0 0 0 4 4L25 26" />
        <path d="M27 42h14M29.5 42v-3.500h9V42" />
      </g>
    </svg>
  );
}

export function IconTour({ dark, light }: P) {
  return (
    <svg viewBox="0 0 48 48" aria-hidden="true">
      <path d="M15 21.5 24 14l9 7.500V32H15z" fill={light} />
      <g stroke={dark} {...S}>
        <path d="M13 22.5 24 13.500l11 9" />
        <path d="M16 20.500V31h16V20.5" />
        <path d="M22 31v-6h4v6" />
        <path d="M13 29.500C8.5 31 6 33 6 35c0 3.9 8 7 18 7s18-3.1 18-7c0-2-2.5-4-7-5.5" />
        <path d="m20.5 38.5 3.5 3.5-3.5 3.5" />
      </g>
    </svg>
  );
}
