import type { Metadata } from "next";
import { DevSettings } from "@/components/developer/DeveloperPages";

export const metadata: Metadata = { title: "Company settings" };

export default function Page() {
  return <DevSettings />;
}
