/** The 360° tours Zamulk has shot. They play from Zamulk's own tour server. */
export const TOUR_KINDS = ["Societies", "Homes", "Places and shops"] as const;
export type TourKind = (typeof TOUR_KINDS)[number];
export type Tour = { id: string; name: string; place: string; kind: TourKind; /** spots you can stand on */ views: number };

export const TOURS: Tour[] = [
  { id: "park-view-islamabad", name: "Park View City", place: "Islamabad", kind: "Societies", views: 313 },
  { id: "citi-housing-gujranwala", name: "Citi Housing", place: "Gujranwala", kind: "Societies", views: 1019 },
  { id: "nishaan-housing", name: "Nishaan Housing", place: "Design preview", kind: "Societies", views: 112 },
  { id: "fsd-home", name: "Farmhouse in Faisalabad", place: "Faisalabad, design preview", kind: "Homes", views: 51 },
  { id: "vt-home", name: "4 Kanal farmhouse", place: "Design preview", kind: "Homes", views: 69 },
  { id: "360-home", name: "Family house", place: "Full walk-through", kind: "Homes", views: 33 },
  { id: "barriyan-murree", name: "Crown Plaza Bariyan", place: "Bariyan, near Murree", kind: "Places and shops", views: 91 },
  { id: "pakistan-monument-museum-pmm", name: "Pakistan Monument Museum", place: "Islamabad", kind: "Places and shops", views: 160 },
  { id: "360-lokvirsa", name: "Lok Virsa Museum", place: "Islamabad", kind: "Places and shops", views: 365 },
  { id: "pwd-bazar", name: "PWD Bazaar", place: "Islamabad", kind: "Places and shops", views: 333 },
  { id: "whiterose", name: "White Rose Marquee", place: "Event hall", kind: "Places and shops", views: 142 },
  { id: "tile-select", name: "Tile Select showroom", place: "Showroom", kind: "Places and shops", views: 165 },
  { id: "property-time", name: "Property Time office", place: "Office", kind: "Places and shops", views: 14 },
];
export const tourUrl = (id: string) => `https://zamulk.com/tours/${id}/index.html`;
export const tourPoster = (id: string) => `/img/tours/${id}.webp`;
