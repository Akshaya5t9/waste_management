// aiEngine.js — deterministic, rule-based stand-in for the AI services described
// in the brief (image recognition, matching, pricing, carbon math, LLM assistant,
// simulator). Every "AI" call here is transparent logic, not a hosted model —
// see README for how to swap in a real model/API later.

export const WASTE_CATEGORIES = {
  food: {
    label: "Food Waste",
    keywords: ["bread", "food", "vegetable", "fruit", "stale", "peel", "grain", "rice", "dairy"],
    hazard: "Low",
    buyers: [
      { type: "Livestock / Pig Farms", fit: 0.95, reason: "Direct feed value, minimal processing" },
      { type: "Composting Units", fit: 0.85, reason: "High organic content, fast breakdown" },
      { type: "Biogas Plants", fit: 0.8, reason: "Good methane yield from food solids" },
    ],
    uses: ["Animal feed", "Compost", "Biogas feedstock"],
    baseRatePerKg: 4,
  },
  fabric: {
    label: "Textile / Fabric Scraps",
    keywords: ["cotton", "fabric", "textile", "cloth", "denim", "yarn", "thread"],
    hazard: "Low",
    buyers: [
      { type: "Small Garment Manufacturers", fit: 0.9, reason: "Usable offcuts for smaller patterns" },
      { type: "Independent Designers", fit: 0.82, reason: "Values for patchwork / upcycled lines" },
      { type: "Insulation Producers", fit: 0.7, reason: "Shredded fiber for thermal batting" },
    ],
    uses: ["Upcycled garments", "Quilting", "Industrial insulation batting"],
    baseRatePerKg: 18,
  },
  wood: {
    label: "Wood / Sawdust",
    keywords: ["sawdust", "wood", "timber", "plywood", "shaving", "offcut"],
    hazard: "Low",
    buyers: [
      { type: "Mushroom Growers", fit: 0.92, reason: "Sawdust substrate for oyster/shiitake" },
      { type: "Biomass Fuel Producers", fit: 0.88, reason: "Pelletizing feedstock" },
      { type: "Particle Board Manufacturers", fit: 0.75, reason: "Reconstituted panel input" },
    ],
    uses: ["Mushroom substrate", "Biomass pellets", "Particleboard"],
    baseRatePerKg: 3,
  },
  construction: {
    label: "Construction Debris (Brick / Tile)",
    keywords: ["brick", "tile", "rubble", "concrete", "cement", "debris"],
    hazard: "Medium",
    buyers: [
      { type: "Road Contractors", fit: 0.88, reason: "Crushed aggregate for sub-base fill" },
      { type: "Garden Landscapers", fit: 0.8, reason: "Decorative paving / drainage material" },
      { type: "Artists & DIY Studios", fit: 0.55, reason: "Mosaic and sculptural reuse" },
    ],
    uses: ["Road sub-base aggregate", "Landscaping", "Mosaic art"],
    baseRatePerKg: 1.5,
  },
  paperCardboard: {
    label: "Paper / Cardboard",
    keywords: ["cardboard", "paper", "carton", "packaging box"],
    hazard: "Low",
    buyers: [
      { type: "Recycling Mills", fit: 0.93, reason: "Standard pulping feedstock" },
      { type: "Packaging Re-manufacturers", fit: 0.85, reason: "Reformed box stock" },
      { type: "Craft / Art Studios", fit: 0.5, reason: "Papercraft and set-building material" },
    ],
    uses: ["Recycled pulp", "New packaging", "Craft material"],
    baseRatePerKg: 6,
  },
  plastic: {
    label: "Plastic",
    keywords: ["plastic", "pet", "hdpe", "polythene", "poly bag"],
    hazard: "Medium",
    buyers: [
      { type: "Recycling Plants", fit: 0.9, reason: "Granulation and resale as regrind" },
      { type: "Building Material Startups", fit: 0.72, reason: "Recycled-plastic bricks / tiles" },
      { type: "Industrial Designers", fit: 0.6, reason: "Small-batch molded goods" },
    ],
    uses: ["Regrind pellets", "Recycled-plastic bricks", "Molded products"],
    baseRatePerKg: 9,
  },
  metal: {
    label: "Metal Scrap",
    keywords: ["metal", "steel", "aluminium", "aluminum", "iron", "copper"],
    hazard: "Low",
    buyers: [
      { type: "Scrap Metal Dealers", fit: 0.95, reason: "Standard smelting feedstock" },
      { type: "Fabrication Workshops", fit: 0.78, reason: "Direct reuse in small parts" },
      { type: "Sculptors / Metal Artists", fit: 0.5, reason: "Raw material for art pieces" },
    ],
    uses: ["Smelting feedstock", "Fabrication stock", "Sculpture material"],
    baseRatePerKg: 22,
  },
  organicShell: {
    label: "Organic Shells / Husks",
    keywords: ["coconut", "husk", "shell", "coir", "nut shell"],
    hazard: "Low",
    buyers: [
      { type: "Activated Carbon Producers", fit: 0.9, reason: "High-carbon shell feedstock" },
      { type: "Biochar Producers", fit: 0.85, reason: "Pyrolysis-ready biomass" },
      { type: "Handicraft Workshops", fit: 0.6, reason: "Decorative / craft material" },
    ],
    uses: ["Activated carbon", "Biochar", "Biomass fuel", "Handicrafts"],
    baseRatePerKg: 7,
  },
  glass: {
    label: "Glass",
    keywords: ["glass", "bottle", "jar"],
    hazard: "Medium",
    buyers: [
      { type: "Glass Recyclers", fit: 0.94, reason: "Cullet for remelting" },
      { type: "Landscaping / Décor Studios", fit: 0.6, reason: "Crushed glass for decorative fill" },
    ],
    uses: ["Remelted cullet", "Decorative aggregate"],
    baseRatePerKg: 5,
  },
};

