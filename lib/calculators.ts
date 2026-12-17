import { IconBank, IconCost, IconHouseBuild, IconRent } from "@/components/home/ToolIcons";
import type { TONE } from "@/components/home/tones";

export type CalcId = "cost" | "build" | "yield" | "finance";

export type CalculatorInfo = {
  id: CalcId;
  href: string;
  /** Tile and menu name */
  title: string;
  /** One line under the tile name */
  sub: string;
  icon: (p: { dark: string; light: string }) => React.ReactElement;
  tone: keyof typeof TONE;
  photo: string;
  /** Page headline: plain part, then the blue part */
  heading: [string, string];
  intro: string;
  metaTitle: string;
  metaDescription: string;
  /** What the sums are based on. Keep in step with components/home/Calculators.tsx. */
  basis: [label: string, detail: string][];
  note: string;
};

/** The four buying calculators. Each has its own page; the homepage tools grid, menu and sitemap link to them. */
export const CALCULATORS: CalculatorInfo[] = [
  {
    id: "cost",
    href: "/true-cost-of-buying",
    title: "True cost of buying",
    sub: "Taxes and fees on top of the price",
    icon: IconCost,
    tone: "lilac",
    photo: "/img/locality-lahore.jpg",
    heading: ["True cost", "of buying"],
    intro: "See the full amount you need for a property in Pakistan, with taxes, registration and commission added to the price.",
    metaTitle: "True cost of buying calculator: property taxes and fees in Pakistan",
    metaDescription: "Work out the full cost of buying property in Pakistan. Adds 236K advance tax for filers and non-filers, stamp duty, registration and agent commission to the price.",
    basis: [
      ["Advance tax, filers", "1.25% of the price. Overseas Pakistanis pay the same rate."],
      ["Advance tax, non-filers", "10.5% up to PKR 5 Crore, 14.5% up to PKR 10 Crore and 18.5% above that."],
      ["Stamp duty and registration", "1% stamp duty, plus 1% for registration and the TMA fee."],
      ["Agent commission", "1% of the price, only if you buy through an agent."],
    ],
    note: "An estimate using Budget 2026-27 tax rates. Confirm the final figures with your lawyer.",
  },
  {
    id: "build",
    href: "/construction-cost",
    title: "Construction cost",
    sub: "What it takes to build a house",
    icon: IconHouseBuild,
    tone: "sand",
    photo: "/img/locality-bahria.jpg",
    heading: ["Construction", "cost"],
    intro: "Pick a plot size, storeys and finish to see what a house costs to build and how long it takes.",
    metaTitle: "House construction cost calculator: 5 Marla to 1 Kanal",
    metaDescription: "Estimate the cost of building a 5, 7 or 10 Marla or 1 Kanal house in Pakistan, for grey structure, standard or premium finish, with covered area and build time.",
    basis: [
      ["Covered area", "Based on a 225 sq ft Marla. A double storey covers about 1.6 times the plot, a single storey about 0.85 times."],
      ["Grey structure", "PKR 3,600 per sq ft, usually 5 to 7 months."],
      ["Standard finish", "PKR 6,800 per sq ft, usually 8 to 11 months."],
      ["Premium finish", "PKR 9,200 per sq ft, usually 10 to 14 months."],
    ],
    note: "An estimate using current Lahore building rates. Get a written quote from your contractor before you start.",
  },
  {
    id: "yield",
    href: "/rental-yield",
    title: "Rental yield",
    sub: "What a property earns in rent",
    icon: IconRent,
    tone: "sky",
    photo: "/img/locality-karachi.jpg",
    heading: ["Rental", "yield"],
    intro: "Compare the rent a property earns with its price, before and after costs, and see how long it takes to pay back.",
    metaTitle: "Rental yield calculator for property in Pakistan",
    metaDescription: "Calculate the gross and net rental yield of a house, flat or shop in Pakistan from its price and monthly rent, and how many years the rent takes to pay back the price.",
    basis: [
      ["Yearly yield", "Twelve months of rent, divided by the property price."],
      ["After costs", "Allows for one empty month a year and upkeep of 0.5% of the price."],
      ["Payback", "The price divided by a year of rent after those costs. It leaves out any rise in rent or price."],
    ],
    note: "An estimate before income tax on rent. Check recent rents in the same street before you decide.",
  },
  {
    id: "finance",
    href: "/home-finance",
    title: "Home finance",
    sub: "Your monthly bank instalment",
    icon: IconBank,
    tone: "teal",
    photo: "/img/locality-islamabad.jpg",
    heading: ["Home", "finance"],
    intro: "Set the price, down payment, term and bank rate to see your monthly instalment and the income a bank will look for.",
    metaTitle: "Home finance calculator: monthly bank instalment in Pakistan",
    metaDescription: "Work out the monthly instalment on a home loan in Pakistan from the property price, down payment, loan term and bank rate, and the income banks usually ask for.",
    basis: [
      ["Monthly instalment", "Equal payments over the whole term, covering the loan and the interest."],
      ["Bank rate", "KIBOR plus the bank’s margin, kept the same for the full term. Most banks review it every year."],
      ["Income needed", "Banks usually want the instalment to stay under 40% of your monthly income."],
    ],
    note: "An estimate, not a loan offer. Confirm the rate, fees and insurance with your bank.",
  },
];

export const getCalculator = (id: CalcId) => CALCULATORS.find((c) => c.id === id)!;
