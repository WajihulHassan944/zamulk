import type { Metadata } from "next";
import { DevInstalments } from "@/components/developer/DeveloperPages";

export const metadata: Metadata = { title: "Instalments due" };

export default function Page() {
  return <DevInstalments />;
}
