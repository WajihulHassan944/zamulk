import type { Metadata } from "next";
import { Overview } from "@/components/account/AccountPages";

export const metadata: Metadata = { title: "My account" };

// What shows depends on who is signed in, which only the browser knows.
export const instant = false;

export default function Page() {
  return <Overview />;
}
