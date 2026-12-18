import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import Toast from "../components/Toast";
import { useToast } from "../hooks/useToast";
import API from "../api/api";

const STATUS_BADGE = {
  pending: "bg-yellow-100 text-yellow-700",
  active:  "bg-green-100  text-green-700",
  closed:  "bg-gray-100   text-gray-500",
};

function Dashboard() {
  const { user } = useAuth();
  const [listings,          setListings]          = useState([]);
  const [receivedInterests, setReceivedInterests] = useState([]);
  const [sentInterests,     setSentInterests]     = useState([]);
  const [loading,           setLoading]           = useState(true);
  const [tab,               setTab]               = useState("listings");
  const { toast, showToast, hideToast } = useToast();

  useEffect(() => {
    Promise.all([
      API.get("/listings/mine"),
      API.get("/interests/received"),
      API.get("/interests/sent"),
    ])
      .then(([l, r, s]) => {
        setListings(l.data);
        setReceivedInterests(r.data);
        setSentInterests(s.data);
      })
      .catch(() => showToast("Could not load dashboard data.", "error"))
      .finally(() => setLoading(false));
  }, []);

  async function handleDelete(id) {
    if (!window.confirm("Delete this listing?")) return;
    try {
      await API.delete(`/listings/${id}`);
      setListings((prev) => prev.filter((l) => l.id !== id));
      showToast("Listing deleted.");
    } catch {
      showToast("Failed to delete listing.", "error");
    }
  }

  async function handleClose(id) {
    if (!window.confirm("Mark this listing as closed?")) return;
    try {
      const res = await API.patch(`/listings/${id}/close`);
      setListings((prev) => prev.map((l) => (l.id === id ? res.data : l)));
      showToast("Listing marked as closed.");
    } catch {
      showToast("Failed to close listing.", "error");
    }
  }

  const pendingCount = listings.filter((l) => l.status === "pending").length;

  return (
    <div className="min-h-screen bg-green-50 py-10 px-4">
      {toast && <Toast message={toast.message} type={toast.type} onClose={hideToast} />}

      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="flex justify-between items-center mb-6">
          <div>
            <h1 className="text-3xl font-bold text-green-700">My Dashboard</h1>
            <p className="text-gray-500 text-sm mt-1">Welcome back, {user?.company}</p>
          </div>
          <Link
            to="/upload"
            className="bg-green-600 hover:bg-green-700 text-white px-5 py-2 rounded-lg font-medium transition"
          >
            + New Listing
          </Link>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
          <div className="bg-white rounded-xl shadow p-5">
            <p className="text-gray-500 text-sm">Total Listings</p>
            <p className="text-4xl font-bold text-green-700 mt-1">{listings.length}</p>
          </div>
          <div className="bg-white rounded-xl shadow p-5">
            <p className="text-gray-500 text-sm">Pending Approval</p>
            <p className="text-4xl font-bold text-yellow-500 mt-1">{pendingCount}</p>
          </div>
          <div className="bg-white rounded-xl shadow p-5">
            <p className="text-gray-500 text-sm">Interests Received</p>
            <p className="text-4xl font-bold text-blue-600 mt-1">{receivedInterests.length}</p>
          </div>
          <div className="bg-white rounded-xl shadow p-5">
            <p className="text-gray-500 text-sm">Interests Sent</p>
            <p className="text-4xl font-bold text-purple-600 mt-1">{sentInterests.length}</p>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-2 mb-5">
          {["listings", "received", "sent"].map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`px-4 py-2 rounded-lg text-sm font-medium capitalize transition ${
                tab === t ? "bg-green-600 text-white" : "bg-white text-gray-600 hover:bg-gray-100"
              }`}
            >
              {t === "received" ? "Interests Received" : t === "sent" ? "Interests Sent" : "My Listings"}
            </button>
          ))}
        </div>

        {loading && <p className="text-gray-400 text-center py-10">Loading…</p>}

        {/* ── My Listings ── */}
        {!loading && tab === "listings" && (
          <>
            {listings.length === 0 ? (
              <div className="bg-white rounded-xl shadow p-10 text-center text-gray-400">
                <p className="text-lg mb-3">No listings yet.</p>
                <Link to="/upload" className="text-green-600 font-medium hover:underline">Post your first listing →</Link>
              </div>
            ) : (
              <div className="flex flex-col gap-4">
                {listings.map((l) => (
                  <div key={l.id} className="bg-white rounded-xl shadow p-5 flex justify-between items-start">
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <h3 className="font-semibold text-gray-800">{l.title}</h3>
                        <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${STATUS_BADGE[l.status]}`}>
                          {l.status}
                        </span>
                      </div>
                      <p className="text-sm text-gray-500">📦 {l.quantity} {l.unit} · 📍 {l.location}</p>
                      {l.description && <p className="text-sm text-gray-400 mt-1">{l.description}</p>}
                      {l.status === "pending" && (
                        <p className="text-xs text-yellow-600 mt-1">⏳ Awaiting admin approval before it appears in the marketplace.</p>
                      )}
                      <p className="text-xs text-gray-300 mt-2">Posted {new Date(l.created_at).toLocaleDateString()}</p>
                    </div>
                    <div className="flex flex-col gap-2 ml-4 shrink-0">
                      {l.status === "active" && (
                        <button onClick={() => handleClose(l.id)} className="text-sm text-gray-500 hover:text-gray-700 font-medium">
                          Mark Closed
                        </button>
                      )}
                      <button onClick={() => handleDelete(l.id)} className="text-sm text-red-400 hover:text-red-600 font-medium">
                        Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </>
        )}

        {/* ── Interests Received ── */}
        {!loading && tab === "received" && (
          <div className="flex flex-col gap-4">
            {receivedInterests.length === 0 ? (
              <div className="bg-white rounded-xl shadow p-10 text-center text-gray-400">No one has expressed interest yet.</div>
            ) : (
              receivedInterests.map((i) => (
                <div key={i.id} className="bg-white rounded-xl shadow p-5">
                  <div className="flex justify-between items-start">
                    <div>
                      <p className="font-semibold text-gray-800">{i.buyer.company}</p>
                      <p className="text-sm text-gray-500">{i.buyer.email}</p>
                    </div>
                    <span className="text-xs text-gray-400">{new Date(i.created_at).toLocaleDateString()}</span>
                  </div>
                  <p className="text-sm text-gray-600 mt-2 border-t pt-2">
                    <span className="font-medium">Listing:</span> {i.listing.title}
                  </p>
                  {i.message && (
                    <p className="text-sm text-gray-500 mt-1">
                      <span className="font-medium">Message:</span> {i.message}
                    </p>
                  )}
                </div>
              ))
            )}
          </div>
        )}

        {/* ── Interests Sent ── */}
        {!loading && tab === "sent" && (
          <div className="flex flex-col gap-4">
            {sentInterests.length === 0 ? (
              <div className="bg-white rounded-xl shadow p-10 text-center text-gray-400">
                You haven't expressed interest in any listing yet.{" "}
                <Link to="/marketplace" className="text-green-600 hover:underline">Browse marketplace →</Link>
              </div>
            ) : (
              sentInterests.map((i) => (
                <div key={i.id} className="bg-white rounded-xl shadow p-5">
                  <div className="flex justify-between items-start">
                    <p className="font-semibold text-gray-800">{i.listing.title}</p>
                    <span className="text-xs text-gray-400">{new Date(i.created_at).toLocaleDateString()}</span>
                  </div>
                  <p className="text-sm text-gray-500 mt-1">by {i.listing.owner.company} · 📍 {i.listing.location}</p>
                  {i.message && (
                    <p className="text-sm text-gray-500 mt-2 border-t pt-2">
                      <span className="font-medium">Your message:</span> {i.message}
                    </p>
                  )}
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default Dashboard;
