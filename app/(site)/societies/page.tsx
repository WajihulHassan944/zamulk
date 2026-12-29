import type { Metadata } from "next";
import { SocietiesPage } from "@/components/site/SocietiesPage";

export const metadata: Metadata = {
  title: "Housing societies in Pakistan: phases, makers and prices",
  description: "Pick a city to see its housing societies, open Bahria Town or DHA to see every phase, and find out who made each society.",
  alternates: { canonical: "/societies" },
};

export default function Page() {
  return <SocietiesPage city="islamabad" index />;
}
