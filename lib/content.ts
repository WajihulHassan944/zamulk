/** Editorial content: blog/news/reports/videos, forum threads, FAQs, glossary and open roles. */

export type ArticleKind = "blog" | "news" | "report" | "video";
export type Article = {
  slug: string;
  kind: ArticleKind;
  title: string;
  excerpt: string;
  img: string;
  date: string;
  read: string;
  author: string;
  tags: string[];
  body: { h?: string; p: string }[];
};

export const KIND_META: Record<ArticleKind, { label: string; path: string; title: string; sub: string }> = {
  blog: { label: "Guides", path: "/guides", title: "Property guides", sub: "Practical, plain-language advice for buying, selling and renting in Pakistan." },
  news: { label: "News", path: "/news", title: "Property news", sub: "Policy, infrastructure and market moves that change what your property is worth." },
  report: { label: "Reports", path: "/real-estate-reports", title: "Market reports", sub: "Quarterly numbers on prices, rents and demand across the cities that matter." },
  video: { label: "Videos", path: "/real-estate-videos", title: "Property videos", sub: "Walkthroughs, society tours and explainers from the Zamulk team." },
};

export const ARTICLES: Article[] = [
  {
    slug: "8-tips-for-selling-your-house-without-paying-commission",
    kind: "blog",
    title: "8 tips for selling your house without paying commission",
    excerpt: "Price it right, present it well and qualify buyers early. Here’s how owners close direct deals with confidence.",
    img: "/img/article-1.jpg",
    date: "4 Dec 2026",
    read: "6 min read",
    author: "Zamulk Editorial",
    tags: ["Selling", "Owners"],
    body: [
      { p: "Selling directly can save you a full commission, but only if you run the process like a professional. These are the habits that separate quick, clean direct sales from listings that sit for months." },
      { h: "1. Price from evidence, not hope", p: "Check recent sold prices for the same size in the same block, not asking prices. Zamulk’s price history on every listing shows what actually moved." },
      { h: "2. Photograph in daylight", p: "Open every curtain, shoot from corners at chest height and lead with the best room. Listings with 12 or more photos get roughly twice the enquiries." },
      { h: "3. Get your documents ready first", p: "Keep the transfer letter, allotment, NOC and utility bills scanned and ready. Buyers trust sellers who answer document questions in minutes." },
      { h: "4. Qualify every caller", p: "Ask about budget, timeline and financing before you book a viewing. It protects your time and your family’s privacy." },
      { h: "5. Re-confirm your listing weekly", p: "Fresh listings rank higher and buyers trust them more. One tap on WhatsApp keeps yours at the top." },
      { h: "6. Show it at its best hour", p: "Book viewings when the light is good and the street is quiet, and keep the house aired and uncluttered." },
      { h: "7. Agree the token in writing", p: "Use a simple token receipt signed by both parties, with the balance date and penalty terms clearly stated." },
      { h: "8. Transfer at the society office", p: "Complete the transfer in person with both parties and verified documents. Never release originals before payment clears." },
    ],
  },
  {
    slug: "demystifying-income-tax-on-rental-income-in-pakistan",
    kind: "blog",
    title: "Income tax on rental income in Pakistan, explained",
    excerpt: "Who pays, what rates apply and which records to keep. A clear guide for landlords at home and abroad.",
    img: "/img/article-2.jpg",
    date: "28 Nov 2026",
    read: "7 min read",
    author: "Zamulk Editorial",
    tags: ["Tax", "Landlords"],
    body: [
      { p: "Rental income is taxed separately from salary or business income in Pakistan, and the rules reward landlords who keep clean records. Here is how it works in practice." },
      { h: "Who has to pay", p: "Anyone earning rent from property in Pakistan, including overseas Pakistanis, is liable. Tenants who are companies or registered businesses usually withhold the tax at source." },
      { h: "Keep these records", p: "Signed tenancy agreements, rent receipts or bank transfers, and proof of any tax withheld. They make filing simple and protect you in disputes." },
      { h: "Filers pay less", p: "Being on the Active Taxpayers List lowers withholding on rent and on future property transfers, so filing usually pays for itself." },
      { h: "Get advice for your case", p: "Rates change with each budget. Speak to a tax practitioner before you file, especially if you own several properties." },
    ],
  },
  {
    slug: "kharian-rawalpindi-motorway-impact-on-local-real-estate",
    kind: "news",
    title: "Kharian–Rawalpindi Motorway: what it means for nearby property",
    excerpt: "Faster links to Islamabad are lifting land values along the route. Where buyers are looking first.",
    img: "/img/insp-aerial.jpg",
    date: "21 Nov 2026",
    read: "5 min read",
    author: "Zamulk Newsroom",
    tags: ["Infrastructure", "Rawalpindi"],
    body: [
      { p: "New motorways reshape property maps. Land within easy reach of an interchange typically re-prices first, followed by housing schemes that can promise a shorter commute." },
      { h: "Where demand is moving", p: "Enquiries on Zamulk for plots between Rawat and Mandra have climbed steadily since construction picked up, led by buyers from Islamabad and overseas families." },
      { h: "What to check before you buy", p: "Confirm approvals with the relevant development authority, walk the actual plot and check the distance to the nearest planned interchange, not the brochure map." },
    ],
  },
  {
    slug: "the-importance-of-real-estate-websites-for-homebuyers",
    kind: "news",
    title: "Why verified listings matter more than ever for homebuyers",
    excerpt: "Fake and stale ads waste weeks. How re-confirmed listings change the search.",
    img: "/img/office-1.jpg",
    date: "15 Nov 2026",
    read: "4 min read",
    author: "Zamulk Newsroom",
    tags: ["Buying", "Trust"],
    body: [
      { p: "Most buyers have called about a property that was already sold. Re-confirming every listing on a schedule, and showing when it was last confirmed, removes that friction." },
      { h: "Freshness is a signal", p: "Listings re-confirmed in the last week convert far better, because buyers trust them and agents behind them answer faster." },
    ],
  },
  {
    slug: "5-key-principles-for-building-earthquake-proof-structures",
    kind: "blog",
    title: "5 principles for building earthquake-resistant homes",
    excerpt: "From soil tests to ductile steel, the decisions that keep a family home standing.",
    img: "/img/insp-before.jpg",
    date: "9 Nov 2026",
    read: "6 min read",
    author: "Zamulk Editorial",
    tags: ["Construction", "Safety"],
    body: [
      { p: "Much of northern Pakistan sits in active seismic zones. Building for earthquakes costs little extra when it is planned from the start." },
      { h: "Start with the soil", p: "A soil investigation tells your engineer how deep and how wide the foundations must be. Skipping it is the most expensive saving you can make." },
      { h: "Keep the shape simple", p: "Regular, symmetrical plans resist shaking far better than L-shapes and large overhangs." },
      { h: "Use ductile steel and proper ties", p: "Correctly lapped bars and closely spaced ties at beam-column joints let the frame bend without breaking." },
      { h: "Tie walls together", p: "Ring beams at plinth, lintel and roof level hold masonry walls together during shaking." },
      { h: "Supervise the work", p: "Good drawings fail without good site supervision. Inspect concrete, steel and curing at every stage." },
    ],
  },
  {
    slug: "q3-2026-rawalpindi-islamabad-market-report",
    kind: "report",
    title: "Q3 2026 market report: Rawalpindi & Islamabad",
    excerpt: "Plot prices up 9%, rents up 12%, and days-on-market falling in gated societies.",
    img: "/img/project-tower.jpg",
    date: "2 Oct 2026",
    read: "9 min read",
    author: "Zamulk Research",
    tags: ["Report", "Prices"],
    body: [
      { p: "Demand in the twin cities stayed resilient through the quarter, led by ready houses in gated societies and family rentals near schools." },
      { h: "Prices", p: "Average asking prices for 10 Marla houses rose 2.6% in the quarter. Plots in established phases outperformed newer launches." },
      { h: "Rents", p: "Family rents climbed faster than sale prices, pushing gross yields in Bahria Town Phase 8 towards 5%." },
      { h: "Outlook", p: "Lower inflation and improving infrastructure support steady, not spectacular, growth into 2027." },
    ],
  },
  {
    slug: "h1-2026-lahore-rental-report",
    kind: "report",
    title: "H1 2026 rental report: Lahore",
    excerpt: "Where rents are rising fastest, and which blocks offer the best yields.",
    img: "/img/locality-lahore.jpg",
    date: "18 Jul 2026",
    read: "8 min read",
    author: "Zamulk Research",
    tags: ["Report", "Rentals"],
    body: [
      { p: "Lahore’s rental market tightened in the first half, with upper portions and 5 Marla houses leading demand." },
      { h: "Hotspots", p: "DHA Phases 6 and 9, Bahria Town Sector C and Johar Town recorded the quickest lets." },
    ],
  },
  {
    slug: "bahria-town-phase-8-society-tour",
    kind: "video",
    title: "Bahria Town Phase 8 in 6 minutes: a society tour",
    excerpt: "Gates, blocks, the Grand Mosque and the commercial hub, filmed on a weekday morning.",
    img: "/img/locality-bahria.jpg",
    date: "1 Dec 2026",
    read: "6:12",
    author: "Zamulk Vision360",
    tags: ["Video", "Society tour"],
    body: [{ p: "A drive-through of Bahria Town Phase 8 covering Overseas A and B, Sector F and the Usman and Ali blocks, with notes on what each block is best for." }],
  },
  {
    slug: "how-to-verify-property-documents-video",
    kind: "video",
    title: "How to verify property documents before paying a token",
    excerpt: "A step-by-step walkthrough of allotment, transfer and NOC checks.",
    img: "/img/office-2.jpg",
    date: "24 Nov 2026",
    read: "8:40",
    author: "Zamulk Vision360",
    tags: ["Video", "Documents"],
    body: [{ p: "We walk through the documents to ask for, how to confirm them with the society office and the red flags that mean you should stop." }],
  },
  {
    slug: "inside-a-360-virtual-tour",
    kind: "video",
    title: "Inside a 360° virtual tour: view a home from abroad",
    excerpt: "How overseas buyers walk a property room by room before they book a flight.",
    img: "/img/gallery-terrace.jpg",
    date: "12 Nov 2026",
    read: "3:55",
    author: "Zamulk Vision360",
    tags: ["Video", "Vision360"],
    body: [{ p: "A short demo of Zamulk’s 360° tours, recorded on site and stitched into a walkthrough you can explore at your own pace." }],
  },
];

