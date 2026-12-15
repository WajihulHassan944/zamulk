import { notFound, permanentRedirect } from "next/navigation";
import { CITIES, SOCIETIES, getCity, societyPath } from "@/lib/places";

type P = { params: Promise<{ city: string }> };

/** Legacy short links (/society/bahria-town-phase-8) and bare cities (/society/lahore) forward to the canonical URL. */
export function generateStaticParams() {
  return [...SOCIETIES.map((s) => ({ city: s.slug })), ...CITIES.map((c) => ({ city: c.slug }))];
}

export default async function Page({ params }: P) {
  const { city } = await params;
  const s = SOCIETIES.find((x) => x.slug === city);
  if (s) permanentRedirect(societyPath(s));
  if (getCity(city)) permanentRedirect(`/societies/${city}`);
  notFound();
}
