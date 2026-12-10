import type { Metadata } from "next";
import { WantedPage } from "@/components/wanted/WantedPage";

export const metadata: Metadata = {
  title: "Wanted requests",
  description: "Post what you need and verified agents with matching homes reply on WhatsApp. Browse open buy and rent requests.",
};

export default function Page() {
  return <WantedPage />;
}
