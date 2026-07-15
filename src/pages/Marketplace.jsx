import { useMemo, useState } from "react";
import { getListings } from "../lib/store";
import { categoryOptions, predictQuality, predictPrice } from "../lib/aiEngine";
import ListingCard from "../components/ListingCard";
import CategoryIcon from "../components/CategoryIcon";
import { SlidersHorizontal } from "lucide-react";

const SORTS = [
  { id: "newest", label: "Newest" },
  { id: "price_low", label: "Price: Low to High" },
  { id: "price_high", label: "Price: High to Low" },
  { id: "qty_high", label: "Quantity: Largest" },
];

export default function Marketplace() {
  const [category, setCategory] = useState("all");
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState("newest");
  const listings = getListings();
  const cats = categoryOptions();

  const filtered = useMemo(() => {
    const withPrice = listings
      .filter((l) => {
        const matchCat = category === "all" || l.categoryKey === category;
        const matchQuery =
          !query ||
          l.company.toLowerCase().includes(query.toLowerCase()) ||
          l.description.toLowerCase().includes(query.toLowerCase()) ||
          l.location.toLowerCase().includes(query.toLowerCase());
        return matchCat && matchQuery;
      })
      .map((l) => {
        const quality = predictQuality(l.condition, Number(l.quantityKg));
        const price = predictPrice(l.categoryKey, Number(l.quantityKg) || 1, quality.score);
        return { ...l, _pricePerKg: price.perKg };
      });

    const sorted = [...withPrice];
    if (sort === "price_low") sorted.sort((a, b) => a._pricePerKg - b._pricePerKg);
    else if (sort === "price_high") sorted.sort((a, b) => b._pricePerKg - a._pricePerKg);
    else if (sort === "qty_high") sorted.sort((a, b) => Number(b.quantityKg) - Number(a.quantityKg));
    else sorted.sort((a, b) => b.createdAt - a.createdAt);
    return sorted;
  }, [listings, category, query, sort]);

  return (
    <div className="mx-auto max-w-6xl px-5 py-12">
      <div className="label text-[10px] text-teal">Marketplace</div>
      <h1 className="disp mt-2 text-3xl font-bold text-bone md:text-4xl">Every lot currently on offer</h1>

      <div className="mt-8 flex flex-col gap-3 border-y border-rule py-5 md:flex-row md:items-center md:justify-between">
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search company, material, or city…"
          className="input md:max-w-sm"
        />
        <label className="flex items-center gap-2">
          <SlidersHorizontal size={13} className="text-bone2" />
          <select value={sort} onChange={(e) => setSort(e.target.value)} className="input py-1.5 text-xs">
            {SORTS.map((s) => (
              <option key={s.id} value={s.id}>
                {s.label}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="flex flex-wrap gap-2 py-4">
        <button
          onClick={() => setCategory("all")}
          className={`label rounded-md border px-3 py-1.5 text-[10px] transition-colors ${
            category === "all" ? "border-accent text-accent" : "border-rule text-bone2 hover:text-bone"
          }`}
        >
          All
        </button>
        {cats.map((c) => (
          <button
            key={c.key}
            onClick={() => setCategory(c.key)}
            className={`label flex items-center gap-1.5 rounded-md border px-3 py-1.5 text-[10px] transition-colors ${
              category === c.key ? "border-accent text-accent" : "border-rule text-bone2 hover:text-bone"
            }`}
          >
            <CategoryIcon categoryKey={c.key} size={12} />
            {c.label}
          </button>
        ))}
      </div>

      <div className="label text-[10px] text-bone2">
        {filtered.length} lot{filtered.length === 1 ? "" : "s"} found
      </div>

      {filtered.length === 0 ? (
        <div className="mt-16 text-center text-bone2">
          <p className="disp text-xl font-semibold text-bone">Nothing matches yet.</p>
          <p className="mt-2 text-sm">Try a different material, or be the first to list one.</p>
        </div>
      ) : (
        <div className="mt-4 grid gap-5 md:grid-cols-3">
          {filtered.map((l) => (
            <ListingCard key={l.id} listing={l} />
          ))}
        </div>
      )}
    </div>
  );
}
