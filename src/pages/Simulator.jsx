import { useMemo, useState } from "react";
import { simulateTransform, categoryOptions } from "../lib/aiEngine";

const SIMULATABLE = ["organicShell", "wood", "fabric", "plastic"];

export default function Simulator() {
  const options = categoryOptions().filter((c) => SIMULATABLE.includes(c.key));
  const [categoryKey, setCategoryKey] = useState("organicShell");
  const [quantityKg, setQuantityKg] = useState(200);

  const results = useMemo(() => simulateTransform(categoryKey, Number(quantityKg) || 0), [categoryKey, quantityKg]);
  const best = results[0];
  const maxProfit = Math.max(...results.map((r) => r.profit), 1);

  return (
    <div className="mx-auto max-w-4xl px-5 py-12">
      <div className="label text-[10px] text-teal">Decision Support</div>
      <h1 className="disp mt-2 text-3xl font-bold text-bone md:text-4xl">Waste Transformation Simulator</h1>
      <p className="mt-3 max-w-2xl text-bone2">
        Compare reuse paths for a material before you list it — expected revenue, processing
        cost, and the CO₂ / water cost of getting there.
      </p>

      <div className="card mt-8 flex flex-col gap-4 p-5 sm:flex-row sm:items-end">
        <label className="flex-1">
          <span className="label text-[10px] text-bone2">Material</span>
          <select value={categoryKey} onChange={(e) => setCategoryKey(e.target.value)} className="input mt-1.5">
            {options.map((o) => (
              <option key={o.key} value={o.key}>
                {o.label}
              </option>
            ))}
          </select>
        </label>
        <label className="flex-1">
          <span className="label text-[10px] text-bone2">Quantity (kg)</span>
          <input
            type="number"
            min="0"
            value={quantityKg}
            onChange={(e) => setQuantityKg(e.target.value)}
            className="input mt-1.5"
          />
        </label>
      </div>

      {best && (
        <div className="mt-6 rounded-lg border border-accent/40 bg-panel2 p-5">
          <div className="label text-[10px] text-accent">Recommended path</div>
          <div className="disp mt-1 text-xl font-bold text-bone">{best.path}</div>
          <p className="mt-1 text-sm text-bone2">
            Highest net profit at this quantity — ₹{best.profit} after ₹{best.cost} of processing cost,
            against {best.co2} kg CO₂ and {best.water} L water spent to get there.
          </p>
        </div>
      )}

      <div className="mt-8 space-y-3">
        {results.map((r) => (
          <div key={r.path} className="card p-4">
            <div className="flex items-center justify-between">
              <div className="disp text-sm font-semibold text-bone">{r.path}</div>
              <span className="label rounded border border-rule px-2 py-0.5 text-[9px] text-bone2">
                Demand: {r.demand}
              </span>
            </div>
            <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-panel2">
              <div className="h-full bg-accent" style={{ width: `${Math.max(4, (r.profit / maxProfit) * 100)}%` }} />
            </div>
            <div className="label mt-3 grid grid-cols-4 gap-2 text-[10px] text-bone2">
              <Cell label="Revenue" value={`₹${r.revenue}`} />
              <Cell label="Cost" value={`₹${r.cost}`} />
              <Cell label="Profit" value={`₹${r.profit}`} accent="text-accent" />
              <Cell label="CO₂ / Water" value={`${r.co2}kg / ${r.water}L`} />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function Cell({ label, value, accent = "text-bone" }) {
  return (
    <div>
      <div className="text-bone/40">{label}</div>
      <div className={`mt-0.5 ${accent}`}>{value}</div>
    </div>
  );
}
