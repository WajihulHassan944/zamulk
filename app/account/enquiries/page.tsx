import type { Metadata } from "next";
import { Enquiries } from "@/components/account/AccountPages";

export const metadata: Metadata = { title: "Enquiries" };

// What shows depends on who is signed in, which only the browser knows.
export const instant = false;

export default function Page() {
  return <Enquiries />;
}