const CATEGORY_ORDER = Object.keys(WASTE_CATEGORIES);

function scoreCategory(text, cat) {
  const t = text.toLowerCase();
  let score = 0;
  for (const kw of cat.keywords) if (t.includes(kw)) score += 1;
  return score;
}

export function classifyWaste(description) {
  let best = null;
  let bestScore = 0;
  for (const key of CATEGORY_ORDER) {
    const s = scoreCategory(description, WASTE_CATEGORIES[key]);
    if (s > bestScore) {
      bestScore = s;
      best = key;
    }
  }
  if (!best) best = "paperCardboard";
  return { key: best, ...WASTE_CATEGORIES[best], confidence: Math.min(0.99, 0.55 + bestScore * 0.15) };
}

export function predictQuality(condition, quantityKg) {
  const c = (condition || "").toLowerCase();
  let score = 50;
  if (c.includes("clean") || c.includes("new") || c.includes("unused")) score += 30;
  if (c.includes("mixed") || c.includes("dirty") || c.includes("damaged")) score -= 25;
  if (c.includes("dry")) score += 10;
  if (c.includes("wet") || c.includes("mold")) score -= 15;
  if (quantityKg > 0 && quantityKg < 5) score -= 5;
  score = Math.max(5, Math.min(98, score));
  let label = "Average";
  if (score >= 80) label = "Excellent";
  else if (score >= 60) label = "Good";
  else if (score < 35) label = "Poor";
  return { score, label };
}

export function predictPrice(categoryKey, quantityKg, qualityScore) {
  const cat = WASTE_CATEGORIES[categoryKey] || WASTE_CATEGORIES.paperCardboard;
  const qualityMultiplier = 0.5 + (qualityScore / 100) * 0.9;
  const bulkDiscount = quantityKg > 500 ? 0.9 : quantityKg > 100 ? 0.95 : 1;
  const perKg = +(cat.baseRatePerKg * qualityMultiplier * bulkDiscount).toFixed(2);
  const total = +(perKg * quantityKg).toFixed(2);
  return { perKg, total, currency: "INR" };
}

