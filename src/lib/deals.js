// deals.js — a deal is opened the moment a buyer makes an offer on a listing.
// It carries the full negotiation thread, the agreed price once settled, and
// pickup tracking once a pickup option is chosen. Swap for a real backend
// later; the shape here is deliberately close to what a REST API would return.

import { getListing, updateListingStatus } from "./store";
import { pickupOptions, PICKUP_STAGES } from "./logistics";

const KEY = "wx_deals_v1";

function read() {
  try {
    return JSON.parse(localStorage.getItem(KEY)) || [];
  } catch {
    return [];
  }
}

function write(deals) {
  localStorage.setItem(KEY, JSON.stringify(deals));
}

export function getDealsForUser(userId) {
  return read()
    .filter((d) => d.sellerId === userId || d.buyerId === userId)
    .sort((a, b) => b.updatedAt - a.updatedAt);
}

export function getDeal(id) {
  return read().find((d) => d.id === id) || null;
}

export function getDealsForListing(listingId) {
  return read().filter((d) => d.listingId === listingId);
}

export function getAllDeals() {
  return read().sort((a, b) => b.updatedAt - a.updatedAt);
}

export function getOpenDealForBuyer(listingId, buyerId) {
  return read().find((d) => d.listingId === listingId && d.buyerId === buyerId && !["cancelled", "completed"].includes(d.status));
}

function save(deals, deal) {
  const idx = deals.findIndex((d) => d.id === deal.id);
  if (idx >= 0) deals[idx] = deal;
  else deals.push(deal);
  write(deals);
  return deal;
}

// Start a negotiation: buyer makes an opening offer.
export function openDeal({ listingId, buyerId, sellerId, amountPerKg, message, quantityKg }) {
  const deals = read();
  const existing = deals.find((d) => d.listingId === listingId && d.buyerId === buyerId && !["cancelled", "completed"].includes(d.status));
  if (existing) return existing;

  const deal = {
    id: `d-${Date.now()}`,
    listingId,
    buyerId,
    sellerId,
    quantityKg,
    status: "negotiating",
    offers: [
      {
        id: `o-${Date.now()}`,
        from: "buyer",
        amountPerKg,
        message: message || "",
        createdAt: Date.now(),
        type: "offer",
      },
    ],
    agreedPricePerKg: null,
    pickup: null,
    createdAt: Date.now(),
    updatedAt: Date.now(),
    sellerRated: false,
    buyerRated: false,
  };
  return save(deals, deal);
}

export function addOffer(dealId, { from, amountPerKg, message }) {
  const deals = read();
  const deal = deals.find((d) => d.id === dealId);
  if (!deal) return null;
  deal.offers.push({
    id: `o-${Date.now()}`,
    from,
    amountPerKg,
    message: message || "",
    createdAt: Date.now(),
    type: "counter",
  });
  deal.updatedAt = Date.now();
  return save(deals, deal);
}

export function acceptOffer(dealId, { by }) {
  const deals = read();
  const deal = deals.find((d) => d.id === dealId);
  if (!deal) return null;
  const lastOffer = deal.offers[deal.offers.length - 1];
  deal.offers.push({
    id: `o-${Date.now()}`,
    from: by,
    amountPerKg: lastOffer.amountPerKg,
    message: "Offer accepted",
    createdAt: Date.now(),
    type: "accept",
  });
  deal.status = "agreed";
  deal.agreedPricePerKg = lastOffer.amountPerKg;
  deal.agreedTotal = +(lastOffer.amountPerKg * deal.quantityKg).toFixed(2);
  deal.updatedAt = Date.now();
  return save(deals, deal);
}

export function rejectDeal(dealId, { by }) {
  const deals = read();
  const deal = deals.find((d) => d.id === dealId);
  if (!deal) return null;
  deal.offers.push({
    id: `o-${Date.now()}`,
    from: by,
    amountPerKg: null,
    message: "Declined negotiation",
    createdAt: Date.now(),
    type: "reject",
  });
  deal.status = "cancelled";
  deal.updatedAt = Date.now();
  return save(deals, deal);
}

export function choosePickup(dealId, optionId, scheduledDate) {
  const deals = read();
  const deal = deals.find((d) => d.id === dealId);
  if (!deal) return null;
  const listing = getListing(deal.listingId);
  const opts = pickupOptions({
    sellerLocation: listing.location,
    buyerLocation: "Buyer location",
    quantityKg: deal.quantityKg,
  });
  const chosen = optionId === "platform" ? opts.platform : opts.self;
  deal.pickup = {
    option: optionId,
    fee: chosen.fee,
    distanceKm: opts.distanceKm,
    scheduledDate: scheduledDate || "To be confirmed",
    stage: "Scheduled",
    stageHistory: [
      { stage: "Requested", at: deal.createdAt },
      { stage: "Scheduled", at: Date.now() },
    ],
  };
  deal.status = "pickup_scheduled";
  deal.updatedAt = Date.now();
  save(deals, deal);
  return deal;
}

export function advancePickupStage(dealId) {
  const deals = read();
  const deal = deals.find((d) => d.id === dealId);
  if (!deal || !deal.pickup) return null;
  const currentIdx = PICKUP_STAGES.indexOf(deal.pickup.stage);
  const nextStage = PICKUP_STAGES[Math.min(currentIdx + 1, PICKUP_STAGES.length - 1)];
  deal.pickup.stage = nextStage;
  deal.pickup.stageHistory.push({ stage: nextStage, at: Date.now() });
  if (nextStage === "Delivered") {
    deal.status = "completed";
    updateListingStatus(deal.listingId, "exchanged");
  }
  deal.updatedAt = Date.now();
  save(deals, deal);
  return deal;
}

export function markRated(dealId, who) {
  const deals = read();
  const deal = deals.find((d) => d.id === dealId);
  if (!deal) return null;
  if (who === "seller") deal.sellerRated = true;
  if (who === "buyer") deal.buyerRated = true;
  return save(deals, deal);
}
