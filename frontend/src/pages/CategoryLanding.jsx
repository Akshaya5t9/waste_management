import { useEffect, useState } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { getWasteType } from "../utils/wasteTypes";
import { useAuth } from "../context/AuthContext";
import Toast from "../components/Toast";
import { useToast } from "../hooks/useToast";
import API, { getApiErrorMessage, getImageUrl } from "../api/api";

const CATEGORY_DESC = {
  "Metal Scrap":       "Ferrous and non-ferrous metal offcuts, shavings, turnings, and scrap from manufacturing. Commonly recycled into new alloys and construction materials.",
  "Plastic Waste":     "Post-industrial plastic film, off-cuts, pellets, and rejects. Reprocessed into recycled resin for new plastic products.",
  "Paper & Cardboard": "Surplus paper, cardboard, and packaging waste. Pulped and recycled into new paper and packaging products.",
  "Chemical Waste":    "Surplus chemicals, spent solvents, and industrial by-products. Recovered for reuse or processed by licensed waste handlers.",
  "Electronic Waste":  "End-of-life electronics, circuit boards, cables, and devices. Recovered for precious metals and component reuse.",
  "Organic Waste":     "Agricultural and food processing by-products. Converted to compost, biogas, or animal feed.",
  "Glass":             "Surplus or broken glass from manufacturing and construction. Crushed into cullet and re-melted for new glass production.",
  "Textile Waste":     "Fabric offcuts, yarn, and surplus from garment manufacturing. Recycled into new textiles, insulation, or industrial wipers.",
  "Wood Waste":        "Timber offcuts, sawdust, pallets, and board off-cuts. Used for biomass energy, particleboard, or composting.",
  "Other":             "Miscellaneous industrial waste materials not covered by the main categories.",
};

