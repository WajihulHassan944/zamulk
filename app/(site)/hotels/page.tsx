import type { Metadata } from "next";
import { BizList } from "@/components/site/Directory";
import { BIZ_META } from "@/lib/market";

export const metadata: Metadata = {
  title: BIZ_META["hotels"].title + " in Pakistan",
  description: BIZ_META["hotels"].sub,
  alternates: { canonical: "/hotels" },
};

export default function Page() {
  return <BizList kind="hotels" />;
}
