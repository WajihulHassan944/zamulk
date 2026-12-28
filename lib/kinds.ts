/** Property types as people search for them: three groups, each with its own kinds. */
export const GROUPS = [
  {
    value: "homes",
    label: "Homes",
    kinds: [
      { value: "house", label: "House", plural: "Houses" },
      { value: "flat", label: "Flat", plural: "Flats" },
      { value: "upper", label: "Upper portion", plural: "Upper portions" },
      { value: "lower", label: "Lower portion", plural: "Lower portions" },
      { value: "farmhouse", label: "Farmhouse", plural: "Farmhouses" },
      { value: "penthouse", label: "Penthouse", plural: "Penthouses" },
      { value: "room", label: "Room", plural: "Rooms" },
    ],
  },
  {
    value: "plots",
    label: "Plots",
    kinds: [
      { value: "plot", label: "Residential plot", plural: "Residential plots" },
      { value: "commercial-plot", label: "Commercial plot", plural: "Commercial plots" },
      { value: "file", label: "Plot file", plural: "Plot files" },
      { value: "land", label: "Agricultural land", plural: "Agricultural land" },
    ],
  },
  {
    value: "commercial",
    label: "Commercial",
    kinds: [
      { value: "shop", label: "Shop", plural: "Shops" },
      { value: "office", label: "Office", plural: "Offices" },
      { value: "building", label: "Building", plural: "Buildings" },
      { value: "warehouse", label: "Warehouse", plural: "Warehouses" },
    ],
  },
] as const;

export type Group = (typeof GROUPS)[number]["value"];
export type Kind = (typeof GROUPS)[number]["kinds"][number]["value"];

export const KINDS: { value: Kind; label: string; plural: string; group: Group }[] = GROUPS.flatMap((g) => g.kinds.map((k) => ({ ...k, group: g.value })));
export const kindOf = (v: string) => KINDS.find((k) => k.value === v);

/** The group a type filter belongs to, whether it names a group or one kind in it. */
export const groupOf = (type: string): Group | undefined => GROUPS.find((g) => g.value === type)?.value ?? kindOf(type)?.group;
export const typeLabel = (type: string, many = true) => GROUPS.find((g) => g.value === type)?.label ?? (many ? kindOf(type)?.plural : kindOf(type)?.label);

/** Plots, shops and the like have no bedrooms to ask about. */
export const hasRooms = (type: string) => !type || groupOf(type) === "homes";
