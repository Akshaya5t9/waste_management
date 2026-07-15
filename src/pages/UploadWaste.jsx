import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  classifyWaste,
  predictQuality,
  predictPrice,
  calcImpact,
  fraudFlags,
  marketPriceIndex,
} from "../lib/aiEngine";
import { addListing } from "../lib/store";
import { useAuth } from "../lib/AuthContext";
import PhotoUpload from "../components/PhotoUpload";
import CategoryIcon from "../components/CategoryIcon";

export default function UploadWaste() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    description: "",
    quantityKg: "",
    location: user?.location || "",
    pickupDate: "",
    condition: "",
  });
  const [photos, setPhotos] = useState([]);
  const [submitted, setSubmitted] = useState(false);

  const qty = Number(form.quantityKg) || 0;

  const analysis = useMemo(() => {
    if (!form.description.trim()) return null;
    const cls = classifyWaste(form.description);
    const quality = predictQuality(form.condition, qty);
    const price = predictPrice(cls.key, qty || 1, quality.score);
    const impact = calcImpact(cls.key, qty);
    const market = marketPriceIndex(cls.key);
    const flags = fraudFlags({
      pricePerKg: price.perKg,
      categoryKey: cls.key,
      description: form.description,
      quantityKg: qty,
      imagesCount: photos.length,
    });
    return { cls, quality, price, impact, market, flags };
  }, [form.description, form.condition, qty, photos.length]);

  function handleChange(e) {
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }));
  }

  function handleSubmit(e) {
    e.preventDefault();
    if (!analysis) return;
    addListing({
      ownerId: user.id,
      company: user.companyName,
      categoryKey: analysis.cls.key,
      description: form.description,
      quantityKg: qty,
      location: form.location || user.location || "Unspecified",
      pickupDate: form.pickupDate || "Flexible",
      condition: form.condition || "Not specified",
      photos,
    });
    setSubmitted(true);
    setTimeout(() => navigate("/dashboard/listings"), 1300);
  }

  return (
    <div className="mx-auto max-w-5xl px-5 py-12">
      <div className="label text-[10px] text-teal">List a lot</div>
      <h1 className="disp mt-2 text-3xl font-bold text-bone md:text-4xl">Log waste for the marketplace</h1>
      <p className="mt-3 max-w-2xl text-bone2">
        Describe what you're offloading. The engine classifies it, grades quality, and estimates
        a fair price as you type — nothing is final until you publish.
      </p>

      <div className="mt-10 grid gap-8 md:grid-cols-5">
        <form onSubmit={handleSubmit} className="md:col-span-3 space-y-5">
          <Field label="Photos">
            <PhotoUpload photos={photos} onChange={setPhotos} />
          </Field>

          <Field label="Waste Description" required>
            <textarea
              name="description"
              value={form.description}
              onChange={handleChange}
              placeholder="e.g. 250 kg of clean cotton fabric offcuts from shirt production"
              rows={3}
              required
              className="input resize-none"
            />
          </Field>

          <div className="grid grid-cols-2 gap-4">
            <Field label="Quantity (kg)" required>
              <input
                name="quantityKg"
                type="number"
                min="0"
                value={form.quantityKg}
                onChange={handleChange}
                placeholder="250"
                required
                className="input"
              />
            </Field>
            <Field label="Location">
              <input name="location" value={form.location} onChange={handleChange} placeholder="Hyderabad" className="input" />
            </Field>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <Field label="Pickup Availability">
              <input name="pickupDate" value={form.pickupDate} onChange={handleChange} placeholder="Tomorrow" className="input" />
            </Field>
            <Field label="Condition">
              <input name="condition" value={form.condition} onChange={handleChange} placeholder="Clean, dry, sorted" className="input" />
            </Field>
          </div>

          <button type="submit" disabled={!analysis || submitted} className="btn-primary w-full py-3.5 disabled:opacity-40">
            {submitted ? "Listed — redirecting…" : "Publish to Marketplace"}
          </button>
        </form>

        <div className="md:col-span-2">
          <div className="label mb-3 text-[10px] text-bone2">AI analysis — live preview</div>
          {!analysis ? (
            <div className="rounded-lg border border-dashed border-rule p-6 text-sm text-bone2">
              Start describing the waste to see category, quality grade, price estimate,
              market benchmark, and environmental impact appear here.
            </div>
          ) : (
            <div className="space-y-4 rounded-lg border border-rule bg-panel p-5">
              <div className="flex items-center gap-2 border-b border-rule pb-3">
                <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-panel2 text-accent">
                  <CategoryIcon categoryKey={analysis.cls.key} size={17} />
                </span>
                <div className="disp text-sm font-semibold text-bone">{analysis.cls.label}</div>
              </div>
              <Row label="Hazard Level" value={analysis.cls.hazard} accent={analysis.cls.hazard === "Medium" ? "text-red" : "text-bone"} />
              <Row label="Confidence" value={`${Math.round(analysis.cls.confidence * 100)}%`} />
              <Row label="Predicted Quality" value={analysis.quality.label} accent="text-accent" />

              <div className="border-t border-rule pt-4">
                <Row label="Your Estimate" value={`₹${analysis.price.perKg}/kg`} accent="text-accent" />
                <Row label="Market Average (30d)" value={`₹${analysis.market.avg}/kg`} accent="text-gold" />
                <Row
                  label="30-day Trend"
                  value={`${analysis.market.trendPct > 0 ? "+" : ""}${analysis.market.trendPct}%`}
                  accent={analysis.market.trendPct >= 0 ? "text-teal" : "text-red"}
                />
                <div className="mt-1 text-xs text-bone2">Estimated total: ₹{analysis.price.total}</div>
              </div>

              <div className="border-t border-rule pt-4">
                <div className="label text-[10px] text-bone2">Possible Uses</div>
                <div className="mt-2 flex flex-wrap gap-2">
                  {analysis.cls.uses.map((u) => (
                    <span key={u} className="label rounded border border-rule px-2 py-1 text-[10px] text-bone2">
                      {u}
                    </span>
                  ))}
                </div>
              </div>

              <div className="border-t border-rule pt-4">
                <div className="label text-[10px] text-bone2">If diverted from landfill</div>
                <div className="mt-2 grid grid-cols-2 gap-3 text-sm">
                  <div>
                    <div className="disp text-lg font-bold text-teal">{analysis.impact.co2Kg} kg</div>
                    <div className="label text-[9px] text-bone2">CO₂ avoided</div>
                  </div>
                  <div>
                    <div className="disp text-lg font-bold text-teal">{analysis.impact.waterL} L</div>
                    <div className="label text-[9px] text-bone2">water saved</div>
                  </div>
                </div>
              </div>

              {analysis.flags.length > 0 && (
                <div className="border-t border-rule pt-4">
                  <div className="label text-[10px] text-red">Fraud check flags</div>
                  <ul className="mt-2 space-y-1 text-sm text-bone2">
                    {analysis.flags.map((f) => (
                      <li key={f}>• {f}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function Field({ label, required, children }) {
  return (
    <label className="block">
      <span className="label text-[10px] text-bone2">
        {label} {required && <span className="text-red">*</span>}
      </span>
      <div className="mt-1.5">{children}</div>
    </label>
  );
}

function Row({ label, value, accent = "text-bone" }) {
  return (
    <div className="flex items-center justify-between text-sm">
      <span className="label text-[10px] text-bone2">{label}</span>
      <span className={`disp text-sm font-semibold ${accent}`}>{value}</span>
    </div>
  );
}
