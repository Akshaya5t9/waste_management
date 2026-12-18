import { useEffect, useState } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { getWasteType } from "../utils/wasteTypes";
import API from "../api/api";

export default function CompanyProfile() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [listings, setListings] = useState([]);
  const [company,  setCompany]  = useState(null);
  const [loading,  setLoading]  = useState(true);

  useEffect(() => {
    API.get("/listings")
      .then((res) => {
        const companyListings = res.data.filter((l) => l.owner_id === parseInt(id));
        if (companyListings.length === 0) { navigate("/marketplace"); return; }
        setCompany(companyListings[0].owner);
        setListings(companyListings);
      })
      .catch(() => navigate("/marketplace"))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center text-gray-400">
        Loading profile…
      </div>
    );
  }

  if (!company) return null;

  // derive stats
  const wasteTypeSet = [...new Set(listings.map((l) => l.waste_type))];
  const totalQuantity = listings.reduce((sum, l) => sum + l.quantity, 0);

  return (
    <div className="min-h-screen bg-gray-50 py-10 px-4">
      <div className="max-w-4xl mx-auto">

        <Link to="/marketplace" className="text-sm text-green-600 hover:underline mb-6 inline-block">
          ← Back to Marketplace
        </Link>

        {/* Profile header */}
        <div className="bg-gradient-to-r from-green-700 to-emerald-600 rounded-2xl p-8 text-white mb-6 flex items-center gap-6">
          <div className="w-20 h-20 rounded-full bg-white/20 flex items-center justify-center text-4xl font-extrabold">
            {company.company[0].toUpperCase()}
          </div>
          <div>
            <h1 className="text-3xl font-extrabold">{company.company}</h1>
            <p className="text-green-100 mt-1">{company.email}</p>
          </div>
        </div>

        {/* Stats strip */}
        <div className="grid grid-cols-3 gap-4 mb-8">
          <div className="bg-white rounded-xl shadow p-5 text-center">
            <p className="text-3xl font-bold text-green-700">{listings.length}</p>
            <p className="text-gray-500 text-sm mt-1">Active Listings</p>
          </div>
          <div className="bg-white rounded-xl shadow p-5 text-center">
            <p className="text-3xl font-bold text-green-700">{wasteTypeSet.length}</p>
            <p className="text-gray-500 text-sm mt-1">Waste Categories</p>
          </div>
          <div className="bg-white rounded-xl shadow p-5 text-center">
            <p className="text-3xl font-bold text-green-700">{totalQuantity.toLocaleString()}</p>
            <p className="text-gray-500 text-sm mt-1">Total Units Listed</p>
          </div>
        </div>

        {/* Waste types this company lists */}
        {wasteTypeSet.length > 0 && (
          <div className="mb-8">
            <h2 className="text-lg font-bold text-gray-700 mb-3">Waste types</h2>
            <div className="flex flex-wrap gap-2">
              {wasteTypeSet.map((label) => {
                const wt = getWasteType(label);
                return (
                  <span key={label} className={`text-sm font-medium px-3 py-1.5 rounded-full flex items-center gap-1 ${wt.color}`}>
                    {wt.icon} {label}
                  </span>
                );
              })}
            </div>
          </div>
        )}

        {/* Listings */}
        <h2 className="text-lg font-bold text-gray-700 mb-4">All listings</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {listings.map((l) => {
            const wt = getWasteType(l.waste_type);
            return (
              <Link
                key={l.id}
                to={`/listings/${l.id}`}
                className="bg-white rounded-xl shadow p-5 hover:shadow-md transition block"
              >
                <div className="flex justify-between items-start mb-2">
                  <h3 className="font-semibold text-gray-800">{l.title}</h3>
                  <span className={`text-xs font-medium px-2 py-0.5 rounded-full shrink-0 ml-2 ${wt.color}`}>
                    {wt.icon} {l.waste_type}
                  </span>
                </div>
                <p className="text-sm text-gray-500">
                  📦 {l.quantity} {l.unit} &nbsp;·&nbsp; 📍 {l.location}
                </p>
                {l.description && (
                  <p className="text-xs text-gray-400 mt-2 line-clamp-2">{l.description}</p>
                )}
                <p className="text-xs text-gray-300 mt-3">
                  Posted {new Date(l.created_at).toLocaleDateString()}
                </p>
              </Link>
            );
          })}
        </div>

      </div>
    </div>
  );
}
