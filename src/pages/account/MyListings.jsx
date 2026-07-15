import { useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../../lib/AuthContext";
import { getListingsByOwner, getAllListingsAdmin, removeListing, restoreListing } from "../../lib/store";
import { WASTE_CATEGORIES, predictQuality, predictPrice, fraudFlags } from "../../lib/aiEngine";
import { getUserById } from "../../lib/auth";
import ListingCard from "../../components/ListingCard";
import CategoryIcon from "../../components/CategoryIcon";
import { AlertTriangle, Ban, RotateCcw } from "lucide-react";

export default function MyListings() {
  const { user } = useAuth();
  if (user.role === "admin") return <ListingModeration />;

  const listings = getListingsByOwner(user.id);

  return (
    <div>
      <div className="flex items-center justify-between">
        <div className="label text-[10px] text-bone2">{listings.length} listing{listings.length === 1 ? "" : "s"}</div>
        <Link to="/upload" className="btn-primary text-[10px]">
          + New Listing
        </Link>
      </div>

      {listings.length === 0 ? (
        <div className="mt-6 rounded-lg border border-dashed border-rule p-10 text-center">
          <p className="disp text-lg font-semibold text-bone">Nothing listed yet.</p>
          <p className="mt-2 text-sm text-bone2">Log your first waste lot and the AI engine will grade and price it for you.</p>
          <Link to="/upload" className="btn-primary mt-4 inline-block">
            List a Waste Lot
          </Link>
        </div>
      ) : (
        <div className="mt-6 grid gap-5 md:grid-cols-3">
          {listings.map((l) => (
            <ListingCard key={l.id} listing={l} />
          ))}
        </div>
      )}
    </div>
  );
}

function ListingModeration() {
  const [listings, setListings] = useState(getAllListingsAdmin());
  const [filter, setFilter] = useState("flagged");

  function refresh() {
    setListings(getAllListingsAdmin());
  }

  const rows = listings
    .map((l) => {
      const quality = predictQuality(l.condition, Number(l.quantityKg));
      const price = predictPrice(l.categoryKey, Number(l.quantityKg) || 1, quality.score);
      const flags = fraudFlags({
        pricePerKg: price.perKg,
        categoryKey: l.categoryKey,
        description: l.description,
        quantityKg: Number(l.quantityKg),
        imagesCount: (l.photos || []).length,
      });
      return { ...l, flags, quality, price };
    })
    .filter((l) => (filter === "flagged" ? l.flags.length > 0 : filter === "removed" ? l.status === "removed" : true));

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="label text-[10px] text-bone2">{listings.length} listings on the platform</div>
        <div className="flex gap-2">
          {[
            ["flagged", "Flagged"],
            ["removed", "Removed"],
            ["all", "All"],
          ].map(([id, label]) => (
            <button
              key={id}
              onClick={() => setFilter(id)}
              className={`label rounded-md border px-3 py-1.5 text-[10px] transition-colors ${
                filter === id ? "border-accent text-accent" : "border-rule text-bone2 hover:text-bone"
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-6 space-y-3">
        {rows.length === 0 ? (
          <div className="rounded-lg border border-dashed border-rule p-10 text-center text-sm text-bone2">
            Nothing in this view.
          </div>
        ) : (
          rows.map((l) => {
            const owner = getUserById(l.ownerId);
            return (
              <div key={l.id} className="card p-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3">
                    <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-panel2 text-accent">
                      <CategoryIcon categoryKey={l.categoryKey} size={16} />
                    </span>
                    <div>
                      <Link to={`/listing/${l.id}`} className="disp text-sm font-semibold text-bone hover:text-accent">
                        {l.company}
                      </Link>
                      <div className="text-xs text-bone2">
                        {WASTE_CATEGORIES[l.categoryKey]?.label} · {l.quantityKg} kg · owner: {owner?.companyName || "Unknown"}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {l.status === "removed" ? (
                      <button
                        onClick={() => {
                          restoreListing(l.id);
                          refresh();
                        }}
                        className="label flex items-center gap-1 rounded-md border border-teal px-2.5 py-1.5 text-[9px] text-teal"
                      >
                        <RotateCcw size={11} /> Restore
                      </button>
                    ) : (
                      <button
                        onClick={() => {
                          removeListing(l.id);
                          refresh();
                        }}
                        className="label flex items-center gap-1 rounded-md border border-red px-2.5 py-1.5 text-[9px] text-red"
                      >
                        <Ban size={11} /> Remove
                      </button>
                    )}
                  </div>
                </div>

                {l.flags.length > 0 && (
                  <div className="mt-3 space-y-1 rounded-lg border border-red/30 bg-red/5 p-3">
                    {l.flags.map((f) => (
                      <div key={f} className="flex items-center gap-1.5 text-xs text-red">
                        <AlertTriangle size={12} /> {f}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
