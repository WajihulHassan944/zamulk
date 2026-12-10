import type { Metadata } from "next";
import { BizList } from "@/components/site/Directory";
import { BIZ_META } from "@/lib/market";

export const metadata: Metadata = {
  title: BIZ_META["hostels"].title + " in Pakistan",
  description: BIZ_META["hostels"].sub,
  alternates: { canonical: "/hostels" },
};

export default function Page() {
  return <BizList kind="hostels" />;
}
