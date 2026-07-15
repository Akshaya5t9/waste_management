import { useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../../lib/AuthContext";
import { getDealsForUser, getAllDeals } from "../../lib/deals";
import { getListing } from "../../lib/store";
import { getUserById } from "../../lib/auth";
import { PICKUP_STAGES } from "../../lib/logistics";
import { WASTE_CATEGORIES } from "../../lib/aiEngine";

const FILTERS = [
  { id: "all", label: "All" },
  { id: "active", label: "Active" },
  { id: "completed", label: "Completed" },
  { id: "cancelled", label: "Declined" },
];

export default function DealsHistory() {
  const { user } = useAuth();
  const [filter, setFilter] = useState("all");
  const isAdmin = user.role === "admin";
  const deals = isAdmin ? getAllDeals() : getDealsForUser(user.id);

  const filtered = deals.filter((d) => {
    if (filter === "all") return true;
    if (filter === "active") return !["completed", "cancelled"].includes(d.status);
    return d.status === filter;
  });

  return (
    <div>
      <div className="flex flex-wrap gap-2">
        {FILTERS.map((f) => (
          <button
            key={f.id}
            onClick={() => setFilter(f.id)}
            className={`label rounded-md border px-3 py-1.5 text-[10px] transition-colors ${
              filter === f.id ? "border-accent text-accent" : "border-rule text-bone2 hover:text-bone"
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="mt-6 rounded-lg border border-dashed border-rule p-10 text-center text-sm text-bone2">
          No deals in this view yet.
        </div>
      ) : (
        <div className="mt-6 space-y-3">
          {filtered.map((d) => (
            <DealRow key={d.id} deal={d} userId={user.id} isAdmin={isAdmin} />
          ))}
        </div>
      )}
    </div>
  );
}

function DealRow({ deal, userId, isAdmin }) {
  const listing = getListing(deal.listingId);
  const iAmSeller = deal.sellerId === userId;
  const seller = getUserById(deal.sellerId);
  const buyer = getUserById(deal.buyerId);
  const other = getUserById(iAmSeller ? deal.buyerId : deal.sellerId);
  const lastOffer = deal.offers[deal.offers.length - 1];

  return (
    <Link
      to={`/listing/${deal.listingId}`}
      className="block rounded-lg border border-rule bg-panel p-4 transition-colors hover:border-accent/60"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="disp text-sm font-semibold text-bone">{listing?.company || "Listing removed"}</div>
          <div className="text-xs text-bone2">
            {isAdmin
              ? `${seller?.companyName || "Unknown seller"} \u2192 ${buyer?.companyName || "Unknown buyer"}`
              : `${iAmSeller ? "Selling to" : "Buying from"} ${other?.companyName || "Unknown"}`}
          </div>
        </div>
        <StatusPill status={deal.status} />
      </div>

      <div className="label mt-3 grid grid-cols-2 gap-3 text-[10px] text-bone2 sm:grid-cols-4">
        <div>
          <div className="text-bone/40">{isAdmin ? "Category" : "Role"}</div>
          <div className="mt-0.5 text-bone">
            {isAdmin ? WASTE_CATEGORIES[listing?.categoryKey]?.label || "—" : iAmSeller ? "Seller" : "Buyer"}
          </div>
        </div>
        <div>
          <div className="text-bone/40">Quantity</div>
          <div className="mt-0.5 text-bone">{deal.quantityKg} kg</div>
        </div>
        <div>
          <div className="text-bone/40">{deal.agreedPricePerKg ? "Agreed Price" : "Last Offer"}</div>
          <div className="mt-0.5 text-bone">₹{deal.agreedPricePerKg || lastOffer?.amountPerKg || "—"}/kg</div>
        </div>
        <div>
          <div className="text-bone/40">Updated</div>
          <div className="mt-0.5 text-bone">{new Date(deal.updatedAt).toLocaleDateString()}</div>
        </div>
      </div>

      {deal.pickup && (
        <div className="mt-3 flex items-center gap-1 border-t border-rule pt-3">
          {PICKUP_STAGES.map((s, i) => (
            <div
              key={s}
              className={`h-1.5 flex-1 rounded-full ${i <= PICKUP_STAGES.indexOf(deal.pickup.stage) ? "bg-teal" : "bg-rule"}`}
            />
          ))}
          <span className="label ml-2 shrink-0 text-[9px] text-teal">{deal.pickup.stage}</span>
        </div>
      )}
    </Link>
  );
}

function StatusPill({ status }) {
  const map = {
    negotiating: ["Negotiating", "border-gold text-gold"],
    agreed: ["Agreed", "border-teal text-teal"],
    pickup_scheduled: ["Pickup scheduled", "border-teal text-teal"],
    completed: ["Completed", "border-teal text-teal"],
    cancelled: ["Declined", "border-red text-red"],
  };
  const [text, cls] = map[status] || [status, "border-rule text-bone2"];
  return <span className={`label rounded-full border px-2.5 py-1 text-[9px] ${cls}`}>{text}</span>;
}
