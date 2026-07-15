// logistics.js — pickup option modelling. "Self pickup" means the buyer sends
// their own transport; "Platform pickup" means our own fleet collects and
// delivers, for a fee. Distance is simulated from the two location strings
// since there's no real geocoding here — swap `estimateDistanceKm` for a real
// maps/distance API later without touching the fee formula.

const BASE_FEE = 250; // INR flat dispatch fee
const PER_KM_RATE = 18; // INR per km
const PER_KG_RATE = 0.6; // INR per kg handled

function hashString(str) {
  let h = 0;
  for (let i = 0; i < str.length; i++) h = (h * 31 + str.charCodeAt(i)) >>> 0;
  return h;
}

export function estimateDistanceKm(locationA = "", locationB = "") {
  const a = (locationA || "").trim().toLowerCase();
  const b = (locationB || "").trim().toLowerCase();
  if (!a || !b) return 20;
  if (a === b) return 4 + (hashString(a + b) % 8); // same city, short hop
  const h = hashString(a + "::" + b);
  return 15 + (h % 90); // 15km - 105km cross-location estimate
}

export function calcPickupFee({ distanceKm, quantityKg }) {
  const fee = BASE_FEE + distanceKm * PER_KM_RATE + quantityKg * PER_KG_RATE;
  return Math.round(fee);
}

export function pickupOptions({ sellerLocation, buyerLocation, quantityKg }) {
  const distanceKm = estimateDistanceKm(sellerLocation, buyerLocation);
  const platformFee = calcPickupFee({ distanceKm, quantityKg });
  return {
    distanceKm,
    self: {
      id: "self",
      label: "Self Pickup",
      description: "Buyer arranges their own vehicle and driver to collect the lot.",
      fee: 0,
      etaHours: 24,
    },
    platform: {
      id: "platform",
      label: "Platform Pickup",
      description: "Our own logistics fleet collects from the seller and delivers to the buyer.",
      fee: platformFee,
      etaHours: distanceKm > 60 ? 48 : 24,
      breakdown: [
        { label: "Base dispatch fee", value: BASE_FEE },
        { label: `Distance (${distanceKm} km × ₹${PER_KM_RATE})`, value: distanceKm * PER_KM_RATE },
        { label: `Handling (${quantityKg} kg × ₹${PER_KG_RATE})`, value: +(quantityKg * PER_KG_RATE).toFixed(0) },
      ],
    },
  };
}

export const PICKUP_STAGES = ["Requested", "Scheduled", "Picked Up", "In Transit", "Delivered"];
