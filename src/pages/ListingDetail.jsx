import { useState } from "react";
import { useParams, Link } from "react-router-dom";
import { getListing } from "../lib/store";
import { WASTE_CATEGORIES, predictQuality, predictPrice, calcImpact, marketPriceIndex, matchBuyers } from "../lib/aiEngine";
import { useAuth } from "../lib/AuthContext";
import { getUserById, rateUser } from "../lib/auth";
import {
  getOpenDealForBuyer,
  getDealsForListing,
  getDeal,
  openDeal,
  addOffer,
  acceptOffer,
  rejectDeal,
  choosePickup,
  advancePickupStage,
  markRated,
} from "../lib/deals";
import { pickupOptions, PICKUP_STAGES } from "../lib/logistics";
import { pushNotification } from "../lib/notifications";
import StarRating from "../components/StarRating";
import CategoryIcon from "../components/CategoryIcon";
import { timeAgo } from "../lib/time";

export default function ListingDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const [, forceTick] = useState(0);
  const refresh = () => forceTick((t) => t + 1);

  const listing = getListing(id);

  if (!listing) {
    return (
      <div className="mx-auto max-w-3xl px-5 py-20 text-center">
        <p className="disp text-2xl font-bold text-bone">Listing not found</p>
        <Link to="/marketplace" className="label mt-4 inline-block text-accent">
          ← Back to marketplace
        </Link>
      </div>
    );
  }

  const cat = WASTE_CATEGORIES[listing.categoryKey];
  const quality = predictQuality(listing.condition, Number(listing.quantityKg));
  const price = predictPrice(listing.categoryKey, Number(listing.quantityKg) || 1, quality.score);
  const impact = calcImpact(listing.categoryKey, Number(listing.quantityKg));
  const market = marketPriceIndex(listing.categoryKey);
  const matches = matchBuyers(listing.categoryKey, { distanceKm: 18, quantityKg: Number(listing.quantityKg) });
  const seller = getUserById(listing.ownerId);
  const isOwner = user && user.id === listing.ownerId;

  return (
    <div className="mx-auto max-w-6xl px-5 py-12">
      <Link to="/marketplace" className="label text-[11px] text-bone2 hover:text-accent">
        ← Marketplace
      </Link>

      <div className="mt-4 grid gap-10 md:grid-cols-5">
        <div className="md:col-span-3">
          <PhotoGallery photos={listing.photos} categoryLabel={cat.label} />

          <div className="mt-6 flex items-start justify-between">
            <div>
              <div className="label flex items-center gap-1.5 text-[10px] text-teal">
                <CategoryIcon categoryKey={listing.categoryKey} size={12} />
                {cat.label}
                <span className="text-bone2">· listed {timeAgo(listing.createdAt)}</span>
              </div>
              <h1 className="disp mt-1 text-3xl font-bold text-bone md:text-4xl">{listing.company}</h1>
            </div>
            {seller && (
              <div className="text-right">
                <StarRating value={seller.rating} count={seller.ratingCount} size="text-xs" />
                {seller.verified && <div className="label mt-1 text-[9px] text-teal">Verified</div>}
              </div>
            )}
          </div>

          <p className="mt-4 text-bone2">{listing.description}</p>

          <div className="label mt-6 grid grid-cols-2 gap-4 border-y border-rule py-5 text-[10px] text-bone2 sm:grid-cols-4">
            <Meta label="Quantity" value={`${listing.quantityKg} kg`} />
            <Meta label="Location" value={listing.location} />
            <Meta label="Pickup" value={listing.pickupDate} />
            <Meta label="Condition" value={listing.condition} />
          </div>

          <div className="mt-8 grid gap-4 sm:grid-cols-3">
            <StatCard label="Quality Grade" value={quality.label} accent="text-accent" />
            <StatCard label="Hazard Level" value={cat.hazard} accent={cat.hazard === "Medium" ? "text-red" : "text-bone"} />
            <StatCard label="AI Estimate" value={`₹${price.perKg}/kg`} accent="text-teal" sub={`₹${price.total} total`} />
          </div>

          <div className="mt-6 rounded-lg border border-rule bg-panel p-5">
            <div className="flex items-center justify-between">
              <div className="label text-[10px] text-bone2">Market price benchmark (30d)</div>
              <span className={`label text-[10px] ${market.trendPct >= 0 ? "text-teal" : "text-red"}`}>
                {market.trendPct > 0 ? "+" : ""}
                {market.trendPct}%
              </span>
            </div>
            <MiniSparkline points={market.points} />
            <div className="mt-2 flex justify-between text-xs text-bone2">
              <span>Market avg: ₹{market.avg}/kg</span>
              <span>Latest: ₹{market.latest}/kg</span>
            </div>
          </div>

          <div className="mt-8 rounded-lg border border-rule bg-panel p-5">
            <div className="label text-[10px] text-bone2">Impact if diverted from landfill</div>
            <div className="mt-3 grid grid-cols-3 gap-4">
              <ImpactCell value={`${impact.co2Kg} kg`} label="CO₂ avoided" />
              <ImpactCell value={`${impact.waterL} L`} label="Water saved" />
              <ImpactCell value={impact.treesSaved > 0 ? impact.treesSaved : "—"} label="Trees saved" />
            </div>
          </div>

          <div className="mt-8">
            <div className="label text-[10px] text-bone2">Possible uses</div>
            <div className="mt-2 flex flex-wrap gap-2">
              {cat.uses.map((u) => (
                <span key={u} className="label rounded border border-rule px-2 py-1 text-[10px] text-bone2">
                  {u}
                </span>
              ))}
            </div>
          </div>

          <div className="mt-8">
            <div className="label mb-3 text-[10px] text-bone2">Other buyer types who use this material</div>
            <div className="flex flex-wrap gap-2">
              {matches.map((m) => (
                <span key={m.type} className="label rounded border border-rule px-2 py-1 text-[10px] text-bone2">
                  {m.type} · {Math.round(m.matchScore * 100)}%
                </span>
              ))}
            </div>
          </div>
        </div>

        <div className="md:col-span-2">
          {isOwner ? (
            <OwnerPanel listing={listing} onChange={refresh} />
          ) : (
            <BuyerPanel listing={listing} price={price} onChange={refresh} />
          )}
        </div>
      </div>
    </div>
  );
}

