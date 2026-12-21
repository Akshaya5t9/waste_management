import { useEffect, useState, useCallback } from "react";
import { useAuth } from "../context/AuthContext";
import { Link, useSearchParams } from "react-router-dom";
import Toast from "../components/Toast";
import { useToast } from "../hooks/useToast";
import { WASTE_TYPES, getWasteType } from "../utils/wasteTypes";
import API, { getApiErrorMessage, getImageUrl } from "../api/api";

const TYPE_OPTIONS = ["All", ...WASTE_TYPES.map((w) => w.label)];

function PriceBadge({ priceType, priceValue }) {
  if (!priceType) return null;
  const map = {
    "Free to Collect": "bg-emerald-100 text-emerald-700",
    "Negotiable":      "bg-blue-100 text-blue-700",
    "Fixed Price":     "bg-orange-100 text-orange-700",
  };
  return (
    <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${map[priceType] || "bg-gray-100 text-gray-500"}`}>
      {priceType === "Fixed Price" ? `₹${priceValue?.toLocaleString()}` : priceType}
    </span>
  );
}

function ConditionDot({ condition }) {
  if (!condition) return null;
  const map = {
    "New / Surplus":   "bg-green-500",
    "Lightly Used":    "bg-yellow-400",
    "Heavily Used":    "bg-orange-400",
    "Damaged / Scrap": "bg-red-400",
  };
  return (
    <span className="flex items-center gap-1 text-xs text-gray-500">
      <span className={`w-2 h-2 rounded-full inline-block ${map[condition] || "bg-gray-400"}`} />
      {condition}
    </span>
  );
}

function InterestModal({ listing, onClose, onSubmit }) {
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 px-4">
      <div className="bg-white rounded-2xl shadow-2xl p-6 w-full max-w-md">
        <h2 className="text-xl font-bold text-gray-800 mb-1">Express Interest</h2>
        <p className="text-sm text-gray-500 mb-4">
          Contacting <span className="font-semibold">{listing.owner.company}</span> about{" "}
          <span className="font-semibold">{listing.title}</span>
        </p>
        <textarea rows={3} className="w-full border border-gray-200 rounded-xl p-3 text-sm resize-none mb-4 focus:outline-none focus:ring-2 focus:ring-green-400"
          placeholder="Optional message to the seller…" value={message} onChange={(e) => setMessage(e.target.value)} />
        <div className="flex gap-3">
          <button onClick={onClose} className="flex-1 border border-gray-200 py-2.5 rounded-xl text-gray-600 hover:bg-gray-50 transition">Cancel</button>
          <button onClick={async () => { setLoading(true); await onSubmit(listing.id, message); setLoading(false); }}
            disabled={loading}
            className="flex-1 bg-green-600 hover:bg-green-700 disabled:bg-green-300 text-white py-2.5 rounded-xl font-semibold transition">
            {loading ? "Sending…" : "Send Interest"}
          </button>
        </div>
      </div>
    </div>
  );
}

function ListingCard({ listing, onInterest, alreadySent }) {
  const wt = getWasteType(listing.waste_type);
  const imgSrc = getImageUrl(listing.image_url);

  return (
    <div className="bg-white rounded-2xl shadow hover:shadow-lg transition-all duration-200 flex flex-col overflow-hidden group">
      {/* Image / placeholder */}
      <div className="relative h-44 overflow-hidden bg-gray-100">
        {imgSrc ? (
          <img src={imgSrc} alt={listing.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
        ) : (
          <div className={`w-full h-full flex flex-col items-center justify-center bg-gradient-to-br ${wt.gradient}`}>
            <span className="text-5xl mb-1">{wt.icon}</span>
            <span className="text-white/70 text-xs font-medium">{wt.label}</span>
          </div>
        )}
        {/* Type badge over image */}
        <span className={`absolute top-3 left-3 text-xs font-semibold px-2.5 py-1 rounded-full ${wt.color} shadow`}>
          {wt.icon} {wt.label}
        </span>
        {/* Price badge over image */}
        {listing.price_type && (
          <span className="absolute top-3 right-3">
            <PriceBadge priceType={listing.price_type} priceValue={listing.price_value} />
          </span>
        )}
      </div>

      <div className="p-4 flex flex-col flex-1 gap-2">
        <Link to={`/listings/${listing.id}`} className="font-bold text-gray-800 hover:text-green-700 transition leading-snug line-clamp-2">
          {listing.title}
        </Link>

        <div className="flex items-center justify-between">
          <ConditionDot condition={listing.condition} />
          <span className="text-xs text-gray-400">{new Date(listing.created_at).toLocaleDateString()}</span>
        </div>

        <p className="text-sm text-gray-500">📦 {listing.quantity} {listing.unit} · 📍 {listing.location}</p>

        <Link to={`/company/${listing.owner_id}`} className="text-xs text-gray-400 hover:text-green-700 transition truncate">
          🏢 {listing.owner.company}
        </Link>

        {listing.description && (
          <p className="text-xs text-gray-400 line-clamp-2 mt-1">{listing.description}</p>
        )}

        <div className="flex gap-2 mt-auto pt-3 border-t border-gray-50">
          <Link to={`/listings/${listing.id}`}
            className="flex-1 text-center border border-green-600 text-green-600 hover:bg-green-50 py-2 rounded-xl text-sm font-semibold transition">
            View Details
          </Link>
          {onInterest && (
            <button onClick={() => onInterest(listing)} disabled={alreadySent}
              className={`flex-1 py-2 rounded-xl text-sm font-semibold transition ${
                alreadySent ? "bg-gray-100 text-gray-400 cursor-default" : "bg-green-600 hover:bg-green-700 text-white"
              }`}>
              {alreadySent ? "Sent ✓" : "Interested"}
            </button>
          )}
          {!onInterest && (
            <Link to="/login"
              className="flex-1 text-center bg-green-600 hover:bg-green-700 text-white py-2 rounded-xl text-sm font-semibold transition">
              Log in
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}

export default function Marketplace() {
  const { user } = useAuth();
  const { toast, showToast, hideToast } = useToast();
  const [searchParams] = useSearchParams();

  const [listings,        setListings]        = useState([]);
  const [sentIds,         setSentIds]         = useState(new Set());
  const [loading,         setLoading]         = useState(true);
  const [search,          setSearch]          = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [filter,          setFilter]          = useState(searchParams.get("type") || "All");
  const [selected,        setSelected]        = useState(null);

  useEffect(() => {
    const t = setTimeout(() => setDebouncedSearch(search), 350);
    return () => clearTimeout(t);
  }, [search]);

  const fetchListings = useCallback(() => {
    setLoading(true);
    const params = new URLSearchParams();
    if (debouncedSearch) params.set("search", debouncedSearch);
    if (filter !== "All") params.set("waste_type", filter);
    API.get(`/listings?${params}`)
      .then((res) => setListings(res.data))
      .catch((err) => showToast(
        getApiErrorMessage(err, "Failed to load listings."),
        "error",
      ))
      .finally(() => setLoading(false));
  }, [debouncedSearch, filter, showToast]);

  useEffect(() => { fetchListings(); }, [fetchListings]);

  useEffect(() => {
    if (!user) return;
    API.get("/interests/sent")
      .then((res) => setSentIds(new Set(res.data.map((i) => i.listing_id))))
      .catch(() => {});
  }, [user]);

  async function submitInterest(listingId, message) {
    try {
      await API.post(`/listings/${listingId}/interest`, { message });
      setSentIds((prev) => new Set([...prev, listingId]));
      showToast("Interest sent! The seller can see your contact details.");
      setSelected(null);
    } catch (err) {
      showToast(err.response?.data?.detail || "Failed to send interest.", "error");
      setSelected(null);
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {toast && <Toast message={toast.message} type={toast.type} onClose={hideToast} />}
      {selected && <InterestModal listing={selected} onClose={() => setSelected(null)} onSubmit={submitInterest} />}

      {/* Page header */}
      <div className="bg-white border-b border-gray-100 px-4 py-8">
        <div className="max-w-6xl mx-auto">
          <h1 className="text-3xl font-extrabold text-gray-800">Marketplace</h1>
          <p className="text-gray-500 mt-1">Browse waste materials available from companies.</p>

          {/* Search bar */}
          <div className="flex gap-3 mt-5">
            <div className="relative flex-1">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">🔍</span>
              <input className="w-full border border-gray-200 pl-9 pr-4 py-3 rounded-xl bg-gray-50 focus:outline-none focus:ring-2 focus:ring-green-400"
                placeholder="Search by title or location…" value={search} onChange={(e) => setSearch(e.target.value)} />
            </div>
            <select className="border border-gray-200 px-4 py-3 rounded-xl bg-gray-50 min-w-[160px] focus:outline-none focus:ring-2 focus:ring-green-400"
              value={filter} onChange={(e) => setFilter(e.target.value)}>
              {TYPE_OPTIONS.map((t) => <option key={t}>{t}</option>)}
            </select>
          </div>

          {/* Category pill filters */}
          <div className="flex flex-wrap gap-2 mt-4">
            <button onClick={() => setFilter("All")}
              className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition ${
                filter === "All" ? "bg-gray-800 text-white border-gray-800" : "border-gray-200 text-gray-500 hover:border-gray-400"
              }`}>
              All
            </button>
            {WASTE_TYPES.map((w) => (
              <button key={w.label} onClick={() => setFilter(filter === w.label ? "All" : w.label)}
                className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition flex items-center gap-1 ${
                  filter === w.label ? `${w.color} border-transparent ring-2 ring-offset-1 ring-green-400` : "border-gray-200 bg-white text-gray-500 hover:border-gray-300"
                }`}>
                {w.icon} {w.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Results */}
      <div className="max-w-6xl mx-auto px-4 py-8">
        {!loading && (
          <p className="text-sm text-gray-400 mb-5">
            {listings.length === 0 ? "No listings found." : `${listings.length} listing${listings.length !== 1 ? "s" : ""} found`}
            {filter !== "All" && ` in ${filter}`}
          </p>
        )}

        {loading && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="bg-white rounded-2xl shadow animate-pulse">
                <div className="h-44 bg-gray-200 rounded-t-2xl" />
                <div className="p-4 space-y-3">
                  <div className="h-4 bg-gray-200 rounded w-3/4" />
                  <div className="h-3 bg-gray-200 rounded w-1/2" />
                  <div className="h-3 bg-gray-200 rounded w-2/3" />
                </div>
              </div>
            ))}
          </div>
        )}

        {!loading && listings.length === 0 && (
          <div className="text-center py-24">
            <p className="text-6xl mb-4">🔍</p>
            <p className="text-xl font-semibold text-gray-700 mb-2">No listings found</p>
            <p className="text-gray-400">Try a different search term or category filter.</p>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {listings.map((l) => (
            <ListingCard key={l.id} listing={l}
              onInterest={user && l.owner_id !== user.id ? setSelected : null}
              alreadySent={sentIds.has(l.id)} />
          ))}
        </div>
      </div>
    </div>
  );
}
