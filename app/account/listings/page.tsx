import type { Metadata } from "next";
import { MyProperties } from "@/components/account/MyProperties";

export const metadata: Metadata = { title: "My properties" };

// What shows depends on who is signed in, which only the browser knows.
export const instant = false;

export default function Page() {
  return <MyProperties />;
}
