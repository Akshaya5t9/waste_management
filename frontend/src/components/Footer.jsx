import { Link } from "react-router-dom";

export default function Footer() {
  return (
    <footer className="bg-green-900 text-green-100">
      <div className="max-w-6xl mx-auto px-6 py-12 grid grid-cols-1 sm:grid-cols-3 gap-10">

        {/* Brand */}
        <div>
          <p className="text-white font-extrabold text-xl mb-3">♻ AI Waste Exchange</p>
          <p className="text-sm text-green-300 leading-relaxed">
            A marketplace for companies to exchange industrial waste —
            reducing landfill, cutting costs, and building a circular economy.
          </p>
        </div>

        {/* Navigation */}
        <div>
          <p className="text-white font-semibold mb-3">Platform</p>
          <ul className="space-y-2 text-sm text-green-300">
            <li><Link to="/"            className="hover:text-white transition">Home</Link></li>
            <li><Link to="/marketplace" className="hover:text-white transition">Marketplace</Link></li>
            <li><Link to="/about"       className="hover:text-white transition">About</Link></li>
            <li><Link to="/register"    className="hover:text-white transition">Register</Link></li>
            <li><Link to="/login"       className="hover:text-white transition">Login</Link></li>
          </ul>
        </div>

        {/* Categories */}
        <div>
          <p className="text-white font-semibold mb-3">Waste Categories</p>
          <ul className="space-y-2 text-sm text-green-300 columns-2">
            {["Metal Scrap","Plastic Waste","Paper & Cardboard","Chemical Waste",
              "Electronic Waste","Organic Waste","Glass","Textile Waste","Wood Waste"].map((t) => (
              <li key={t}>
                <Link
                  to={`/marketplace?type=${encodeURIComponent(t)}`}
                  className="hover:text-white transition"
                >
                  {t}
                </Link>
              </li>
            ))}
          </ul>
        </div>

      </div>

      <div className="border-t border-green-800 py-4 text-center text-xs text-green-500">
        © {new Date().getFullYear()} AI Waste Exchange. Built to reduce industrial waste.
      </div>
    </footer>
  );
}
