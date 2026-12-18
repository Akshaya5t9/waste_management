import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import Toast from "../components/Toast";
import { useToast } from "../hooks/useToast";
import API from "../api/api";

const STATUS_BADGE = {
  pending: "bg-yellow-100 text-yellow-700",
  active:  "bg-green-100  text-green-700",
  closed:  "bg-gray-100   text-gray-500",
};

function StatCard({ label, value, color = "text-green-700" }) {
  return (
    <div className="bg-white rounded-xl shadow p-5">
      <p className="text-gray-500 text-sm">{label}</p>
      <p className={`text-4xl font-bold mt-1 ${color}`}>{value}</p>
    </div>
  );
}

function AdminPanel() {
  const { user } = useAuth();
  const navigate  = useNavigate();
  const { toast, showToast, hideToast } = useToast();

  const [tab,      setTab]      = useState("listings");
  const [stats,    setStats]    = useState(null);
  const [users,    setUsers]    = useState([]);
  const [listings, setListings] = useState([]);
  const [loading,  setLoading]  = useState(true);

  // redirect non-admins
  useEffect(() => {
    if (user && !user.is_admin) navigate("/dashboard");
  }, [user]);

  useEffect(() => {
    Promise.all([
      API.get("/admin/stats"),
      API.get("/admin/users"),
      API.get("/admin/listings"),
    ])
      .then(([s, u, l]) => {
        setStats(s.data);
        setUsers(u.data);
        setListings(l.data);
      })
      .catch(() => showToast("Failed to load admin data.", "error"))
      .finally(() => setLoading(false));
  }, []);

  async function approveListing(id) {
    try {
      const res = await API.patch(`/admin/listings/${id}/approve`);
      setListings((prev) => prev.map((l) => (l.id === id ? res.data : l)));
      setStats((s) => ({ ...s, pending_listings: s.pending_listings - 1, active_listings: s.active_listings + 1 }));
      showToast("Listing approved.");
    } catch {
      showToast("Failed to approve listing.", "error");
    }
  }

  async function deleteListing(id) {
    if (!window.confirm("Delete this listing permanently?")) return;
    try {
      await API.delete(`/admin/listings/${id}`);
      setListings((prev) => prev.filter((l) => l.id !== id));
      setStats((s) => ({ ...s, total_listings: s.total_listings - 1 }));
      showToast("Listing deleted.");
    } catch {
      showToast("Failed to delete listing.", "error");
    }
  }

  async function toggleUser(id) {
    try {
      const res = await API.patch(`/admin/users/${id}/toggle-active`);
      setUsers((prev) => prev.map((u) => (u.id === id ? { ...u, is_active: res.data.is_active } : u)));
      showToast(res.data.is_active ? "User reactivated." : "User deactivated.");
    } catch (err) {
      showToast(err.response?.data?.detail || "Failed to update user.", "error");
    }
  }

  if (loading) return <div className="min-h-screen flex items-center justify-center text-gray-400">Loading…</div>;

  return (
    <div className="min-h-screen bg-gray-50 py-10 px-4">
      {toast && <Toast message={toast.message} type={toast.type} onClose={hideToast} />}

      <div className="max-w-6xl mx-auto">
        <h1 className="text-3xl font-bold text-gray-800 mb-1">Admin Panel</h1>
        <p className="text-gray-500 text-sm mb-8">Platform overview and moderation tools.</p>

        {/* Stats */}
        {stats && (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4 mb-8">
            <StatCard label="Users"           value={stats.total_users} />
            <StatCard label="Total Listings"  value={stats.total_listings} />
            <StatCard label="Pending"         value={stats.pending_listings}  color="text-yellow-600" />
            <StatCard label="Active"          value={stats.active_listings}   color="text-green-600" />
            <StatCard label="Closed"          value={stats.closed_listings}   color="text-gray-500" />
            <StatCard label="Interests"       value={stats.total_interests}   color="text-blue-600" />
          </div>
        )}

        {/* Tabs */}
        <div className="flex gap-2 mb-6">
          {["listings", "users"].map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`px-5 py-2 rounded-lg font-medium capitalize transition ${
                tab === t ? "bg-green-600 text-white" : "bg-white text-gray-600 hover:bg-gray-100"
              }`}
            >
              {t}
            </button>
          ))}
        </div>

        {/* ── Listings tab ── */}
        {tab === "listings" && (
          <div className="bg-white rounded-xl shadow overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-gray-100 text-gray-600 text-left">
                <tr>
                  <th className="px-4 py-3">Title</th>
                  <th className="px-4 py-3">Company</th>
                  <th className="px-4 py-3">Type</th>
                  <th className="px-4 py-3">Location</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Actions</th>
                </tr>
              </thead>
              <tbody>
                {listings.map((l) => (
                  <tr key={l.id} className="border-t hover:bg-gray-50">
                    <td className="px-4 py-3 font-medium">{l.title}</td>
                    <td className="px-4 py-3 text-gray-500">{l.owner.company}</td>
                    <td className="px-4 py-3 text-gray-500">{l.waste_type}</td>
                    <td className="px-4 py-3 text-gray-500">{l.location}</td>
                    <td className="px-4 py-3">
                      <span className={`text-xs font-medium px-2 py-1 rounded-full ${STATUS_BADGE[l.status]}`}>
                        {l.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 flex gap-2">
                      {l.status === "pending" && (
                        <button
                          onClick={() => approveListing(l.id)}
                          className="text-green-600 hover:text-green-800 font-medium"
                        >
                          Approve
                        </button>
                      )}
                      <button
                        onClick={() => deleteListing(l.id)}
                        className="text-red-400 hover:text-red-600 font-medium"
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
                {listings.length === 0 && (
                  <tr><td colSpan={6} className="text-center py-10 text-gray-400">No listings.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        )}

        {/* ── Users tab ── */}
        {tab === "users" && (
          <div className="bg-white rounded-xl shadow overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-gray-100 text-gray-600 text-left">
                <tr>
                  <th className="px-4 py-3">Company</th>
                  <th className="px-4 py-3">Email</th>
                  <th className="px-4 py-3">Listings</th>
                  <th className="px-4 py-3">Role</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Action</th>
                </tr>
              </thead>
              <tbody>
                {users.map((u) => (
                  <tr key={u.id} className="border-t hover:bg-gray-50">
                    <td className="px-4 py-3 font-medium">{u.company}</td>
                    <td className="px-4 py-3 text-gray-500">{u.email}</td>
                    <td className="px-4 py-3 text-gray-500">{u.listing_count}</td>
                    <td className="px-4 py-3">
                      {u.is_admin
                        ? <span className="text-xs bg-purple-100 text-purple-700 px-2 py-1 rounded-full font-medium">Admin</span>
                        : <span className="text-xs bg-gray-100 text-gray-500 px-2 py-1 rounded-full">User</span>}
                    </td>
                    <td className="px-4 py-3">
                      <span className={`text-xs font-medium px-2 py-1 rounded-full ${u.is_active ? "bg-green-100 text-green-700" : "bg-red-100 text-red-500"}`}>
                        {u.is_active ? "Active" : "Banned"}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      {!u.is_admin && (
                        <button
                          onClick={() => toggleUser(u.id)}
                          className={`text-sm font-medium ${u.is_active ? "text-red-400 hover:text-red-600" : "text-green-600 hover:text-green-800"}`}
                        >
                          {u.is_active ? "Ban" : "Reactivate"}
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

export default AdminPanel;
