import type { Metadata } from "next";
import { BizList } from "@/components/site/Directory";
import { BIZ_META } from "@/lib/market";

export const metadata: Metadata = {
  title: BIZ_META["marriage-halls"].title + " in Pakistan",
  description: BIZ_META["marriage-halls"].sub,
  alternates: { canonical: "/marriage-halls" },
};

export default function Page() {
  return <BizList kind="marriage-halls" />;
}
