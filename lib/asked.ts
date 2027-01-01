import { listings } from "./listings";
import { askId, useTalks } from "./messages";
import { useShortlist } from "./shortlist";

/** Everything the person asked about, each once: homes, and the agents, agencies and projects they wrote to. The menu, the overview and the list all count this. */
export function useAskedIds() {
  const { leads } = useShortlist();
  const talks = useTalks();
  const ids = [...leads.map((l) => l.id), ...Object.keys(talks).filter((k) => k.startsWith("ask-")).map((k) => k.slice(4))];
  return [...new Set(ids)].filter((id) => listings.some((l) => l.id === id) || talks[askId(id)]?.t);
}