/** Original zamulk.com post ids: /blog/{slug}-{id} */
export const articleId = (a: Article) => 61 + ARTICLES.indexOf(a);
export const articlePath = (a: Article) => `/blog/${a.slug}-${articleId(a)}`;
/** Accepts "slug-61" (canonical) or the bare slug. */
export const getArticle = (key: string) => {
  const n = key.match(/-(\d+)$/);
  const byId = n ? ARTICLES.find((a) => articleId(a) === +n[1] && key === `${a.slug}-${n[1]}`) : undefined;
  return byId ?? ARTICLES.find((a) => a.slug === key);
};

export type Thread = { slug: string; title: string; cat: string; author: string; city: string; replies: number; views: number; ago: string; solved?: boolean; body: string; answers: { who: string; role: string; ago: string; text: string; votes: number }[] };

export const FORUM_CATS = ["Buying", "Renting", "Legal & documents", "Construction", "Overseas", "Investment"];

export const THREADS: Thread[] = [
  { slug: "is-bahria-phase-8-overseas-a-good-for-family", title: "Is Overseas A in Bahria Phase 8 good for a family with school kids?", cat: "Buying", author: "Saad R.", city: "Rawalpindi", replies: 14, views: 1840, ago: "2h ago", solved: true, body: "We’re moving from Dubai next summer. Two kids, 8 and 12. Is Overseas A practical for schools and daily needs, or should we look at Sector F?", answers: [{ who: "Ali Raza", role: "Verified agent · Enclave Properties", ago: "1h ago", votes: 22, text: "Overseas A is quiet and well kept, and the Roots and Beaconhouse campuses are a 5-minute drive. Sector F is cheaper but busier on weekends. For school runs, either works; Overseas A wins on calm." }, { who: "Hina K.", role: "Resident", ago: "50m ago", votes: 9, text: "We live in Overseas A. Parks are good, the mosque is close and the commercial area has everything. Traffic is light except Friday evening." }] },
  { slug: "token-money-refund-seller-backed-out", title: "Seller backed out after token. Can I get double the token back?", cat: "Legal & documents", author: "Usman B.", city: "Lahore", replies: 21, views: 3120, ago: "5h ago", body: "Paid PKR 5 lakh token on a 10 Marla house. Seller now wants more money. Our receipt says double refund if seller cancels. What are my options?", answers: [{ who: "Adv. Farah Siddiqui", role: "Property lawyer", ago: "3h ago", votes: 31, text: "If the receipt is signed by both parties and states the double-refund clause, it’s enforceable. Send a legal notice first; most sellers settle at that stage. Keep all WhatsApp messages." }] },
  { slug: "solar-net-metering-worth-it-2026", title: "Is solar with net metering still worth it in 2026?", cat: "Construction", author: "Kamran S.", city: "Islamabad", replies: 33, views: 4510, ago: "1d ago", solved: true, body: "Planning a 10 kW system for a 1 Kanal house. With the new buyback rates, what payback are people actually seeing?", answers: [{ who: "Zain A.", role: "Solar installer", ago: "20h ago", votes: 18, text: "Most of our 10 kW clients see 3 to 4 years payback, mainly from self-consumption during the day. Size to your daytime load, not to export." }] },
  { slug: "renting-out-flat-from-abroad", title: "Renting out my flat while I’m in Canada: how do you manage it?", cat: "Overseas", author: "Mehwish A.", city: "Karachi", replies: 9, views: 980, ago: "2d ago", body: "Looking for practical advice on managing tenants, rent collection and maintenance from overseas.", answers: [{ who: "Sara Khan", role: "Verified agent", ago: "1d ago", votes: 7, text: "Use a property manager with a written mandate, collect rent by bank transfer only and schedule a quarterly inspection with photos." }] },
  { slug: "plot-vs-ready-house-investment", title: "Plot or ready house: which is the better investment right now?", cat: "Investment", author: "Fahad R.", city: "Islamabad", replies: 41, views: 6230, ago: "3d ago", body: "Budget around 2 crore. Hold for 5 years. Plot in a developing phase, or a ready 5 Marla house to rent out?", answers: [{ who: "Zamulk Research", role: "Market data", ago: "3d ago", votes: 26, text: "Over the last five years, plots in established phases slightly outperformed on price, but ready houses added 4–5% yearly rent. Net, they’ve been close; houses carry less risk." }] },
  { slug: "upper-portion-rent-agreement-points", title: "What should an upper-portion rent agreement include?", cat: "Renting", author: "Ayesha N.", city: "Lahore", replies: 12, views: 1450, ago: "4d ago", body: "Renting an upper portion for the first time. What clauses protect both sides?", answers: [{ who: "Hamza Saeed", role: "Verified agent", ago: "4d ago", votes: 11, text: "Rent, increase rate, security deposit and return terms, utility split, notice period, and a photo inventory signed on day one." }] },
];