function PhotoGallery({ photos, categoryLabel }) {
  const [active, setActive] = useState(0);
  const list = photos && photos.length ? photos : null;
  return (
    <div>
      <div className="aspect-video w-full overflow-hidden rounded-lg border border-rule bg-panel2">
        {list ? (
          <img src={list[active]} alt="Waste lot" className="h-full w-full object-cover" />
        ) : (
          <div className="flex h-full w-full items-center justify-center">
            <span className="label text-xs text-bone2">No photos — {categoryLabel}</span>
          </div>
        )}
      </div>
      {list && list.length > 1 && (
        <div className="mt-2 flex gap-2">
          {list.map((src, i) => (
            <button
              key={i}
              onClick={() => setActive(i)}
              className={`h-14 w-14 overflow-hidden rounded border ${i === active ? "border-accent" : "border-rule"}`}
            >
              <img src={src} alt="" className="h-full w-full object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function MiniSparkline({ points }) {
  const w = 300;
  const h = 48;
  const vals = points.map((p) => p.price);
  const min = Math.min(...vals);
  const max = Math.max(...vals);
  const range = max - min || 1;
  const path = points
    .map((p, i) => {
      const x = (i / (points.length - 1)) * w;
      const y = h - ((p.price - min) / range) * h;
      return `${i === 0 ? "M" : "L"}${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(" ");
  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="mt-3 h-12 w-full">
      <path d={path} fill="none" stroke="#A8760C" strokeWidth="2" />
    </svg>
  );
}

function Meta({ label, value }) {
  return (
    <div>
      <div className="text-bone/40">{label}</div>
      <div className="mt-0.5 text-bone">{value}</div>
    </div>
  );
}

function StatCard({ label, value, sub, accent }) {
  return (
    <div className="rounded-lg border border-rule bg-panel p-4">
      <div className="label text-[10px] text-bone2">{label}</div>
      <div className={`disp mt-1 text-xl font-bold ${accent}`}>{value}</div>
      {sub && <div className="mt-0.5 text-xs text-bone2">{sub}</div>}
    </div>
  );
}

function ImpactCell({ value, label }) {
  return (
    <div>
      <div className="disp text-lg font-bold text-teal">{value}</div>
      <div className="label text-[9px] text-bone2">{label}</div>
    </div>
  );
}

/* ---------------- Buyer side ---------------- */

function BuyerPanel({ listing, price, onChange }) {
  const { user } = useAuth();

  if (!user) {
    return (
      <div className="rounded-lg border border-rule bg-panel p-6 text-center">
        <p className="text-sm text-bone2">Log in to make an offer on this lot.</p>
        <Link to="/login" state={{ from: `/listing/${listing.id}` }} className="btn-primary mt-4 inline-block">
          Log in to negotiate
        </Link>
      </div>
    );
  }

  const deal = getOpenDealForBuyer(listing.id, user.id);

  if (!deal) {
    return <OpenOfferForm listing={listing} price={price} buyerId={user.id} onChange={onChange} />;
  }

  return <DealThread listing={listing} dealId={deal.id} viewerRole="buyer" onChange={onChange} />;
}

function OpenOfferForm({ listing, price, buyerId, onChange }) {
  const [amount, setAmount] = useState(price.perKg);
  const [message, setMessage] = useState("");

  function submit(e) {
    e.preventDefault();
    openDeal({
      listingId: listing.id,
      buyerId,
      sellerId: listing.ownerId,
      amountPerKg: Number(amount),
      message,
      quantityKg: Number(listing.quantityKg),
    });
    pushNotification(listing.ownerId, {
      title: "New offer received",
      body: `An offer of ₹${amount}/kg came in on your "${listing.company}" listing.`,
      kind: "success",
    });
    onChange();
  }

  return (
    <form onSubmit={submit} className="rounded-lg border border-rule bg-panel p-5">
      <div className="label text-[10px] text-bone2">Make an offer</div>
      <label className="mt-3 block">
        <span className="label text-[10px] text-bone2">Your price (₹/kg)</span>
        <input
          type="number"
          step="0.5"
          min="0"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          className="input mt-1.5"
        />
      </label>
      <p className="mt-1.5 text-xs text-bone2">
        AI estimate: ₹{price.perKg}/kg · Total at this price: ₹{(Number(amount || 0) * listing.quantityKg).toFixed(0)}
      </p>
      <label className="mt-3 block">
        <span className="label text-[10px] text-bone2">Message (optional)</span>
        <textarea
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          rows={2}
          className="input mt-1.5 resize-none"
          placeholder="e.g. Can collect by Thursday"
        />
      </label>
      <button type="submit" className="btn-primary mt-4 w-full">
        Send Offer
      </button>
    </form>
  );
}

/* ---------------- Owner side ---------------- */

function OwnerPanel({ listing, onChange }) {
  const deals = getDealsForListing(listing.id).sort((a, b) => b.updatedAt - a.updatedAt);

  if (deals.length === 0) {
    return (
      <div className="rounded-lg border border-dashed border-rule p-6 text-center text-sm text-bone2">
        No offers yet. Once a buyer makes an offer, negotiation happens here.
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="label text-[10px] text-bone2">Offers received ({deals.length})</div>
      {deals.map((d) => (
        <DealThread key={d.id} listing={listing} dealId={d.id} viewerRole="seller" onChange={onChange} />
      ))}
    </div>
  );
}

/* ---------------- Shared negotiation + pickup thread ---------------- */

function DealThread({ listing, dealId, viewerRole, onChange }) {
  const [counter, setCounter] = useState("");
  const [pickupDate, setPickupDate] = useState("");
  const [rated, setRated] = useState(false);

  const deal = getDeal(dealId);
  if (!deal) return null;

  const otherUser = getUserById(viewerRole === "seller" ? deal.buyerId : deal.sellerId);
  const lastOffer = deal.offers[deal.offers.length - 1];
  const myTurn = deal.status === "negotiating" && lastOffer.from !== viewerRole;

  function handleAccept() {
    acceptOffer(deal.id, { by: viewerRole });
    pushNotification(viewerRole === "seller" ? deal.buyerId : deal.sellerId, {
      title: "Offer accepted",
      body: `Your negotiation on "${listing.company}" was accepted at ₹${lastOffer.amountPerKg}/kg.`,
      kind: "success",
    });
    onChange();
  }

  function handleReject() {
    rejectDeal(deal.id, { by: viewerRole });
    onChange();
  }

  function handleCounter(e) {
    e.preventDefault();
    if (!counter) return;
    addOffer(deal.id, { from: viewerRole, amountPerKg: Number(counter) });
    pushNotification(viewerRole === "seller" ? deal.buyerId : deal.sellerId, {
      title: "Counter offer received",
      body: `New counter of ₹${counter}/kg on "${listing.company}".`,
      kind: "info",
    });
    setCounter("");
    onChange();
  }

  function handlePickup(optionId) {
    choosePickup(deal.id, optionId, pickupDate);
    onChange();
  }

  function handleAdvance() {
    advancePickupStage(deal.id);
    onChange();
  }

  function handleRate(stars) {
    const targetId = viewerRole === "seller" ? deal.buyerId : deal.sellerId;
    rateUser(targetId, stars);
    markRated(deal.id, viewerRole);
    setRated(true);
    onChange();
  }

  const opts = deal.pickup
    ? null
    : pickupOptions({
        sellerLocation: listing.location,
        buyerLocation: otherUser?.location || "Buyer",
        quantityKg: deal.quantityKg,
      });

  const alreadyRated = viewerRole === "seller" ? deal.sellerRated : deal.buyerRated;

  return (
    <div className="rounded-lg border border-rule bg-panel p-4">
      <div className="label flex items-center justify-between text-[10px] text-bone2">
        <span>
          {viewerRole === "seller" ? "Buyer" : "Seller"}: {otherUser?.companyName || "Unknown"}
        </span>
        <StatusBadge status={deal.status} />
      </div>

      <div className="mt-3 max-h-44 space-y-2 overflow-y-auto pr-1 scrollbar-thin">
        {deal.offers.map((o) => (
          <div
            key={o.id}
            className={`max-w-[85%] rounded-lg px-3 py-2 text-xs ${
              o.from === viewerRole ? "ml-auto bg-accent text-ink" : "bg-panel2 text-bone"
            }`}
          >
            <div className="font-semibold">
              {o.type === "accept" ? "Accepted" : o.type === "reject" ? "Declined" : o.amountPerKg ? `₹${o.amountPerKg}/kg` : ""}
            </div>
            {o.message && <div className="mt-0.5 opacity-80">{o.message}</div>}
          </div>
        ))}
      </div>

      {deal.status === "negotiating" && (
        <div className="mt-3 border-t border-rule pt-3">
          {myTurn ? (
            <>
              <form onSubmit={handleCounter} className="flex gap-2">
                <input
                  type="number"
                  step="0.5"
                  value={counter}
                  onChange={(e) => setCounter(e.target.value)}
                  placeholder={`Counter (last: ₹${lastOffer.amountPerKg}/kg)`}
                  className="input flex-1 text-xs"
                />
                <button className="btn-ghost text-[10px]">Counter</button>
              </form>
              <div className="mt-2 flex gap-2">
                <button onClick={handleAccept} className="btn-primary flex-1 text-[10px]">
                  Accept ₹{lastOffer.amountPerKg}/kg
                </button>
                <button onClick={handleReject} className="btn-ghost flex-1 text-[10px] text-red">
                  Decline
                </button>
              </div>
            </>
          ) : (
            <p className="text-xs text-bone2">Waiting on the other side to respond…</p>
          )}
        </div>
      )}

      {deal.status === "agreed" && opts && (
        <div className="mt-3 space-y-2 border-t border-rule pt-3">
          <div className="label text-[10px] text-teal">
            Agreed at ₹{deal.agreedPricePerKg}/kg · ₹{deal.agreedTotal} total
          </div>
          <div className="label text-[10px] text-bone2">Choose pickup</div>
          <PickupOption opt={opts.self} onSelect={() => handlePickup("self")} />
          <PickupOption opt={opts.platform} onSelect={() => handlePickup("platform")} />
          <label className="block pt-1">
            <span className="label text-[9px] text-bone2">Preferred pickup date</span>
            <input
              value={pickupDate}
              onChange={(e) => setPickupDate(e.target.value)}
              placeholder="e.g. Friday"
              className="input mt-1 text-xs"
            />
          </label>
        </div>
      )}

      {deal.pickup && deal.status !== "completed" && (
        <div className="mt-3 border-t border-rule pt-3">
          <div className="label text-[10px] text-bone2">
            Pickup — {deal.pickup.option === "platform" ? `Platform fleet (₹${deal.pickup.fee})` : "Self pickup"}
          </div>
          <PickupTracker stage={deal.pickup.stage} />
          <button onClick={handleAdvance} className="btn-ghost mt-3 w-full text-[10px]">
            Mark next stage reached
          </button>
        </div>
      )}

      {deal.status === "completed" && (
        <div className="mt-3 border-t border-rule pt-3">
          <div className="label text-[10px] text-teal">Delivered — deal complete</div>
          {alreadyRated || rated ? (
            <p className="mt-2 text-xs text-bone2">Thanks — rating submitted.</p>
          ) : (
            <div className="mt-2">
              <p className="text-xs text-bone2">Rate the {viewerRole === "seller" ? "buyer" : "seller"}:</p>
              <StarRating value={0} onRate={handleRate} size="text-lg" />
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function StatusBadge({ status }) {
  const map = {
    negotiating: ["Negotiating", "text-gold"],
    agreed: ["Agreed", "text-teal"],
    pickup_scheduled: ["Pickup scheduled", "text-teal"],
    completed: ["Completed", "text-teal"],
    cancelled: ["Declined", "text-red"],
  };
  const [text, cls] = map[status] || [status, "text-bone2"];
  return <span className={cls}>{text}</span>;
}

function PickupOption({ opt, onSelect }) {
  return (
    <button
      type="button"
      onClick={onSelect}
      className="w-full rounded-lg border border-rule p-3 text-left transition-colors hover:border-accent"
    >
      <div className="flex items-center justify-between">
        <span className="text-xs font-semibold text-bone">{opt.label}</span>
        <span className="disp text-sm font-bold text-accent">{opt.fee === 0 ? "Free" : `₹${opt.fee}`}</span>
      </div>
      <p className="mt-1 text-[11px] text-bone2">{opt.description}</p>
      {opt.breakdown && (
        <div className="mt-2 space-y-0.5 border-t border-rule pt-2 text-[10px] text-bone2">
          {opt.breakdown.map((b) => (
            <div key={b.label} className="flex justify-between">
              <span>{b.label}</span>
              <span>₹{b.value}</span>
            </div>
          ))}
        </div>
      )}
      <div className="label mt-1 text-[9px] text-bone2">ETA ~{opt.etaHours}h</div>
    </button>
  );
}

function PickupTracker({ stage }) {
  const idx = PICKUP_STAGES.indexOf(stage);
  return (
    <div className="mt-2 flex items-center gap-1">
      {PICKUP_STAGES.map((s, i) => (
        <div key={s} className="flex flex-1 items-center gap-1">
          <div className={`h-1.5 flex-1 rounded-full ${i <= idx ? "bg-teal" : "bg-rule"}`} />
        </div>
      ))}
      <span className="label ml-2 shrink-0 text-[9px] text-teal">{stage}</span>
    </div>
  );
}
