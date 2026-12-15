/** The site's page map: used by the HTML site map, footer and "Explore" menu. */
export const NAV_GROUPS: { title: string; links: [string, string][] }[] = [
  { title: "Property", links: [["Buy", "/properties/buy"], ["Rent", "/properties/rent"], ["Projects", "/projects"], ["Plan your investment", "/projects/plan-your-investment"], ["Wanted requests", "/wanted"], ["Add a property", "/add-property"], ["Auction room", "/auction-room"], ["Overseas Pakistanis", "/overseas"]] },
  { title: "Places", links: [["All cities", "/all-cities"], ["Islamabad", "/islamabad"], ["Rawalpindi", "/rawalpindi"], ["Lahore", "/lahore"], ["Karachi", "/karachi"], ["Societies", "/societies"], ["Search on maps", "/search-on-maps"]] },
  { title: "Tools", links: [["Price assessment", "/property-assessment"], ["Area calculator", "/calculate-area"], ["Measure on a map", "/calculate-area-on-maps"], ["Vision360 tours", "/vision360"], ["Talk to agents", "/communication"], ["Broker Desk CRM", "/broker-desk"]] },
  { title: "Learn", links: [["Guides", "/guides"], ["News", "/news"], ["Market reports", "/real-estate-reports"], ["Videos", "/real-estate-videos"], ["Forum", "/forum"], ["Glossary", "/glossary"], ["FAQ", "/faq"]] },
  { title: "Directory", links: [["Agents", "/agents"], ["Business directory", "/business-directory"], ["Products", "/products"], ["Services", "/services"], ["Partner network", "/networks"], ["Hotels", "/hotels"], ["Hostels", "/hostels"], ["Marriage halls", "/marriage-halls"]] },
  { title: "Company", links: [["About us", "/about-us"], ["Contact us", "/contact-us"], ["Careers", "/careers"], ["Advertise with us", "/advertise-with-us"], ["Privacy policy", "/privacy-policy"], ["Terms & conditions", "/terms-conditions"], ["Site map", "/site-map"]] },
];
