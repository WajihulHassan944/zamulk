import type { Metadata } from "next";
import { MotionRoot } from "@/components/Motion";
import { MapSearch } from "@/components/map/MapSearch";

export const metadata: Metadata = {
  title: "Search property on the map: draw an area",
  description: "Find a society on the map, draw around the streets you like, and see the houses, flats and plots inside. Filter by type, size, price and beds.",
  alternates: { canonical: "/search-on-maps" },
};

export default function Page() {
  return (
    <>
      <MapSearch />
      <MotionRoot />
    </>
  );
}
