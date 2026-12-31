import type { Metadata } from "next";
import { AdminLocations } from "@/components/admin/Locations";

export const metadata: Metadata = { title: "Locations" };

export default function Page() {
  return <AdminLocations />;
}
