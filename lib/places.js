// lib/places.js - our own place list. Plans may only use these places.
//
// Positions: looked up on OpenStreetMap (Nominatim). Maxwell Food Centre is
// approximate (taken from Kadayanallur Street beside it).
//
// Facts (hours, price, website, and mrt when mrtChecked is true) are copied from
// the official pages listed in `sources`, read on `checkedOn`. Anything we could
// not confirm on an official page stays null and the app shows "Not checked yet".
// Prices are in Singapore dollars, as shown on each official page.
// photo stays null until we add a free-licence photo with its credit.

export const CATEGORIES = ["Attractions", "Nature", "Culture", "Food", "Shopping", "Nightlife"];

export const CATEGORY_COLOURS = {
  Attractions: "#F2711C",
  Nature: "#1E8F7A",
  Culture: "#7A5AC8",
  Food: "#D9480F",
  Shopping: "#B4307A",
  Nightlife: "#2D4A8A",
};

// Zones = areas you can cover in one day. The sample planner gives each day one zone.
export const ZONES = [
  { id: "marina", name: "Marina Bay" },
  { id: "civic", name: "Chinatown and the Civic District" },
  { id: "kampong", name: "Kampong Glam and Little India" },
  { id: "orchard", name: "Orchard and the Botanic Gardens" },
  { id: "north", name: "Singapore Zoo" },
  { id: "sentosa", name: "Sentosa" },
];

const CHECKED_ON = "2026-12-13";
const notChecked = { hours: null, price: null, website: null, photo: null, sources: [], checkedOn: null };

