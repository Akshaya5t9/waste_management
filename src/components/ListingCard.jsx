import { Link } from "react-router-dom";
import { WASTE_CATEGORIES, predictQuality } from "../lib/aiEngine";
import CategoryIcon from "./CategoryIcon";
import { timeAgo } from "../lib/time";

export default function ListingCard({ listing }) {
  const cat = WASTE_CATEGORIES[listing.categoryKey] || WASTE_CATEGORIES.paperCardboard;
  const quality = predictQuality(listing.condition, Number(listing.quantityKg));
  const cover = listing.photos && listing.photos[0];

  const qualityColor =
    quality.label === "Excellent"
      ? "text-teal"
      : quality.label === "Good"
      ? "text-accent"
      : quality.label === "Poor"
      ? "text-red"
      : "text-bone2";

  return (
    <Link
      to={`/listing/${listing.id}`}
      className="group relative block overflow-hidden rounded-xl border border-rule bg-panel transition-all hover:-translate-y-0.5 hover:border-accent/60 hover:shadow-lg"
    >
      <div className="relative h-36 w-full overflow-hidden bg-panel2">
        {cover ? (
          <img src={cover} alt={listing.company} className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105" />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center gap-1.5 text-bone2/50">
            <CategoryIcon categoryKey={listing.categoryKey} size={28} />
            <span className="label text-[9px]">No photo yet</span>
          </div>
        )}
        <span className="label absolute left-2 top-2 flex items-center gap-1 rounded bg-ink/85 px-2 py-1 text-[9px] text-teal">
          <CategoryIcon categoryKey={listing.categoryKey} size={11} />
          {cat.label}
        </span>
        {listing.status === "exchanged" && (
          <span className="label absolute right-2 top-2 rounded bg-teal px-2 py-1 text-[9px] text-ink">
            Exchanged
          </span>
        )}
      </div>

      <div className="p-4">
        <div className="flex items-start justify-between gap-2">
          <h3 className="disp text-base font-semibold text-bone">{listing.company}</h3>
          <span className={`label shrink-0 rounded border border-rule px-2 py-0.5 text-[9px] ${qualityColor}`}>
            {quality.label}
          </span>
        </div>
        <p className="mt-2 line-clamp-2 text-sm text-bone2">{listing.description}</p>

        <div className="label mt-3 grid grid-cols-3 gap-2 border-t border-rule pt-3 text-[9px] text-bone2">
          <div>
            <div className="text-bone/40">Qty</div>
            <div className="mt-0.5 text-bone">{listing.quantityKg} kg</div>
          </div>
          <div>
            <div className="text-bone/40">Location</div>
            <div className="mt-0.5 text-bone">{listing.location}</div>
          </div>
          <div>
            <div className="text-bone/40">Pickup</div>
            <div className="mt-0.5 text-bone">{listing.pickupDate}</div>
          </div>
        </div>
        <div className="label mt-2 text-right text-[8px] text-bone2/70">Listed {timeAgo(listing.createdAt)}</div>
      </div>
    </Link>
  );
}
