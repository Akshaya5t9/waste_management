import { Link } from "react-router-dom";
import { getListings } from "../lib/store";
import ListingCard from "../components/ListingCard";

const steps = [
  { n: "01", title: "Register", body: "Sign up as a seller, buyer, or both — free, in under a minute." },
  { n: "02", title: "List or Browse", body: "Sellers log material with photos. Buyers browse a live marketplace." },
  { n: "03", title: "AI Analysis", body: "Category, quality grade, hazard level, and a fair price estimate — instantly." },
  { n: "04", title: "Negotiate", body: "Make an offer, counter, and settle on a price in a real chat thread." },
  { n: "05", title: "Pickup", body: "Choose self pickup, or let our own fleet collect and deliver for a fee." },
];

export default function Home() {
  const listings = getListings().slice(0, 3);

  return (
    <div>
      <section className="border-b border-rule">
        <div className="mx-auto max-w-6xl px-5 py-20 md:py-28">
          <div className="label mb-6 inline-flex items-center gap-2 rounded-full border border-rule px-3 py-1 text-[10px] text-teal">
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-teal" />
            Live marketplace — {listings.length > 0 ? "listings updating now" : "be the first to list"}
          </div>
          <h1 className="disp text-4xl font-bold leading-[1.05] text-bone md:text-6xl">
            Turn waste into a<br />
            <span className="text-accent">line item</span>, not a<br />
            disposal cost.
          </h1>
          <p className="mt-6 max-w-xl text-base text-bone2 md:text-lg">
            Re-Mat matches businesses that throw material away with businesses that need it —
            graded, priced, and picked up, end to end.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link to="/register" className="btn-primary px-6 py-3.5 text-xs">
              Register your business
            </Link>
            <Link to="/marketplace" className="btn-ghost px-6 py-3.5 text-xs">
              Browse the marketplace
            </Link>
          </div>
        </div>
      </section>

      <section className="border-b border-rule bg-panel">
        <div className="mx-auto grid max-w-6xl grid-cols-2 gap-6 px-5 py-10 md:grid-cols-4">
          {[
            ["9", "waste categories tracked"],
            ["24", "buyer archetypes indexed"],
            ["₹/kg", "instant price + market band"],
            ["Own fleet", "or self pickup, your call"],
          ].map(([big, small]) => (
            <div key={small}>
              <div className="disp text-2xl font-bold text-accent md:text-3xl">{big}</div>
              <div className="label mt-1 text-[10px] text-bone2">{small}</div>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-5 py-20">
        <h2 className="disp text-2xl font-bold text-bone md:text-3xl">How a lot moves through the platform</h2>
        <div className="mt-10 grid gap-6 md:grid-cols-5">
          {steps.map((s) => (
            <div key={s.n} className="card p-5">
              <div className="label text-accent">{s.n}</div>
              <div className="disp mt-2 text-base font-semibold text-bone">{s.title}</div>
              <p className="mt-2 text-xs text-bone2">{s.body}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="border-t border-rule bg-panel">
        <div className="mx-auto max-w-6xl px-5 py-20">
          <div className="flex items-end justify-between">
            <h2 className="disp text-2xl font-bold text-bone md:text-3xl">On the marketplace right now</h2>
            <Link to="/marketplace" className="label text-[11px] text-accent hover:underline">
              View all →
            </Link>
          </div>
          <div className="mt-8 grid gap-5 md:grid-cols-3">
            {listings.map((l) => (
              <ListingCard key={l.id} listing={l} />
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-5 py-20">
        <div className="card grid gap-8 p-8 md:grid-cols-2 md:p-12">
          <div>
            <div className="label text-[10px] text-teal">Pickup, handled</div>
            <h2 className="disp mt-2 text-2xl font-bold text-bone">Self pickup, or ours.</h2>
            <p className="mt-3 text-sm text-bone2">
              Buyers can send their own transport, or hand it to our logistics fleet — we quote
              a transparent fee up front based on distance and load, and track the pickup stage
              by stage until it's delivered.
            </p>
          </div>
          <div className="space-y-3">
            {["Requested", "Scheduled", "Picked Up", "In Transit", "Delivered"].map((s, i) => (
              <div key={s} className="flex items-center gap-3">
                <span className="flex h-6 w-6 items-center justify-center rounded-full border border-teal text-[10px] text-teal">
                  {i + 1}
                </span>
                <span className="text-sm text-bone">{s}</span>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
