import { useEffect, useState } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import Toast from "../components/Toast";
import { useToast } from "../hooks/useToast";
import { getWasteType } from "../utils/wasteTypes";
import API from "../api/api";

const BASE = import.meta.env.VITE_API_URL || "http://127.0.0.1:8000";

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

export default function ListingDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate  = useNavigate();
  const { toast, showToast, hideToast } = useToast();

  const [listing,         setListing]         = useState(null);
  const [loading,         setLoading]         = useState(true);
  const [alreadySent,     setAlreadySent]     = useState(false);
  const [showModal,       setShowModal]       = useState(false);
  const [companyListings, setCompanyListings] = useState([]);

  useEffect(() => {
    API.get("/listings")
      .then((res) => {
        const found = res.data.find((l) => l.id === parseInt(id));
        if (!found) { navigate("/marketplace"); return; }
        setListing(found);
        setCompanyListings(res.data.filter((l) => l.owner_id === found.owner_id && l.id !== found.id).slice(0, 3));
      })
      .catch(() => navigate("/marketplace"))
      .finally(() => setLoading(false));
  }, [id]);

  useEffect(() => {
    if (!user) return;
    API.get("/interests/sent")
      .then((res) => setAlreadySent(res.data.some((i) => i.listing_id === parseInt(id))))
      .catch(() => {});
  }, [user, id]);

  async function submitInterest(listingId, message) {
    try {
      await API.post(`/listings/${listingId}/interest`, { message });
      setAlreadySent(true);
      showToast("Interest sent!");
      setShowModal(false);
    } catch (err) {
      showToast(err.response?.data?.detail || "Failed to send interest.", "error");
      setShowModal(false);
    }
  }

  if (loading) return <div className="min-h-screen flex items-center justify-center text-gray-400 text-lg">Loading…</div>;
  if (!listing) return null;

  const wt      = getWasteType(listing.waste_type);
  const isOwner = user?.id === listing.owner_id;
  const imgSrc  = listing.image_url ? `${BASE}${listing.image_url}` : null;

  // parse extra_attrs JSON
  let extras = {};
  try { if (listing.extra_attrs) extras = JSON.parse(listing.extra_attrs); } catch {}

  const extraLabels = {
    metal_grade: "Metal Grade", metal_condition: "Scrap Condition",
    plastic_type: "Plastic Type", plastic_color: "Colour", pre_washed: "Pre-washed",
    paper_grade: "Paper Grade", baled: "Baled",
    hazard_level: "Hazard Level", chemical_name: "Chemical Name", storage_req: "Storage Requirements",
    device_type: "Device Type", data_destroyed: "Data Destruction",
    intended_use: "Intended Use", moisture: "Moisture Content",
    glass_type: "Glass Type", cullet_size: "Cullet Size",
    fabric_type: "Fabric Type", colour_sorted: "Colour Sorted",
    wood_type: "Wood Type", treated: "Chemically Treated",
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {toast && <Toast message={toast.message} type={toast.type} onClose={hideToast} />}
      {showModal && <InterestModal listing={listing} onClose={() => setShowModal(false)} onSubmit={submitInterest} />}

      {/* Hero image / gradient banner */}
      <div className={`relative h-56 sm:h-72 overflow-hidden bg-gradient-to-br ${wt.gradient}`}>
        {imgSrc && <img src={imgSrc} alt={listing.title} className="w-full h-full object-cover opacity-80" />}
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
        <div className="absolute bottom-0 left-0 right-0 p-6">
          <span className={`inline-flex items-center gap-1.5 text-sm font-semibold px-3 py-1 rounded-full mb-3 ${wt.color}`}>
            {wt.icon} {wt.label}
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white leading-tight">{listing.title}</h1>
        </div>
        <Link to="/marketplace" className="absolute top-4 left-4 bg-white/20 backdrop-blur-sm text-white text-sm px-3 py-1.5 rounded-lg hover:bg-white/30 transition">
          ← Marketplace
        </Link>
      </div>

      <div className="max-w-5xl mx-auto px-4 py-8 grid grid-cols-1 lg:grid-cols-3 gap-6">

        {/* ── Main content ── */}
        <div className="lg:col-span-2 space-y-5">

          {/* Key details grid */}
          <div className="bg-white rounded-2xl shadow-sm p-6 grid grid-cols-2 sm:grid-cols-4 gap-4">
            {[
              { label: "Quantity", value: `${listing.quantity} ${listing.unit}`, icon: "📦" },
              { label: "Location", value: listing.location, icon: "📍" },
              { label: "Condition", value: listing.condition || "Not specified", icon: "🏷️" },
              { label: "Price", value: listing.price_type === "Fixed Price"
                  ? `₹${listing.price_value?.toLocaleString()}`
                  : listing.price_type || "Not specified", icon: "💰" },
            ].map((d) => (
              <div key={d.label} className="text-center">
                <p className="text-xl mb-1">{d.icon}</p>
                <p className="text-xs text-gray-400 mb-0.5">{d.label}</p>
                <p className="text-sm font-semibold text-gray-700">{d.value}</p>
              </div>
            ))}
          </div>

          {/* Description */}
          {listing.description && (
            <div className="bg-white rounded-2xl shadow-sm p-6">
              <h2 className="font-bold text-gray-800 mb-2">Description</h2>
              <p className="text-gray-500 leading-relaxed">{listing.description}</p>
            </div>
          )}

          {/* Category-specific extras */}
          {Object.keys(extras).length > 0 && (
            <div className="bg-white rounded-2xl shadow-sm p-6">
              <h2 className="font-bold text-gray-800 mb-4">Category Details</h2>
              <div className="grid grid-cols-2 gap-4">
                {Object.entries(extras).map(([k, v]) => v && (
                  <div key={k} className={`rounded-xl p-3 ${wt.color}`}>
                    <p className="text-xs opacity-60 mb-0.5">{extraLabels[k] || k}</p>
                    <p className="font-semibold text-sm">{v}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Posted date */}
          <p className="text-xs text-gray-300 px-1">
            Posted {new Date(listing.created_at).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" })}
          </p>
        </div>

        {/* ── Sidebar ── */}
        <div className="space-y-4">

          {/* Company card */}
          <div className="bg-white rounded-2xl shadow-sm p-6">
            <p className="text-xs text-gray-400 font-semibold uppercase tracking-wide mb-3">Listed by</p>
            <div className={`w-14 h-14 rounded-2xl flex items-center justify-center text-2xl font-extrabold mb-3 ${wt.color}`}>
              {listing.owner.company[0].toUpperCase()}
            </div>
            <p className="font-bold text-gray-800 text-lg leading-tight">{listing.owner.company}</p>
            <p className="text-sm text-gray-500 mt-1">{listing.owner.email}</p>
            <Link to={`/company/${listing.owner_id}`}
              className="mt-3 inline-flex items-center gap-1 text-sm text-green-600 hover:text-green-800 font-medium">
              View profile →
            </Link>
          </div>

          {/* Action card */}
          <div className="bg-white rounded-2xl shadow-sm p-6">
            {!user && (
              <>
                <p className="text-sm text-gray-500 text-center mb-3">Log in to contact the seller.</p>
                <Link to="/login" className="block w-full bg-green-600 hover:bg-green-700 text-white text-center py-3 rounded-xl font-bold transition">
                  Log In to Express Interest
                </Link>
              </>
            )}
            {isOwner && (
              <div className="text-center">
                <p className="text-3xl mb-2">🏷️</p>
                <p className="text-sm text-gray-500">This is your listing.</p>
                <Link to="/dashboard" className="mt-3 inline-block text-sm text-green-600 hover:underline">
                  Manage in Dashboard →
                </Link>
              </div>
            )}
            {user && !isOwner && (
              <>
                <button
                  onClick={() => !alreadySent && setShowModal(true)}
                  disabled={alreadySent}
                  className={`w-full py-3 rounded-xl font-bold text-sm transition ${
                    alreadySent ? "bg-gray-100 text-gray-400 cursor-default" : "bg-green-600 hover:bg-green-700 text-white"
                  }`}
                >
                  {alreadySent ? "✓ Interest Sent" : "I'm Interested"}
                </button>
                {!alreadySent && (
                  <p className="text-xs text-gray-400 text-center mt-2">
                    The seller will receive your company name and email.
                  </p>
                )}
              </>
            )}
          </div>

          {/* Share */}
          <div className="bg-white rounded-2xl shadow-sm p-5 text-center">
            <p className="text-xs text-gray-400 mb-2">Share this listing</p>
            <button
              onClick={() => { navigator.clipboard.writeText(window.location.href); showToast("Link copied!"); }}
              className="text-sm text-green-600 hover:text-green-800 font-medium"
            >
              📋 Copy link
            </button>
          </div>
        </div>
      </div>

      {/* More from this company */}
      {companyListings.length > 0 && (
        <div className="max-w-5xl mx-auto px-4 pb-12">
          <h2 className="text-lg font-bold text-gray-700 mb-4">More from {listing.owner.company}</h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {companyListings.map((l) => {
              const cwt = getWasteType(l.waste_type);
              const cImg = l.image_url ? `${BASE}${l.image_url}` : null;
              return (
                <Link key={l.id} to={`/listings/${l.id}`}
                  className="bg-white rounded-xl shadow hover:shadow-md transition overflow-hidden block">
                  <div className={`h-24 overflow-hidden bg-gradient-to-br ${cwt.gradient} flex items-center justify-center`}>
                    {cImg
                      ? <img src={cImg} alt={l.title} className="w-full h-full object-cover" />
                      : <span className="text-3xl">{cwt.icon}</span>}
                  </div>
                  <div className="p-3">
                    <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${cwt.color}`}>{cwt.icon} {l.waste_type}</span>
                    <p className="font-semibold text-gray-800 mt-1 text-sm line-clamp-2">{l.title}</p>
                    <p className="text-xs text-gray-400 mt-1">📍 {l.location}</p>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
