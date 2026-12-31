import type { Metadata } from "next";
import { MyProperties } from "@/components/account/MyProperties";

export const metadata: Metadata = { title: "Listings" };

export default function Page() {
  return <MyProperties add="/developer/add" />;
}
