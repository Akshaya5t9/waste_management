// Single source of truth for waste type metadata used across all pages

export const WASTE_TYPES = [
  {
    label: "Metal Scrap",
    icon: "🔩",
    color: "bg-slate-100 text-slate-700",
    gradient: "from-slate-500 to-slate-700",
    description: "Ferrous and non-ferrous metal offcuts, shavings, and scrap from manufacturing processes.",
    extraFields: [
      { key: "metal_grade",  label: "Metal Grade / Alloy", placeholder: "e.g. SS304, Aluminium 6061, Mild Steel" },
      { key: "metal_condition", label: "Scrap Condition", type: "select",
        options: ["Clean / Sorted", "Mixed / Unsorted", "Contaminated", "Shredded"] },
    ],
  },
  {
    label: "Plastic Waste",
    icon: "🧴",
    color: "bg-blue-100 text-blue-700",
    gradient: "from-blue-500 to-blue-700",
    description: "Post-industrial plastic off-cuts, rejects, and film from production lines.",
    extraFields: [
      { key: "plastic_type", label: "Plastic Type", type: "select",
        options: ["HDPE", "LDPE", "PET", "PP", "PVC", "PS", "ABS", "Mixed / Unknown"] },
      { key: "plastic_color",  label: "Colour",    placeholder: "e.g. Clear, Black, Mixed" },
      { key: "pre_washed",     label: "Pre-washed?", type: "select", options: ["Yes", "No"] },
    ],
  },
  {
    label: "Paper & Cardboard",
    icon: "📄",
    color: "bg-yellow-100 text-yellow-700",
    gradient: "from-yellow-500 to-yellow-600",
    description: "Surplus paper, cardboard offcuts, and packaging waste from industrial operations.",
    extraFields: [
      { key: "paper_grade", label: "Grade", type: "select",
        options: ["Corrugated Cardboard", "White Office Paper", "Newsprint", "Mixed Paper", "Kraft Paper"] },
      { key: "baled", label: "Baled?", type: "select", options: ["Yes", "No"] },
    ],
  },
  {
    label: "Chemical Waste",
    icon: "⚗️",
    color: "bg-purple-100 text-purple-700",
    gradient: "from-purple-500 to-purple-700",
    description: "Surplus chemicals, spent solvents, and by-products from industrial processes.",
    extraFields: [
      { key: "hazard_level", label: "Hazard Level", type: "select",
        options: ["Non-Hazardous", "Low Hazard", "Medium Hazard", "High Hazard"] },
      { key: "chemical_name",  label: "Chemical Name / CAS No.", placeholder: "e.g. Acetone, 67-64-1" },
      { key: "storage_req",    label: "Storage Requirements",    placeholder: "e.g. Cool & dry, away from heat" },
    ],
  },
  {
    label: "Electronic Waste",
    icon: "💻",
    color: "bg-indigo-100 text-indigo-700",
    gradient: "from-indigo-500 to-indigo-700",
    description: "End-of-life electronics, PCBs, cables, and components from facilities.",
    extraFields: [
      { key: "device_type", label: "Device / Component Type", type: "select",
        options: ["PCBs / Circuit Boards", "Batteries", "Cables & Wiring", "Monitors / Screens",
                  "Computers / Laptops", "Mobile Phones", "Mixed E-Waste"] },
      { key: "data_destroyed", label: "Data Destruction Confirmed?", type: "select", options: ["Yes", "No", "N/A"] },
    ],
  },
  {
    label: "Organic Waste",
    icon: "🌿",
    color: "bg-green-100 text-green-700",
    gradient: "from-green-500 to-green-700",
    description: "Agricultural, food processing, and biodegradable organic by-products.",
    extraFields: [
      { key: "intended_use", label: "Intended Use", type: "select",
        options: ["Composting", "Biogas / Anaerobic Digestion", "Animal Feed", "Fertiliser", "Other"] },
      { key: "moisture",    label: "Moisture Content (%)", placeholder: "e.g. 30" },
    ],
  },
  {
    label: "Glass",
    icon: "🫙",
    color: "bg-cyan-100 text-cyan-700",
    gradient: "from-cyan-500 to-cyan-700",
    description: "Broken, surplus, or off-spec glass from manufacturing or construction.",
    extraFields: [
      { key: "glass_type",  label: "Glass Type", type: "select",
        options: ["Clear / Flint", "Green", "Amber / Brown", "Borosilicate", "Tempered", "Mixed"] },
      { key: "cullet_size", label: "Cullet Size", type: "select",
        options: ["Whole / Large Pieces", "Crushed Cullet", "Powder / Fine"] },
    ],
  },
  {
    label: "Textile Waste",
    icon: "🧵",
    color: "bg-pink-100 text-pink-700",
    gradient: "from-pink-500 to-pink-700",
    description: "Fabric offcuts, yarn waste, and surplus textile materials from garment manufacturing.",
    extraFields: [
      { key: "fabric_type", label: "Fabric / Fibre Type", type: "select",
        options: ["Cotton", "Polyester", "Nylon", "Wool", "Silk", "Mixed / Blended"] },
      { key: "colour_sorted", label: "Colour Sorted?", type: "select", options: ["Yes", "No"] },
    ],
  },
  {
    label: "Wood Waste",
    icon: "🪵",
    color: "bg-orange-100 text-orange-700",
    gradient: "from-orange-500 to-orange-600",
    description: "Timber offcuts, sawdust, pallets, and wood by-products from woodworking industries.",
    extraFields: [
      { key: "wood_type",   label: "Wood Type", type: "select",
        options: ["Hardwood", "Softwood", "Plywood / MDF", "Pallets", "Sawdust / Shavings", "Mixed"] },
      { key: "treated",     label: "Chemically Treated?", type: "select", options: ["Yes", "No", "Unknown"] },
    ],
  },
  {
    label: "Other",
    icon: "♻️",
    color: "bg-gray-100 text-gray-600",
    gradient: "from-gray-500 to-gray-700",
    description: "Any industrial waste material not covered by the categories above.",
    extraFields: [],
  },
];

export const WASTE_TYPE_LABELS = WASTE_TYPES.map((w) => w.label);

export function getWasteType(label) {
  return WASTE_TYPES.find((w) => w.label === label) ?? WASTE_TYPES[WASTE_TYPES.length - 1];
}