export const getThread = (slug: string) => THREADS.find((t) => t.slug === slug);

export const FAQS: { cat: string; q: string; a: string }[] = [
  { cat: "Searching", q: "Can I search properties by price?", a: "Yes. Set a budget range together with city, society, type and size, and results update instantly. You can save the search and get alerts on WhatsApp." },
  { cat: "Searching", q: "What does “re-confirmed” mean on a listing?", a: "The agent or owner confirmed the property is still available within the time shown. Listings that aren’t re-confirmed drop down the results and are eventually hidden." },
  { cat: "Searching", q: "Does Zamulk have society maps?", a: "Yes. Society pages include maps with phases and blocks, and you can draw an area on the map to see every available property inside it." },
  { cat: "Agents", q: "Can I find an agent in a specific area?", a: "Yes. Search agencies by city, society, speciality or name. Every agency shows its reply time, verified listings and reviews." },
  { cat: "Agents", q: "What is the business directory?", a: "A directory of real estate agencies, developers and property services across Pakistan with contact details, so you can reach the right business directly." },
  { cat: "Agents", q: "How do I contact an agent?", a: "Tap WhatsApp or Call on any listing or agency page. Contacting agents through Zamulk is always free for buyers and tenants." },
  { cat: "Assessment", q: "What is property price assessment?", a: "A market-based valuation of your property using recent comparable deals. You get an instant estimate online and a detailed assessment within 24 working hours." },
  { cat: "Assessment", q: "Which cities does assessment cover?", a: "Islamabad, Rawalpindi, Lahore and Faisalabad today, with more cities being added." },
  { cat: "Assessment", q: "Can I request an assessment from abroad?", a: "Yes. Anyone, anywhere can request one. Overseas owners can add an on-site inspection with dated photos and video." },
  { cat: "Listing", q: "Is listing a property free?", a: "Owners can list for free. Agencies use Broker Desk plans for more listings, featured slots and team tools." },
  { cat: "Listing", q: "How do I feature my listing?", a: "Choose Feature on your listing or in Broker Desk. Featured listings appear at the top of results and get about three times more views." },
  { cat: "Account", q: "Do I need an account to browse?", a: "No. You only need an account to save properties, post wanted requests or list a property. Sign in with your phone number on WhatsApp." },
];