export const PLACES = [
  // Marina Bay (listed in visiting order)
  {
    id: "merlion-park", name: "Merlion Park", area: "Marina Bay", zone: "marina", category: "Attractions",
    description: "Waterfront park with the Merlion statue, looking across the bay to Marina Bay Sands.",
    lat: 1.28569, lng: 103.85416,
    ...notChecked,
    mrt: "Raffles Place", mrtChecked: true,
    hours: "Daily, 24 hours",
    price: "Free",
    website: "https://www.visitsingapore.com/neighbourhood/featured-neighbourhood/marina-bay/merlion-park/",
    sources: ["https://www.visitsingapore.com/neighbourhood/featured-neighbourhood/marina-bay/merlion-park/"],
    checkedOn: CHECKED_ON,
  },
  {
    id: "lau-pa-sat", name: "Lau Pa Sat", area: "Downtown Core", zone: "marina", category: "Food",
    description: "Hawker centre inside a Victorian cast-iron market building in the business district.",
    lat: 1.28062, lng: 103.85048,
    ...notChecked,
    mrt: "Telok Ayer or Downtown (Raffles Place is also close)", mrtChecked: true,
    hours: "24 hours (as listed on the Lau Pa Sat site)",
    website: "https://www.laupasat.sg/",
    sources: ["https://www.laupasat.sg/"],
    checkedOn: CHECKED_ON,
  },
  {
    id: "gardens-by-the-bay", name: "Gardens by the Bay", area: "Marina Bay", zone: "marina", category: "Nature",
    description: "Waterfront gardens with the Supertree Grove and two cooled conservatories.",
    lat: 1.28115, lng: 103.86496,
    ...notChecked,
    mrt: "Bayfront (Exit B)", mrtChecked: true,
    hours:
      "Outdoor gardens: daily 5am–2am. Flower Dome and Cloud Forest: daily 9am–9pm. Supertree Grove is closed 5.30pm–11pm from 27 Nov 2026 to 3 Jan 2027.",
    price: "Flower Dome + Cloud Forest: S$46 (non-resident adult)",
    website: "https://www.gardensbythebay.com.sg/",
    sources: [
      "https://www.gardensbythebay.com.sg/en/plan-your-visit/opening-hours.html",
      "https://www.gardensbythebay.com.sg/en/things-to-do/attractions/flower-dome.html",
    ],
    checkedOn: CHECKED_ON,
  },
  {
    id: "singapore-flyer", name: "Singapore Flyer", area: "Marina Centre", zone: "marina", category: "Attractions",
    description: "Giant observation wheel with wide views over the bay and the city.",
    lat: 1.28944, lng: 103.86326,
    ...notChecked,
    mrt: "Promenade", mrtChecked: false,
    hours: "Daily, 10am–10pm (last admission 9.30pm)",
    price: "S$46 adult (one 30-minute rotation)",
    website: "https://www.singaporeflyer.com/",
    sources: [
      "https://www.singaporeflyer.com/en/plan-your-visit",
      "https://etickets.singaporeflyer.com/webstore/shop/viewItems.aspx?cg=B2CEN&c=SFTC",
    ],
    checkedOn: CHECKED_ON,
  },

  // Chinatown and the Civic District
  {
    id: "buddha-tooth-relic-temple", name: "Buddha Tooth Relic Temple", area: "Chinatown", zone: "civic", category: "Culture",
    description: "Tang-style Buddhist temple in Chinatown with a museum inside.",
    lat: 1.28151, lng: 103.84419,
    ...notChecked,
    mrt: "Maxwell or Chinatown (Telok Ayer is also close)", mrtChecked: true,
    website: "https://www.buddhatoothrelictemple.org.sg/",
    sources: ["https://www.buddhatoothrelictemple.org.sg/contact"],
    checkedOn: CHECKED_ON,
  },
  {
    id: "maxwell-food-centre", name: "Maxwell Food Centre", area: "Chinatown", zone: "civic", category: "Food",
    description: "Busy Chinatown hawker centre, a classic stop for local dishes.",
    lat: 1.28, lng: 103.845,
    ...notChecked,
    mrt: "Maxwell", mrtChecked: false,
  },
  {
    id: "national-gallery-singapore", name: "National Gallery Singapore", area: "Civic District", zone: "civic", category: "Culture",
    description: "Art museum in the former Supreme Court and City Hall buildings.",
    lat: 1.29026, lng: 103.85147,
    ...notChecked,
    mrt: "City Hall (Exit B)", mrtChecked: true,
    hours: "Daily, 10am–7pm (last admission 6.30pm)",
    price: "S$20 general admission for visitors; free for Singaporeans and PRs",
    website: "https://www.nationalgallery.sg/",
    sources: ["https://www.nationalgallery.sg/visit"],
    checkedOn: CHECKED_ON,
  },
  {
    id: "clarke-quay", name: "Clarke Quay", area: "Singapore River", zone: "civic", category: "Nightlife",
    description: "Riverside row of old warehouses turned into restaurants and bars, busiest at night.",
    lat: 1.2904, lng: 103.8456,
    ...notChecked,
    mrt: "Clarke Quay", mrtChecked: false,
  },

  // Kampong Glam and Little India
  {
    id: "sultan-mosque", name: "Sultan Mosque", area: "Kampong Glam", zone: "kampong", category: "Culture",
    description: "Kampong Glam's landmark mosque with its large golden dome.",
    lat: 1.30222, lng: 103.859,
    ...notChecked,
    mrt: "Bugis or Jalan Besar (about a 10-minute walk)", mrtChecked: true,
    hours: "Walk-in visits: Sat–Thu 10am–12pm and 2pm–4pm. Closed to walk-in visitors on Friday.",
    price: "Free (dress code applies; robes available)",
    website: "https://sultanmosque.sg/",
    sources: ["https://sultanmosque.sg/visitors-info"],
    checkedOn: CHECKED_ON,
  },
  {
    id: "haji-lane", name: "Haji Lane", area: "Kampong Glam", zone: "kampong", category: "Shopping",
    description: "Narrow lane of small independent shops, cafés and wall murals.",
    lat: 1.30123, lng: 103.85873,
    ...notChecked,
    mrt: "Bugis", mrtChecked: false,
  },
  {
    id: "tekka-centre", name: "Tekka Centre", area: "Little India", zone: "kampong", category: "Food",
    description: "Little India market and hawker centre, known for Indian food.",
    lat: 1.30619, lng: 103.85061,
    ...notChecked,
    mrt: "Little India", mrtChecked: false,
  },

  // Orchard and the Botanic Gardens
  {
    id: "singapore-botanic-gardens", name: "Singapore Botanic Gardens", area: "Tanglin", zone: "orchard", category: "Nature",
    description: "UNESCO World Heritage gardens with lakes, lawns and the National Orchid Garden.",
    lat: 1.31463, lng: 103.81562,
    ...notChecked,
    mrt: "Botanic Gardens (Bukit Timah Gate) or Napier (Tanglin Gate)", mrtChecked: true,
    hours: "Gardens: daily 5am–12 midnight. National Orchid Garden: 8.30am–7pm (last entry 6pm).",
    price: "Gardens free. National Orchid Garden: S$15 (standard adult)",
    website: "https://sbg.nparks.gov.sg/",
    sources: ["https://sbg.nparks.gov.sg/visit/general-info/"],
    checkedOn: CHECKED_ON,
  },
  {
    id: "orchard-road", name: "Orchard Road", area: "Orchard", zone: "orchard", category: "Shopping",
    description: "Singapore's main shopping street, lined with malls such as ION Orchard.",
    lat: 1.30395, lng: 103.83191,
    ...notChecked,
    mrt: "Orchard", mrtChecked: false,
  },

  // Whole-day places
  {
    id: "singapore-zoo", name: "Singapore Zoo", area: "Mandai", zone: "north", category: "Nature",
    description: "Open-concept zoo beside the Upper Seletar Reservoir.",
    lat: 1.40371, lng: 103.79404,
    ...notChecked,
    mrt: "Khatib, then the M2 Khatib bus (about 20 minutes)", mrtChecked: true,
    hours: "Daily, 8.30am–6pm (last entry 5pm)",
    price: "S$49 tourist adult on regular days (Mon–Fri, not public holidays)",
    website: "https://mandai.com/en/singapore-zoo.html",
    sources: [
      "https://mandai.com/en/singapore-zoo.html",
      "https://mandai.com/en/tickets-and-passes/single-attractions.html",
      "https://mandai.com/en/plan-your-visit/getting-to-and-around/getting-to-mandai-wildlife-reserve.html",
    ],
    checkedOn: CHECKED_ON,
  },
  {
    id: "universal-studios-singapore", name: "Universal Studios Singapore", area: "Sentosa", zone: "sentosa", category: "Attractions",
    description: "Movie-themed amusement park at Resorts World Sentosa.",
    lat: 1.2542, lng: 103.82267,
    ...notChecked,
    mrt: "HarbourFront, then the Sentosa Express to Resorts World", mrtChecked: true,
    hours: "Changes by date; check the park calendar before you go",
    price: "One-day adult ticket from S$76 (depends on date)",
    website: "https://www.rwsentosa.com/en/play/universal-studios-singapore",
    sources: [
      "https://www.rwsentosa.com/en/play/universal-studios-singapore/tickets",
      "https://www.rwsentosa.com/en/about/getting-here",
    ],
    checkedOn: CHECKED_ON,
  },
];

const BY_ID = Object.fromEntries(PLACES.map((p) => [p.id, p]));

export function getPlace(id) {
  return BY_ID[id] ?? null;
}
