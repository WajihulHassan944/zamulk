/**
 * What each kind of account tells us about itself and its work. Sign-up, settings, the admin and the approvals all read
 * this one list, so a question added here is asked, kept and shown everywhere.
 * CNIC numbers are never asked for: our team sees the card at the office visit.
 */
import { townName } from "./towns";

export type Values = Record<string, string | string[] | undefined>;
type Text = "job" | "trade" | "phone" | "whatsapp" | "email" | "website" | "social" | "budget" | "rent" | "when" | "pay" | "owner" | "living" | "contact" | "time" | "since" | "team" | "deals" | "stock" | "hours" | "business" | "regNo" | "ntn" | "dealer" | "done" | "running" | "units" | "past" | "sells" | "nocs" | "land";
type List = "kinds" | "langs" | "services" | "prices" | "cities" | "registered" | "approvals" | "pays";
/** The answers, kept on the person, the agency or the company. */
export type Told = Partial<Record<Text, string>> & Partial<Record<List, string[]>>;

export type Ask = {
  key: Text | List | "wants" | "city" | "areas";
  label: string;
  /** what it is called in a list of answers */
  short?: string;
  kind: "text" | "long" | "phone" | "email" | "web" | "year" | "count" | "tax" | "town" | "towns" | "areas" | "one" | "many";
  options?: readonly string[];
  hint?: string;
  /** has to be answered before going on */
  need?: string;
  /** nice to have: an empty one does not make the profile unfinished */
  spare?: boolean;
  /** changed on the agency's own page, not in settings */
  page?: boolean;
  when?: (v: Values) => boolean;
};
export type Page = { id: string; title: string; sub: string; asks: Ask[] };

const has = (key: string, ...any: string[]) => (v: Values) => any.some((x) => (v[key] ?? []).includes(x));
const buying = has("wants", "Buy a home", "Invest");
export const SERVICES = ["Buying and selling", "Renting", "Plots and files", "Commercial", "Overseas buyers", "Legal papers", "Property care", "Price advice"];
export const LANGS = ["Urdu", "English", "Punjabi", "Pashto", "Sindhi", "Balochi", "Arabic"];
const COUNTS = ["None yet", "1 to 10", "11 to 30", "31 to 100", "More than 100"];
const reach = (phone: string): Ask[] => [
  { key: "phone", label: phone, kind: "phone", hint: "051 1234567", need: "Enter a number buyers can call." },
  { key: "whatsapp", label: "WhatsApp number", kind: "phone", hint: "0300 1234567" },
  { key: "email", label: "Office email", kind: "email", hint: "office@example.com" },
  { key: "website", label: "Website", kind: "web", hint: "www.example.com", spare: true },
  { key: "social", label: "Facebook or Instagram page", short: "Social page", kind: "text", hint: "facebook.com/yourpage", spare: true },
];

