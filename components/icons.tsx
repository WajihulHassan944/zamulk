import type { SVGProps } from "react";

type P = SVGProps<SVGSVGElement>;

export function WhatsAppIcon(props: P) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" {...props}>
      <path d="M17.47 14.38c-.3-.15-1.75-.86-2.02-.96-.27-.1-.47-.15-.67.15-.2.3-.77.96-.94 1.16-.17.2-.35.22-.64.07-.3-.15-1.25-.46-2.38-1.47-.88-.79-1.47-1.76-1.65-2.06-.17-.3-.02-.46.13-.6.13-.14.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.03-.52-.07-.15-.67-1.6-.92-2.2-.24-.58-.49-.5-.67-.5h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.48s1.07 2.88 1.21 3.08c.15.2 2.1 3.2 5.08 4.49.71.31 1.26.49 1.69.63.71.22 1.36.19 1.87.12.57-.09 1.75-.72 2-1.41.25-.7.25-1.29.17-1.41-.07-.13-.27-.2-.57-.35M12.05 21.5h-.01a9.4 9.4 0 0 1-4.8-1.31l-.34-.2-3.57.93.95-3.48-.22-.36a9.4 9.4 0 0 1-1.44-5.02c0-5.2 4.24-9.44 9.45-9.44a9.4 9.4 0 0 1 6.68 2.77 9.38 9.38 0 0 1 2.76 6.68c0 5.21-4.24 9.44-9.45 9.44M20.08 3.92A11.27 11.27 0 0 0 12.05.6C5.8.6.7 5.7.7 11.95c0 2 .52 3.95 1.52 5.67L.6 23.4l5.92-1.55a11.3 11.3 0 0 0 5.42 1.38h.01c6.25 0 11.35-5.09 11.35-11.35 0-3.03-1.18-5.88-3.32-8.02" />
    </svg>
  );
}

export function FacebookIcon(props: P) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" {...props}>
      <path d="M13.5 21v-7.5h2.53l.38-2.94H13.5V8.69c0-.85.24-1.43 1.46-1.43h1.56V4.63a20.6 20.6 0 0 0-2.27-.12c-2.25 0-3.79 1.37-3.79 3.9v2.15H7.92v2.94h2.54V21h3.04Z" />
    </svg>
  );
}

export function InstagramIcon(props: P) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true" {...props}>
      <rect x="3.5" y="3.5" width="17" height="17" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.3" cy="6.7" r="1" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function LinkedInIcon(props: P) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" {...props}>
      <path d="M6.94 8.5H3.56V20h3.38V8.5ZM5.25 3a1.96 1.96 0 1 0 0 3.92 1.96 1.96 0 0 0 0-3.92ZM20.44 13.4c0-3.1-1.66-4.54-3.87-4.54-1.78 0-2.58.98-3.02 1.67V8.5h-3.38c.04.95 0 11.5 0 11.5h3.38v-6.42c0-.34.03-.69.12-.93.27-.69.89-1.4 1.93-1.4 1.36 0 1.9 1.04 1.9 2.56V20h3.38l-.44-6.6Z" />
    </svg>
  );
}

export function YouTubeIcon(props: P) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" {...props}>
      <path d="M21.58 7.19a2.5 2.5 0 0 0-1.76-1.77C18.25 5 12 5 12 5s-6.25 0-7.82.42A2.5 2.5 0 0 0 2.42 7.2C2 8.77 2 12 2 12s0 3.23.42 4.81a2.5 2.5 0 0 0 1.76 1.77C5.75 19 12 19 12 19s6.25 0 7.82-.42a2.5 2.5 0 0 0 1.76-1.77C22 15.23 22 12 22 12s0-3.23-.42-4.81ZM10 15V9l5.2 3L10 15Z" />
    </svg>
  );
}

export function GooglePlayIcon(props: P) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" {...props}>
      <path fill="#00d7fe" d="M3.6 2.3c-.3.3-.4.8-.4 1.4v16.6c0 .6.2 1.1.4 1.4l.1.1 9.3-9.3v-.2L3.7 2.2l-.1.1Z" />
      <path fill="#ffce00" d="m16.1 15.6-3.1-3.1v-.2l3.1-3.1.1.1 3.7 2.1c1 .6 1 1.6 0 2.2l-3.7 2.1-.1-.1Z" />
      <path fill="#ff3a44" d="M16.2 15.5 13 12.3l-9.4 9.4c.4.4.9.4 1.6.1l11-6.3" />
      <path fill="#00f076" d="M16.2 9.1 5.2 2.8c-.7-.4-1.2-.3-1.6.1l9.4 9.4 3.2-3.2Z" />
    </svg>
  );
}

export function AppleIcon(props: P) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" {...props}>
      <path d="M16.37 12.62c-.02-2.36 1.93-3.5 2.02-3.55-1.1-1.61-2.82-1.83-3.43-1.85-1.46-.15-2.85.86-3.59.86-.74 0-1.88-.84-3.09-.82-1.59.02-3.06.93-3.88 2.35-1.65 2.87-.42 7.12 1.19 9.45.79 1.14 1.72 2.42 2.95 2.37 1.18-.05 1.63-.77 3.06-.77 1.43 0 1.83.77 3.08.74 1.27-.02 2.08-1.16 2.86-2.31.9-1.32 1.27-2.6 1.29-2.67-.03-.01-2.47-.95-2.5-3.77ZM14.02 5.69c.65-.79 1.09-1.89.97-2.98-.94.04-2.07.62-2.74 1.41-.6.7-1.13 1.81-.99 2.88 1.05.08 2.12-.53 2.76-1.31Z" />
    </svg>
  );
}

