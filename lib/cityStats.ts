/** City totals, counted from the listings themselves so they always match what a search finds. */
import { AREAS } from "./areas";
import { listings } from "./listings";
import { getCity, societiesIn } from "./places";

export function cityStats(slug: string) {
  const name = getCity(slug)?.name;
  const here = listings.filter((l) => l.city === name);
  const buy = here.filter((l) => l.purpose === "buy").length;
  return {
    total: here.length,
    buy,
    rent: here.length - buy,
    /** Societies and areas you can search, or those with a page where search has none yet. */
    societies: AREAS.filter((a) => a.city === slug).length || societiesIn(slug).length,
  };
}
