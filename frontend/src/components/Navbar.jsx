import { Link, useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate  = useNavigate();
  const location  = useLocation();

  function handleLogout() {
    logout();
    navigate("/");
  }

  function active(path) {
    return location.pathname === path
      ? "text-white font-semibold underline underline-offset-4"
      : "text-green-100 hover:text-white transition";
  }

  return (
    <nav className="bg-green-700 text-white shadow-lg sticky top-0 z-40">
      <div className="max-w-7xl mx-auto px-6 py-4 flex justify-between items-center">

        <Link to="/" className="text-xl font-extrabold tracking-tight flex items-center gap-2">
          ♻ AI Waste Exchange
        </Link>

        <div className="flex items-center gap-6 text-sm">
          <Link to="/"            className={active("/")}>Home</Link>
          <Link to="/marketplace" className={active("/marketplace")}>Marketplace</Link>
          <Link to="/about"       className={active("/about")}>About</Link>

          {user ? (
            <>
              <Link to="/upload"    className={active("/upload")}>Upload</Link>
              <Link to="/dashboard" className={active("/dashboard")}>Dashboard</Link>
              {user.is_admin && (
                <Link to="/admin" className="text-yellow-200 hover:text-yellow-100 transition font-medium">
                  ⚙ Admin
                </Link>
              )}
              <button
                onClick={handleLogout}
                className="bg-white text-green-700 px-4 py-1.5 rounded-lg font-semibold hover:bg-green-100 transition"
              >
                Log Out
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className={active("/login")}>Login</Link>
              <Link
                to="/register"
                className="bg-white text-green-700 px-4 py-1.5 rounded-lg font-semibold hover:bg-green-100 transition"
              >
                Register
              </Link>
            </>
          )}
        </div>

      </div>
    </nav>
  );
}
