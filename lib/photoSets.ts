/** Sample photos to go with a cover, so every home, plot and shop can be looked at properly: never fewer than four. */
import { groupOf } from "./kinds";

const px = (...names: string[]) => names.map((n) => `/img/px/${n}.webp`);
const HOME = px("room-1", "room-kitchen", "room-bedroom", "room-2", "room-4", "room-5");
const PLOT = px("plot-1", "plot-2", "plot-3", "plot-4");
const SHOP = [...px("shop-1", "shop-2", "shop-3"), "/img/office-3.jpg"];
const OFFICE = ["/img/office-1.jpg", "/img/office-2.jpg", "/img/office-3.jpg", ...px("shop-3")];

/** `kind` is one of our kinds, a group, or a word people wrote: "House", "10 Marla plot", "Shop (rent)". */
export function photosFor(kind: string, cover: string): string[] {
  const k = kind.toLowerCase();
  const group = groupOf(k) ?? (/plot|file|land/.test(k) ? "plots" : /shop|office|commercial|building|warehouse/.test(k) ? "commercial" : "homes");
  const rest = group === "plots" ? PLOT : group === "commercial" ? (/office|building/.test(k) ? OFFICE : SHOP) : HOME;
  return [cover, ...rest.filter((x) => x !== cover)];
}