/** Faint line-art of Faisal Mosque used behind the hero search card. */
export function MosqueLineArt(props: P) {
  return (
    <svg viewBox="0 0 240 200" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}>
      {/* minarets */}
      <path d="M44 150V46l3-14 3 14v104M42 46h10M43 70h8M43 96h8" />
      <path d="M86 152V70l2.5-12 2.5 12v82M84.5 70h8" />
      <path d="M150 152V66l2.5-12 2.5 12v86M148.5 66h8" />
      <path d="M190 150V40l3-15 3 15v110M188 40h10M189 66h8M189 92h8" />
      {/* tent hall */}
      <path d="M60 150 120 88l60 62" />
      <path d="M72 150 120 102l48 48" />
      <path d="M120 88v62M96 150l24-36 24 36" />
      {/* base + landscape */}
      <path d="M20 152h200M8 160c30-6 60-6 92 0s70 6 132 0" />
      <path d="M18 172c22-5 44-5 66 0M130 176c26-5 54-5 84 0" />
      {/* trees */}
      <path d="M14 152c-6-4-6-14 2-16 2-8 12-8 14 0 8 2 8 12 2 16M22 152v-10" />
      <path d="M212 152c-5-4-5-12 2-14 2-7 10-7 12 0 7 2 7 10 2 14M220 152v-9" />
    </svg>
  );
}

/* ---------- Agency logo marks (fictional) ---------- */

export function MarkBuildings(props: P) {
  return (
    <svg viewBox="0 0 32 32" fill="currentColor" aria-hidden="true" {...props}>
      <rect x="4" y="12" width="6" height="16" rx="1" opacity=".7" />
      <rect x="12" y="4" width="7" height="24" rx="1" />
      <rect x="21" y="9" width="6" height="19" rx="1" opacity=".85" />
    </svg>
  );
}

export function MarkSapphire(props: P) {
  return (
    <svg viewBox="0 0 32 32" aria-hidden="true" {...props}>
      <circle cx="16" cy="16" r="15" fill="#1875e5" />
      <path d="M20.5 10.8c-1.1-1.2-2.7-1.8-4.4-1.8-2.9 0-4.9 1.6-4.9 3.9 0 4.6 8.8 3 8.8 6.6 0 1.3-1.3 2.2-3.3 2.2-1.8 0-3.3-.7-4.4-1.9" fill="none" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" />
    </svg>
  );
}

export function MarkAlHafiz(props: P) {
  return (
    <svg viewBox="0 0 32 32" fill="none" stroke="#1875e5" strokeWidth="1.8" strokeLinejoin="round" aria-hidden="true" {...props}>
      <path d="M4 28V14h6v14M10 28V6h8v22M18 28V11h6v17M24 28V16h4v12M2 28h28" />
      <path d="M13 10h2M13 14h2M13 18h2M13 22h2" />
    </svg>
  );
}

export function MarkGrand(props: P) {
  return (
    <svg viewBox="0 0 32 32" fill="none" aria-hidden="true" {...props}>
      <path d="M26 10.5A11 11 0 1 0 27 18h-10" stroke="#e5383b" strokeWidth="4" strokeLinecap="round" />
    </svg>
  );
}

export function MarkPermium(props: P) {
  return (
    <svg viewBox="0 0 40 40" aria-hidden="true" {...props}>
      <path d="M6 30V14l14-8 14 8v16" fill="none" stroke="#0f2a52" strokeWidth="4" strokeLinejoin="round" />
      <path d="M13 30V19l7-4 7 4v11" fill="#0f2a52" />
      <path d="M17 30v-7h6v7" fill="#fff" />
    </svg>
  );
}

export function MarkApex(props: P) {
  return (
    <svg viewBox="0 0 40 40" aria-hidden="true" {...props}>
      <path d="M20 5 35 34H5L20 5Z" fill="#1875e5" />
      <path d="M20 5 27 34H13L20 5Z" fill="#0f5bc0" />
    </svg>
  );
}

export function MarkZenith(props: P) {
  return (
    <svg viewBox="0 0 40 40" aria-hidden="true" {...props}>
      <circle cx="20" cy="20" r="19" fill="#13753e" />
      <path d="M11 30V18h4v12M17 30V11h5v19M24 30V15h4v15M9 30h22" stroke="#fff" strokeWidth="2" fill="none" strokeLinejoin="round" />
    </svg>
  );
}

export function MarkBahria(props: P) {
  return (
    <svg viewBox="0 0 40 40" aria-hidden="true" {...props}>
      <path d="M5 26c6-10 18-14 30-10-10-1-19 3-26 12l-4-2Z" fill="#c99a2e" />
      <path d="M7 30c8-8 18-10 28-8-9 0-17 3-24 10l-4-2Z" fill="#14366b" />
    </svg>
  );
}

export function MarkCapital(props: P) {
  return (
    <svg viewBox="0 0 40 40" aria-hidden="true" {...props}>
      <rect x="7" y="20" width="5" height="12" fill="#d4a12a" />
      <rect x="14" y="12" width="5" height="20" fill="#e0b13c" />
      <rect x="21" y="8" width="5" height="24" fill="#c8901c" />
      <rect x="28" y="16" width="5" height="16" fill="#e0b13c" />
      <path d="M5 33h30" stroke="#b07a12" strokeWidth="2" />
    </svg>
  );
}
