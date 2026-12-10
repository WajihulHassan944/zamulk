export const RATE = 0.14; // indicative annual rate (KIBOR + margin)

/** Monthly instalment on a reducing-balance loan. */
export function monthly(price: number, downPct: number, years: number) {
  const loan = price * (1 - downPct / 100);
  const r = RATE / 12;
  const n = years * 12;
  return (loan * r) / (1 - Math.pow(1 + r, -n));
}

export function fmtLakh(v: number) {
  return v >= 100_000 ? `PKR ${(v / 100_000).toFixed(2)} Lakh` : `PKR ${Math.round(v).toLocaleString("en-IN")}`;
}
