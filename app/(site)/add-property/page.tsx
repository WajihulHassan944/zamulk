import type { Metadata } from "next";
import { SignedIn } from "@/components/account/SignedIn";
import { AddPropertyPage } from "@/components/add/AddPropertyPage";

export const metadata: Metadata = {
  title: "List your property",
  description: "List your house, flat or plot on Zamulk for free. Add photos and a price, and buyers contact you on WhatsApp.",
};

export default function Page() {
  return (
    <SignedIn next="/add-property">
      <AddPropertyPage />
    </SignedIn>
  );
}