function seededRandom(seed) {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

// Market Price Index — simulated recent-trade benchmark per category, so a
// seller can see "market average" alongside the AI point estimate.
export function marketPriceIndex(categoryKey) {
  const cat = WASTE_CATEGORIES[categoryKey] || WASTE_CATEGORIES.paperCardboard;
  const seed = categoryKey.split("").reduce((a, c) => a + c.charCodeAt(0), 0) + 17;
  const rand = seededRandom(seed);
  const points = [];
  let v = cat.baseRatePerKg;
  for (let i = 29; i >= 0; i--) {
    v = Math.max(cat.baseRatePerKg * 0.6, v + (rand() - 0.48) * cat.baseRatePerKg * 0.06);
    points.push({ day: 29 - i, price: +v.toFixed(2) });
  }
  const latest = points[points.length - 1].price;
  const prior = points[0].price;
  const trendPct = +(((latest - prior) / prior) * 100).toFixed(1);
  const avg = +(points.reduce((s, p) => s + p.price, 0) / points.length).toFixed(2);
  return { points, latest, avg, trendPct, unit: "INR/kg" };
}

const IMPACT_FACTORS = {
  food: { co2PerKg: 2.5, waterPerKg: 3, treesPerTon: 0 },
  fabric: { co2PerKg: 15, waterPerKg: 27, treesPerTon: 0 },
  wood: { co2PerKg: 1.8, waterPerKg: 1, treesPerTon: 0.9 },
  construction: { co2PerKg: 0.1, waterPerKg: 0, treesPerTon: 0 },
  paperCardboard: { co2PerKg: 0.84, waterPerKg: 26, treesPerTon: 17 },
  plastic: { co2PerKg: 1.8, waterPerKg: 5, treesPerTon: 0 },
  metal: { co2PerKg: 4, waterPerKg: 8, treesPerTon: 0 },
  organicShell: { co2PerKg: 1.2, waterPerKg: 1, treesPerTon: 0 },
  glass: { co2PerKg: 0.3, waterPerKg: 0.5, treesPerTon: 0 },
};

export function calcImpact(categoryKey, quantityKg) {
  const f = IMPACT_FACTORS[categoryKey] || IMPACT_FACTORS.paperCardboard;
  return {
    co2Kg: +(quantityKg * f.co2PerKg).toFixed(1),
    waterL: +(quantityKg * f.waterPerKg).toFixed(0),
    treesSaved: +((quantityKg / 1000) * f.treesPerTon).toFixed(1),
  };
}

export function matchBuyers(categoryKey, { distanceKm = 10, urgency = "normal", quantityKg = 100 } = {}) {
  const cat = WASTE_CATEGORIES[categoryKey] || WASTE_CATEGORIES.paperCardboard;
  return cat.buyers
    .map((b) => {
      const distancePenalty = Math.min(0.3, distanceKm / 200);
      const urgencyBoost = urgency === "urgent" ? 0.05 : 0;
      const quantityBoost = quantityKg > 200 ? 0.03 : 0;
      const rawScore = b.fit - distancePenalty + urgencyBoost + quantityBoost;
      return { ...b, matchScore: Math.max(0.05, Math.min(0.99, rawScore)) };
    })
    .sort((a, b) => b.matchScore - a.matchScore);
}

export function fraudFlags(listing) {
  const flags = [];
  const { pricePerKg, categoryKey, description, quantityKg, imagesCount = 1 } = listing;
  const cat = WASTE_CATEGORIES[categoryKey] || WASTE_CATEGORIES.paperCardboard;
  if (pricePerKg && pricePerKg > cat.baseRatePerKg * 3) flags.push("Price is unusually high for this waste category");
  if (pricePerKg && pricePerKg < cat.baseRatePerKg * 0.1 && pricePerKg > 0) flags.push("Price is unusually low — verify listing is genuine");
  if (!description || description.trim().length < 8) flags.push("Description too sparse to verify contents");
  if (quantityKg <= 0) flags.push("Quantity is zero or missing");
  if (imagesCount === 0) flags.push("No photos attached — cannot verify condition");
  return flags;
}

const ASSISTANT_KB = [
  { match: ["coconut", "husk", "shell"], reply: "Coconut shells and husks convert well into a few paths: activated carbon (highest value, needs a kiln/retort), biochar (simpler pyrolysis setup, good soil-amendment demand), biomass briquettes (lowest processing cost), or handicraft blanks for local artisans. Activated carbon has the best margin but needs the most capital; biochar is the best balance for a first batch." },
  { match: ["sawdust", "wood"], reply: "Sawdust has strong local demand from oyster and shiitake mushroom growers as a substrate, and from briquette/pellet makers as biomass fuel. If it's fine and dry, prioritize mushroom substrate buyers — they pay more per kg than fuel processors and pickup logistics are simpler." },
  { match: ["fabric", "cotton", "textile", "cloth"], reply: "Clean fabric offcuts are attractive to small garment manufacturers and independent/upcycling designers, who tend to pay the best rates for larger, uncut pieces. Smaller or mixed scraps are better routed to insulation batting producers, who buy by volume rather than piece size." },
  { match: ["food", "bread", "vegetable", "stale"], reply: "Food waste is time-sensitive, so speed of pickup matters more than price. Livestock farms typically pay the most for fresh scraps, composting units are the most flexible on timing, and biogas plants are best for high-volume, ongoing supply rather than one-off lots." },
  { match: ["brick", "tile", "concrete", "rubble", "debris"], reply: "Crushed construction debris is mainly used as road sub-base aggregate by contractors, and as drainage or decorative fill by landscapers. Larger, intact broken tiles are also picked up by mosaic artists and DIY studios in smaller quantities but at a higher price per piece." },
  { match: ["plastic", "pet", "hdpe"], reply: "Sorted, single-type plastic (like clean PET or HDPE) is worth significantly more to recycling plants than mixed plastic. If it's mixed, consider building-material startups that turn shredded regrind into bricks or tiles — they're more tolerant of mixed input than mills." },
  { match: ["metal", "steel", "aluminium", "aluminum", "copper", "iron"], reply: "Metal scrap almost always finds a buyer — scrap dealers pay by weight and type, with copper and aluminium commanding the highest per-kg rates. If pieces are usable as-is, fabrication workshops sometimes pay a premium over scrap-metal rates for ready-to-use stock." },
  { match: ["paper", "cardboard", "carton"], reply: "Clean, dry cardboard goes straight to recycling mills at standard rates. If boxes are still structurally sound, packaging remanufacturers will sometimes pay more to reuse them directly rather than pulp them — worth listing separately from damaged/wet stock." },
  { match: ["glass", "bottle", "jar"], reply: "Sorted-by-color glass is worth more to recyclers than mixed glass, since color sorting is the costly part of their process. If bottles/jars are intact, décor and landscaping studios sometimes buy small batches for crushed decorative aggregate." },
  { match: ["pickup", "logistics", "delivery"], reply: "You can let the buyer arrange their own pickup at no cost to you, or ask the platform to collect it — we charge a base fee plus a small per-km and per-kg rate, and you'll see the exact number before you confirm any deal." },
  { match: ["negotiate", "price", "offer"], reply: "Once a buyer makes an offer on your listing, you can accept it, counter with your own number, or decline — every round is logged so you always have the full offer history before agreeing to a final price." },
];

export function askAssistant(question) {
  const q = (question || "").toLowerCase();
  const hit = ASSISTANT_KB.find((entry) => entry.match.some((m) => q.includes(m)));
  if (hit) return hit.reply;
  return "I couldn't pin down a specific material in that question. Try naming the waste type directly (e.g. \"sawdust\", \"cotton fabric\", \"coconut shells\", \"broken tiles\"), or ask about pickup or negotiation, and I'll walk you through it.";
}

const TRANSFORM_PATHS = {
  organicShell: [
    { path: "Sell raw to handicraft buyers", revenuePerKg: 5, costPerKg: 0.5, co2PerKg: 0.3, waterPerKg: 0.2, demand: "Medium" },
    { path: "Process into biochar", revenuePerKg: 11, costPerKg: 3.5, co2PerKg: 1.8, waterPerKg: 1, demand: "High" },
    { path: "Process into activated carbon", revenuePerKg: 22, costPerKg: 9, co2PerKg: 1.2, waterPerKg: 4, demand: "High" },
    { path: "Sell as biomass fuel", revenuePerKg: 4, costPerKg: 0.8, co2PerKg: 1.5, waterPerKg: 0.1, demand: "Medium" },
  ],
  wood: [
    { path: "Sell raw sawdust", revenuePerKg: 3, costPerKg: 0.2, co2PerKg: 0.4, waterPerKg: 0.1, demand: "Medium" },
    { path: "Sell as mushroom substrate", revenuePerKg: 6, costPerKg: 1, co2PerKg: 0.3, waterPerKg: 0.5, demand: "High" },
    { path: "Pelletize as biomass fuel", revenuePerKg: 8, costPerKg: 3, co2PerKg: 1.8, waterPerKg: 0.5, demand: "High" },
  ],
  fabric: [
    { path: "Sell raw offcuts", revenuePerKg: 18, costPerKg: 1, co2PerKg: 2, waterPerKg: 5, demand: "Medium" },
    { path: "Shred for insulation batting", revenuePerKg: 12, costPerKg: 4, co2PerKg: 3, waterPerKg: 2, demand: "Low" },
    { path: "Upcycle into finished goods", revenuePerKg: 40, costPerKg: 15, co2PerKg: 4, waterPerKg: 8, demand: "Medium" },
  ],
  plastic: [
    { path: "Sell raw to recyclers", revenuePerKg: 9, costPerKg: 1, co2PerKg: 1, waterPerKg: 1, demand: "High" },
    { path: "Shred into regrind", revenuePerKg: 14, costPerKg: 5, co2PerKg: 2, waterPerKg: 3, demand: "High" },
    { path: "Mold into building tiles", revenuePerKg: 26, costPerKg: 12, co2PerKg: 3, waterPerKg: 4, demand: "Medium" },
  ],
};

export function simulateTransform(categoryKey, quantityKg) {
  const paths = TRANSFORM_PATHS[categoryKey] || TRANSFORM_PATHS.wood;
  return paths
    .map((p) => ({
      ...p,
      revenue: +(p.revenuePerKg * quantityKg).toFixed(0),
      cost: +(p.costPerKg * quantityKg).toFixed(0),
      profit: +((p.revenuePerKg - p.costPerKg) * quantityKg).toFixed(0),
      co2: +(p.co2PerKg * quantityKg).toFixed(1),
      water: +(p.waterPerKg * quantityKg).toFixed(0),
    }))
    .sort((a, b) => b.profit - a.profit);
}

export function categoryOptions() {
  return CATEGORY_ORDER.map((k) => ({ key: k, label: WASTE_CATEGORIES[k].label }));
}