function PriceBadge({ priceType, priceValue }) {
  if (!priceType) return null;
  const map = { "Free to Collect": "bg-emerald-100 text-emerald-700", "Negotiable": "bg-blue-100 text-blue-700", "Fixed Price": "bg-orange-100 text-orange-700" };
  return (
    <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${map[priceType] || "bg-gray-100 text-gray-500"}`}>
      {priceType === "Fixed Price" ? `₹${priceValue?.toLocaleString()}` : priceType}
    </span>
  );
}

export default function CategoryLanding() {
  const { slug } = useParams();
  const navigate  = useNavigate();
  const { user }  = useAuth();
  const { toast, showToast, hideToast } = useToast();

  // Convert URL slug back to label: "metal-scrap" → "Metal Scrap"
  const label = slug.split("-").map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join(" ");
  const wt    = getWasteType(label);

  const [listings, setListings] = useState([]);
  const [loading,  setLoading]  = useState(true);
  const [sentIds,  setSentIds]  = useState(new Set());
  const [selected, setSelected] = useState(null);

  useEffect(() => {
    API.get(`/listings?waste_type=${encodeURIComponent(wt.label)}`)
      .then((res) => setListings(res.data))
      .catch((err) => showToast(
        getApiErrorMessage(err, "Failed to load category listings."),
        "error",
      ))
      .finally(() => setLoading(false));
    if (user) {
      API.get("/interests/sent").then((r) => setSentIds(new Set(r.data.map((i) => i.listing_id)))).catch(() => {});
    }
  }, [wt.label, user, showToast]);

  async function submitInterest(listingId, message) {
    try {
      await API.post(`/listings/${listingId}/interest`, { message });
      setSentIds((prev) => new Set([...prev, listingId]));
      showToast("Interest sent!");
      setSelected(null);
    } catch (err) {
      showToast(err.response?.data?.detail || "Failed.", "error");
      setSelected(null);
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {toast && <Toast message={toast.message} type={toast.type} onClose={hideToast} />}

      {/* Modal */}
      {selected && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 px-4">
          <div className="bg-white rounded-2xl shadow-2xl p-6 w-full max-w-md">
            <h2 className="text-xl font-bold text-gray-800 mb-1">Express Interest</h2>
            <p className="text-sm text-gray-500 mb-4">Contacting <span className="font-semibold">{selected.owner.company}</span></p>
            <textarea rows={3} id="modal-msg" className="w-full border border-gray-200 rounded-xl p-3 text-sm resize-none mb-4 focus:outline-none focus:ring-2 focus:ring-green-400" placeholder="Optional message…" />
            <div className="flex gap-3">
              <button onClick={() => setSelected(null)} className="flex-1 border border-gray-200 py-2.5 rounded-xl text-gray-600 hover:bg-gray-50">Cancel</button>
              <button onClick={() => submitInterest(selected.id, document.getElementById("modal-msg").value)}
                className="flex-1 bg-green-600 hover:bg-green-700 text-white py-2.5 rounded-xl font-semibold">
                Send Interest
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Hero */}
      <div className={`bg-gradient-to-br ${wt.gradient} text-white`}>
        <div className="max-w-5xl mx-auto px-6 py-16">
          <Link to="/marketplace" className="text-white/70 hover:text-white text-sm mb-6 inline-block">← Marketplace</Link>
          <div className="flex items-center gap-5">
            <span className="text-6xl">{wt.icon}</span>
            <div>
              <h1 className="text-4xl font-extrabold">{wt.label}</h1>
              <p className="text-white/80 mt-2 max-w-xl leading-relaxed">
                {CATEGORY_DESC[wt.label] || wt.description}
              </p>
            </div>
          </div>
          <div className="mt-8 flex gap-6">
            <div className="text-center">
              <p className="text-3xl font-extrabold">{listings.length}</p>
              <p className="text-white/70 text-sm">Active Listings</p>
            </div>
            <div className="text-center">
              <p className="text-3xl font-extrabold">{new Set(listings.map((l) => l.owner_id)).size}</p>
              <p className="text-white/70 text-sm">Companies</p>
            </div>
            {wt.extraFields?.length > 0 && (
              <div className="text-center">
                <p className="text-3xl font-extrabold">{wt.extraFields.length}</p>
                <p className="text-white/70 text-sm">Specific Attributes</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Category-specific attributes info */}
      {wt.extraFields?.length > 0 && (
        <div className="bg-white border-b border-gray-100">
          <div className="max-w-5xl mx-auto px-6 py-6">
            <p className="text-sm font-semibold text-gray-700 mb-3">What buyers specify in this category</p>
            <div className="flex flex-wrap gap-2">
              {wt.extraFields.map((f) => (
                <span key={f.key} className={`text-xs font-medium px-3 py-1.5 rounded-full ${wt.color}`}>
                  {f.label}
                </span>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Listings */}
      <div className="max-w-5xl mx-auto px-6 py-10">
        {loading && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="bg-white rounded-2xl shadow animate-pulse">
                <div className="h-40 bg-gray-200 rounded-t-2xl" />
                <div className="p-4 space-y-2">
                  <div className="h-4 bg-gray-200 rounded w-3/4" />
                  <div className="h-3 bg-gray-200 rounded w-1/2" />
                </div>
              </div>
            ))}
          </div>
        )}

        {!loading && listings.length === 0 && (
          <div className="text-center py-24">
            <span className="text-6xl">{wt.icon}</span>
            <p className="text-xl font-semibold text-gray-700 mt-4 mb-2">No {wt.label} listings yet</p>
            <p className="text-gray-400 mb-6">Be the first to list in this category.</p>
            <Link to="/upload" className="bg-green-600 hover:bg-green-700 text-white px-8 py-3 rounded-xl font-bold transition">
              Post a Listing
            </Link>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {listings.map((l) => {
            const imgSrc = getImageUrl(l.image_url);
            let extras = {};
            try { if (l.extra_attrs) extras = JSON.parse(l.extra_attrs); } catch {}

            return (
              <div key={l.id} className="bg-white rounded-2xl shadow hover:shadow-lg transition overflow-hidden flex flex-col">
                <div className={`relative h-40 overflow-hidden bg-gradient-to-br ${wt.gradient}`}>
                  {imgSrc
                    ? <img src={imgSrc} alt={l.title} className="w-full h-full object-cover" />
                    : <div className="w-full h-full flex items-center justify-center"><span className="text-5xl">{wt.icon}</span></div>
                  }
                  {l.price_type && (
                    <span className="absolute top-2 right-2">
                      <PriceBadge priceType={l.price_type} priceValue={l.price_value} />
                    </span>
                  )}
                </div>

                <div className="p-4 flex flex-col flex-1 gap-2">
                  <Link to={`/listings/${l.id}`} className="font-bold text-gray-800 hover:text-green-700 transition line-clamp-2">
                    {l.title}
                  </Link>
                  <p className="text-sm text-gray-500">📦 {l.quantity} {l.unit} · 📍 {l.location}</p>
                  <Link to={`/company/${l.owner_id}`} className="text-xs text-gray-400 hover:text-green-700">
                    🏢 {l.owner.company}
                  </Link>

                  {/* Category-specific extras */}
                  {Object.keys(extras).length > 0 && (
                    <div className="flex flex-wrap gap-1 mt-1">
                      {Object.entries(extras).slice(0, 2).map(([k, v]) => v && (
                        <span key={k} className={`text-xs px-2 py-0.5 rounded-full ${wt.color}`}>{v}</span>
                      ))}
                    </div>
                  )}

                  <div className="flex gap-2 mt-auto pt-3 border-t border-gray-50">
                    <Link to={`/listings/${l.id}`}
                      className="flex-1 text-center border border-green-600 text-green-600 hover:bg-green-50 py-2 rounded-xl text-sm font-semibold transition">
                      Details
                    </Link>
                    {user && l.owner_id !== user.id && (
                      <button onClick={() => !sentIds.has(l.id) && setSelected(l)}
                        disabled={sentIds.has(l.id)}
                        className={`flex-1 py-2 rounded-xl text-sm font-semibold transition ${
                          sentIds.has(l.id) ? "bg-gray-100 text-gray-400" : "bg-green-600 hover:bg-green-700 text-white"
                        }`}>
                        {sentIds.has(l.id) ? "Sent ✓" : "Interested"}
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
