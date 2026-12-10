import type { Metadata } from "next";
import { Deals } from "@/components/desk/Deals";

export const metadata: Metadata = { title: "Deals" };

export default function Page() {
  return <Deals />;
}
