/** Indicative Bahria Town Phase 8 rates per marla, used for the price guide in the listing wizard. */
export const RATE_PER_MARLA = {
  Sell: { House: 1_850_000, Flat: 2_100_000, Plot: 1_250_000, Commercial: 4_200_000, Farmhouse: 900_000 },
  Rent: { House: 9_500, Flat: 11_000, Plot: 1_500, Commercial: 22_000, Farmhouse: 6_000 },
} as const;

export const SQFT_PER_MARLA = 225;

export function toMarla(value: number, unit: "Marla" | "Kanal" | "Sq ft") {
  return unit === "Kanal" ? value * 20 : unit === "Sq ft" ? value / SQFT_PER_MARLA : value;
}

const ONES = ["", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten", "Eleven", "Twelve", "Thirteen", "Fourteen", "Fifteen", "Sixteen", "Seventeen", "Eighteen", "Nineteen"];
const TENS = ["", "", "Twenty", "Thirty", "Forty", "Fifty", "Sixty", "Seventy", "Eighty", "Ninety"];

function twoDigits(n: number) {
  if (n < 20) return ONES[n];
  return TENS[Math.floor(n / 10)] + (n % 10 ? `-${ONES[n % 10]}` : "");
}
function threeDigits(n: number) {
  const h = Math.floor(n / 100);
  const r = n % 100;
  return [h ? `${ONES[h]} Hundred` : "", r ? twoDigits(r) : ""].filter(Boolean).join(" ");
}

/** 18,500,000 → "One Crore Eighty-Five Lakh" (South Asian grouping). */
export function pkrWords(n: number) {
  n = Math.floor(n);
  if (!n) return "";
  const parts: string[] = [];
  const arab = Math.floor(n / 1_000_000_000);
  const crore = Math.floor((n % 1_000_000_000) / 10_000_000);
  const lakh = Math.floor((n % 10_000_000) / 100_000);
  const thousand = Math.floor((n % 100_000) / 1000);
  const rest = n % 1000;
  if (arab) parts.push(`${threeDigits(arab)} Arab`);
  if (crore) parts.push(`${twoDigits(crore)} Crore`);
  if (lakh) parts.push(`${twoDigits(lakh)} Lakh`);
  if (thousand) parts.push(`${twoDigits(thousand)} Thousand`);
  if (rest) parts.push(threeDigits(rest));
  return parts.join(" ");
}

/** Short headline price: 18,500,000 → "1.85 Crore", 95,000 → "95,000". */
export function pkrHeadline(n: number) {
  if (n >= 10_000_000) return `${(n / 10_000_000).toFixed(2).replace(/\.?0+$/, "")} Crore`;
  if (n >= 100_000) return `${(n / 100_000).toFixed(1).replace(/\.0$/, "")} Lakh`;
  return n.toLocaleString("en-IN");
}