export const PERSON: Page[] = [
  {
    id: "need", title: "What do you need?", sub: "Choose what fits and skip the rest. You can change it later.",
    asks: [
      { key: "wants", label: "I want to", short: "Looking to", kind: "many", options: ["Buy a home", "Rent a home", "Sell or rent out", "Invest"] },
      { key: "city", label: "Which city?", short: "City", kind: "town" },
      { key: "kinds", label: "What kind of property?", short: "Kind of property", kind: "many", options: ["House", "Flat", "Plot", "Shop or office", "Farm house"] },
      { key: "budget", label: "Budget to buy (PKR)", short: "Budget to buy", kind: "one", options: ["Up to 50 Lakh", "50 Lakh to 1 Crore", "1 to 2 Crore", "2 to 5 Crore", "Above 5 Crore"], when: buying },
      { key: "pay", label: "How will you pay?", short: "Will pay by", kind: "one", options: ["Cash", "Bank finance", "Instalments"], when: buying },
      { key: "rent", label: "Rent a month (PKR)", short: "Rent a month", kind: "one", options: ["Up to 50,000", "50,000 to 1 Lakh", "1 to 2 Lakh", "Above 2 Lakh"], when: has("wants", "Rent a home") },
      { key: "owner", label: "Who owns what you are selling or renting out?", short: "Property owner", kind: "one", options: ["Me", "My family", "I have power of attorney"], when: has("wants", "Sell or rent out") },
      { key: "when", label: "When?", short: "Wants it", kind: "one", options: ["Now", "In 3 months", "This year", "Just looking"] },
    ],
  },
  {
    id: "you", title: "A little about you", sub: "Only our team sees this, so we can help you the right way.",
    asks: [
      { key: "job", label: "What do you do?", short: "Work", kind: "one", options: ["Job", "Own business", "Government", "Armed forces", "Retired", "Student", "At home"] },
      { key: "trade", label: "Your profession or business", short: "Profession", kind: "text", hint: "Doctor, textile, IT", when: has("job", "Job", "Own business", "Government") },
      { key: "living", label: "Who will live there?", short: "Who will live there", kind: "one", options: ["Just me", "A couple", "A family", "Tenants"], when: has("wants", "Buy a home", "Rent a home") },
      { key: "contact", label: "Best way to reach you", kind: "one", options: ["Zamulk messages", "WhatsApp", "Phone call"] },
      { key: "time", label: "Best time", kind: "one", options: ["Morning", "Afternoon", "Evening", "Any time"] },
      { key: "langs", label: "Languages you speak", short: "Speaks", kind: "many", options: LANGS },
      { key: "whatsapp", label: "WhatsApp, if it is another number", short: "WhatsApp number", kind: "phone", hint: "0300 1234567", spare: true },
    ],
  },
];

export const AGENCY: Page[] = [
  { id: "firm", title: "Your agency", sub: "This is what buyers see on your listings.", asks: [{ key: "job", label: "Your role there", short: "Role", kind: "one", options: ["Owner", "Partner", "Manager", "Agent"], need: "Choose your role." }, ...reach("Office phone")] },
  {
    id: "work", title: "Your work", sub: "It helps the right buyers find you.",
    asks: [
      { key: "since", label: "Working since (year)", short: "Working since", kind: "year", hint: "2015", need: "Enter the year you started.", page: true },
      { key: "services", label: "What you do", kind: "many", options: SERVICES, need: "Choose at least one.", page: true },
      { key: "kinds", label: "What you deal in", short: "Deals in", kind: "many", options: ["Houses", "Flats", "Plots", "Files", "Shops and offices", "Farm houses", "Land"], need: "Choose at least one." },
      { key: "areas", label: "Areas you cover", short: "Areas", kind: "areas" },
      { key: "cities", label: "Other cities you work in", short: "Other cities", kind: "towns", spare: true },
      { key: "prices", label: "Your usual prices (PKR)", short: "Usual prices", kind: "many", options: ["Under 1 Crore", "1 to 3 Crore", "3 to 10 Crore", "Above 10 Crore", "Rentals"] },
      { key: "team", label: "People in your team", short: "Team", kind: "one", options: ["Just me", "2 to 5", "6 to 15", "More than 15"] },
      { key: "deals", label: "Deals in the last 12 months", short: "Deals in 12 months", kind: "one", options: COUNTS },
      { key: "stock", label: "Properties you have now", short: "Properties now", kind: "one", options: COUNTS },
      { key: "langs", label: "Languages your team speaks", short: "Languages", kind: "many", options: LANGS, page: true },
      { key: "hours", label: "Open hours", kind: "text", hint: "Monday to Saturday, 10 AM to 8 PM", page: true },
    ],
  },
  {
    id: "papers", title: "Registration and papers", sub: "Only our team sees these. They get you the green tick sooner.",
    asks: [
      { key: "business", label: "Kind of business", kind: "one", options: ["Sole owner", "Partnership", "Private limited company"], need: "Choose one." },
      { key: "registered", label: "Registered with", kind: "many", options: ["FBR (DNFBP)", "SECP", "A society or DHA, as a dealer", "Chamber of commerce", "Not yet"] },
      { key: "dealer", label: "Which societies?", short: "Registered dealer in", kind: "text", hint: "DHA Islamabad, Bahria Town", when: has("registered", "A society or DHA, as a dealer") },
      { key: "regNo", label: "Registration number", kind: "text", hint: "On your licence or certificate" },
      { key: "ntn", label: "Business tax number (NTN)", short: "NTN", kind: "tax", hint: "1234567-8" },
    ],
  },
];

