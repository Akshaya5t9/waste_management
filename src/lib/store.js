// store.js — listings data layer (swap for a real backend later).
const KEY = "wx_listings_v2";

const SEED = [
  {
    id: "seed-1",
    ownerId: "u-seller-demo",
    company: "Deccan Bakehouse",
    categoryKey: "food",
    description: "Stale bread and pastry offcuts from daily bakery production",
    quantityKg: 180,
    location: "Hyderabad",
    pickupDate: "Tomorrow",
    condition: "Fresh, dry, sorted",
    photos: [],
    createdAt: Date.now() - 1000 * 60 * 60 * 6,
    status: "active",
  },
  {
    id: "seed-2",
    ownerId: "u-seller-demo",
    company: "Nizam Textiles",
    categoryKey: "fabric",
    description: "Cotton fabric offcuts from shirt production line",
    quantityKg: 250,
    location: "Hyderabad",
    pickupDate: "This week",
    condition: "Clean",
    photos: [],
    createdAt: Date.now() - 1000 * 60 * 60 * 30,
    status: "active",
  },
  {
    id: "seed-3",
    ownerId: "u-seller-demo",
    company: "Golconda Furniture Works",
    categoryKey: "wood",
    description: "Sawdust and small wood shavings from furniture cutting",
    quantityKg: 400,
    location: "Vikarabad",
    pickupDate: "Flexible",
    condition: "Dry, mixed hardwood",
    photos: [],
    createdAt: Date.now() - 1000 * 60 * 60 * 50,
    status: "active",
  },
  {
    id: "seed-4",
    ownerId: "u-seller-demo",
    company: "Coastal Coir Co.",
    categoryKey: "organicShell",
    description: "500 kg of coconut husks and shells from processing unit",
    quantityKg: 500,
    location: "Vizag",
    pickupDate: "Next week",
    condition: "Dry",
    photos: [],
    createdAt: Date.now() - 1000 * 60 * 60 * 80,
    status: "active",
  },
  {
    id: "seed-5",
    ownerId: "u-seller-demo",
    company: "Metro Build Co.",
    categoryKey: "construction",
    description: "Broken tiles and brick rubble from demolition site",
    quantityKg: 900,
    location: "Hyderabad",
    pickupDate: "This week",
    condition: "Mixed, some dust",
    photos: [],
    createdAt: Date.now() - 1000 * 60 * 60 * 100,
    status: "active",
  },
];

function read() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) {
      localStorage.setItem(KEY, JSON.stringify(SEED));
      return SEED;
    }
    return JSON.parse(raw);
  } catch {
    return SEED;
  }
}

function write(listings) {
  localStorage.setItem(KEY, JSON.stringify(listings));
}

export function getListings() {
  return read()
    .filter((l) => l.status !== "removed")
    .sort((a, b) => b.createdAt - a.createdAt);
}

export function getAllListingsAdmin() {
  return read().sort((a, b) => b.createdAt - a.createdAt);
}

export function removeListing(id) {
  return updateListing(id, { status: "removed" });
}

export function restoreListing(id) {
  return updateListing(id, { status: "active" });
}

export function getListingsByOwner(ownerId) {
  return read()
    .filter((l) => l.ownerId === ownerId)
    .sort((a, b) => b.createdAt - a.createdAt);
}

export function addListing(listing) {
  const listings = read();
  const withId = { ...listing, id: `l-${Date.now()}`, createdAt: Date.now(), status: "active" };
  listings.push(withId);
  write(listings);
  return withId;
}

export function updateListing(id, patch) {
  const listings = read().map((l) => (l.id === id ? { ...l, ...patch } : l));
  write(listings);
  return listings.find((l) => l.id === id);
}

export function updateListingStatus(id, status) {
  return updateListing(id, { status });
}

export function getListing(id) {
  return read().find((l) => l.id === id);
}

export function dashboardMetrics() {
  const listings = read();
  const exchanged = listings.filter((l) => l.status === "exchanged");
  const totalKgDiverted = listings.reduce((s, l) => s + Number(l.quantityKg || 0), 0);
  return {
    totalListings: listings.length,
    exchangedCount: exchanged.length,
    totalKgDiverted,
  };
}