export const GLOSSARY: { term: string; def: string }[] = [
  { term: "Allotment letter", def: "The document a society issues when a plot or house is first allocated to a member. It proves the original right to the property." },
  { term: "Balloting", def: "A lucky draw a housing society uses to assign specific plot numbers to members who hold files." },
  { term: "Possession", def: "The physical handover of a plot or house to the owner. A plot with possession can be built on." },
  { term: "File", def: "A membership right in a housing scheme before a specific plot is allocated. Files carry more risk than allotted plots." },
  { term: "NOC", def: "No Objection Certificate. Development authorities issue it to approve a housing scheme; societies also issue NOCs for transfers and construction." },
  { term: "Transfer", def: "The legal change of ownership recorded at the society or authority office, with both parties present." },
  { term: "Token money", def: "A small advance paid to reserve a property, usually 5–10% of the price, before the formal agreement." },
  { term: "Bayana", def: "The Urdu term for an advance payment that binds a sale agreement." },
  { term: "Marla", def: "A unit of area. One Marla is 225 sq ft in many societies (e.g. DHA, Bahria) and 272.25 sq ft in revenue records." },
  { term: "Kanal", def: "A unit of area equal to 20 Marla." },
  { term: "Corner plot", def: "A plot at a street corner with two open sides. Usually priced at a 10% premium." },
  { term: "Park-facing", def: "A plot or house that faces a park. Usually priced at a premium." },
  { term: "Fard", def: "A revenue record extract that shows ownership of land, issued by the land record office." },
  { term: "Intiqal", def: "Mutation: the record of transfer of land ownership in revenue records." },
  { term: "Registry", def: "The registered sale deed for property outside housing societies, registered with the sub-registrar." },
  { term: "Upper portion", def: "The upper floor of a house rented separately, with its own entrance and meters." },
  { term: "Gross yield", def: "Annual rent divided by property price, before costs." },
  { term: "Active Taxpayer (filer)", def: "Someone on FBR’s Active Taxpayers List. Filers pay lower withholding tax on property transactions." },
];

export const JOBS: { title: string; team: string; city: string; type: string; blurb: string }[] = [
  { title: "Property Consultant", team: "Sales", city: "Rawalpindi", type: "Full-time", blurb: "Guide buyers and overseas clients from first call to transfer." },
  { title: "Senior Frontend Engineer", team: "Product & Engineering", city: "Islamabad · Hybrid", type: "Full-time", blurb: "Build fast, beautiful experiences for millions of property searches." },
  { title: "Field Inspector", team: "Overseas Services", city: "Rawalpindi / Islamabad", type: "Full-time", blurb: "Inspect properties on behalf of overseas owners with dated photo and video reports." },
  { title: "360° Content Producer", team: "Vision360", city: "Lahore", type: "Full-time", blurb: "Shoot and stitch 360° tours, drone footage and street views." },
  { title: "Agency Success Manager", team: "Broker Desk", city: "Karachi", type: "Full-time", blurb: "Onboard agencies to Broker Desk and help them grow listings and replies." },
  { title: "GIS Analyst", team: "Maps", city: "Islamabad", type: "Contract", blurb: "Digitise society maps and keep plot boundaries accurate." },
];