export const COMPANY: Page[] = [
  { id: "firm", title: "Your company", sub: "This is what buyers see on your projects.", asks: [{ key: "job", label: "Your role there", short: "Role", kind: "one", options: ["Owner or CEO", "Director", "Sales head", "Marketing"], need: "Choose your role." }, ...reach("Sales office phone")] },
  {
    id: "work", title: "What you build", sub: "Buyers trust a builder whose work they can see.",
    asks: [
      { key: "since", label: "Building since (year)", short: "Building since", kind: "year", hint: "2008", need: "Enter the year you started." },
      { key: "kinds", label: "What you build", short: "Builds", kind: "many", options: ["Housing societies", "Apartments", "Villas", "Shops and offices", "Mixed use", "Farm houses"], need: "Choose at least one." },
      { key: "cities", label: "Cities you build in", short: "Cities", kind: "towns" },
      { key: "done", label: "Projects finished", kind: "count", hint: "0" },
      { key: "running", label: "Projects being built now", short: "Being built now", kind: "count", hint: "1" },
      { key: "units", label: "Homes and plots handed over", short: "Handed over", kind: "count", hint: "0" },
      { key: "past", label: "Names of finished projects", short: "Finished projects", kind: "long", hint: "One or two lines", when: (v) => Number(v.done) > 0 },
      { key: "pays", label: "How buyers can pay", short: "Buyers can pay by", kind: "many", options: ["Full payment", "Instalments", "Bank finance"] },
      { key: "sells", label: "Who sells for you?", short: "Sold by", kind: "one", options: ["Our own team", "Agents", "Both"] },
      { key: "team", label: "People in your company", short: "Team", kind: "one", options: ["Up to 10", "11 to 50", "51 to 200", "More than 200"] },
    ],
  },
  {
    id: "papers", title: "Registration and approvals", sub: "Only our team sees these. Your projects go live after we check them.",
    asks: [
      { key: "business", label: "Kind of company", kind: "one", options: ["Private limited", "Public limited", "Partnership", "Sole owner"], need: "Choose one." },
      { key: "registered", label: "Registered with", kind: "many", options: ["SECP", "FBR", "ABAD", "Chamber of commerce", "Not yet"] },
      { key: "regNo", label: "Company registration number", short: "Registration number", kind: "text", hint: "On your SECP certificate" },
      { key: "ntn", label: "Company tax number (NTN)", short: "NTN", kind: "tax", hint: "1234567-8" },
      { key: "approvals", label: "Approvals you hold from", short: "Approvals from", kind: "many", options: ["CDA", "RDA", "LDA", "FDA", "MDA", "SBCA", "KDA", "PDA", "DHA", "Another authority", "None yet"] },
      { key: "nocs", label: "Approval (NOC) numbers", short: "NOC numbers", kind: "text", when: (v) => !!v.approvals?.length && !v.approvals.includes("None yet") },
      { key: "land", label: "Who owns the land?", short: "Land", kind: "one", options: ["We do", "Joint venture", "We are still buying it"] },
    ],
  },
];

const empty = (x: Values[string]) => !x || !x.length;
export const asksIn = (pages: Page[], v: Values) => pages.flatMap((p) => p.asks).filter((a) => !a.when || a.when(v));
/** Only the answers, out of everything kept on an account. */
export const answersOf = (pages: Page[], from: object = {}): Values => Object.fromEntries(pages.flatMap((p) => p.asks).map((a) => [a.key, (from as Values)[a.key]]));
/** Each answer with its short name. */
export const told = (pages: Page[], v: Values): [string, string][] =>
  asksIn(pages, v).flatMap((a): [string, string][] => {
    const x = v[a.key];
    return empty(x) ? [] : [[a.short ?? a.label, a.kind === "town" ? (townName(x as string) ?? (x as string)) : Array.isArray(x) ? x.join(", ") : x!]];
  });
export const missing = (pages: Page[], v: Values) => asksIn(pages, v).filter((a) => !a.spare && empty(v[a.key]));
export const NAMES: Record<string, string> = Object.fromEntries([...COMPANY, ...AGENCY].flatMap((p) => p.asks).map((a) => [a.key, a.short ?? a.label]));

const CNIC = "That looks like a CNIC number. Please leave it out; we see your CNIC at the office visit.";
/** What is wrong with an answer, or "" when it is fine. */
export function problem(a: Ask, x: Values[string]): string {
  if (empty(x)) return a.need ?? "";
  if (typeof x !== "string") return "";
  const digits = x.replace(/\D/g, "");
  if ((a.kind === "tax" || a.key === "regNo") && digits.length === 13) return CNIC;
  if (a.kind === "tax" && !/^\d{7}-?\d?$/.test(x.trim())) return "An NTN has 7 digits, then one more after a dash, like 1234567-8.";
  if (a.kind === "phone" && (digits.length < 7 || digits.length > 15)) return "Check this number, like 051 1234567 or 0300 1234567.";
  if (a.kind === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(x.trim())) return "Check the email address, like name@example.com.";
  if (a.kind === "web" && !/^(https?:\/\/)?[^\s/]+\.[a-z]{2,}(\/\S*)?$/i.test(x.trim())) return "Check the address, like www.example.com.";
  if (a.kind === "year" && !(Number(x) >= 1900 && Number(x) <= new Date().getFullYear())) return "Enter a year, like 2015.";
  return "";
}
/** Every problem by its key. Nothing in it means it can be sent. In settings, `was` lets a question that was never answered stay empty, so an older account can still change its address. */
export const problems = (asks: Ask[], v: Values, was?: Values): Record<string, string> =>
  Object.fromEntries(
    asks
      .filter((a) => (!a.when || a.when(v)) && !(was && empty(v[a.key]) && empty(was[a.key])))
      .map((a) => [a.key, problem(a, v[a.key])])
      .filter(([, t]) => t),
  );
/** Spaces taken off, and answers to questions that no longer apply left out. */
export const tidy = (pages: Page[], v: Values): Told => {
  const open = new Set<string>(asksIn(pages, v).map((a) => a.key));
  return Object.fromEntries(Object.entries(answersOf(pages, v)).map(([k, x]) => [k, !open.has(k) || empty(x) ? undefined : typeof x === "string" ? x.trim() || undefined : x])) as Told;
};

/* ---- Example answers, so every dashboard can be judged before there is real data ---- */
export const SAMPLE_PERSON = { kinds: ["House"], budget: "2 to 5 Crore", pay: "Cash", owner: "Me", when: "In 3 months", job: "Own business", trade: "Clothing shop", living: "A family", contact: "WhatsApp", time: "Evening", langs: ["Urdu", "Punjabi"] } satisfies Told;
export const SAMPLE_AGENCY = { job: "Owner", whatsapp: "0300 0000410", email: "office@enclave.example", website: "www.enclave.example", kinds: ["Houses", "Plots", "Files"], cities: ["Islamabad"], prices: ["1 to 3 Crore", "3 to 10 Crore"], team: "6 to 15", deals: "31 to 100", stock: "31 to 100", business: "Partnership", registered: ["FBR (DNFBP)", "A society or DHA, as a dealer"], dealer: "Bahria Town, DHA Islamabad", regNo: "Sample 0001", ntn: "0000000-1" } satisfies Told;
export const SAMPLE_BUILDER = { job: "Owner or CEO", phone: "042 0000000", whatsapp: "0300 0000420", email: "sales@ravi.example", website: "www.ravi.example", since: "2009", kinds: ["Apartments", "Shops and offices"], cities: ["Lahore"], done: "4", running: "2", units: "380", past: "Sample Heights, Sample Arcade", pays: ["Full payment", "Instalments"], sells: "Both", team: "51 to 200", business: "Private limited", registered: ["SECP", "FBR", "ABAD"], regNo: "Sample 0002", ntn: "0000000-2", approvals: ["LDA"], nocs: "Sample LDA 0003", land: "We do" } satisfies Told;
