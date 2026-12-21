import { Link } from "react-router-dom";
import { useEffect, useState } from "react";
import { WASTE_TYPES } from "../utils/wasteTypes";
import API, { API_URL_ERROR, API_URL_MISSING } from "../api/api";

const STEPS = [
  { num: "01", title: "Register your company",  desc: "Create a free account in under a minute. All you need is your company name and email.", icon: "🏢" },
  { num: "02", title: "List your waste",         desc: "Describe your surplus material in 3 steps — type, details, and category-specific info. Submit for a quick review.", icon: "📋" },
  { num: "03", title: "Connect & exchange",      desc: "Interested buyers contact you directly through the platform. Close the listing once the material is collected.", icon: "🤝" },
];

const BENEFITS = [
  { icon: "💰", title: "Cut disposal costs",     desc: "Turn waste you'd pay to remove into a resource someone else will collect — sometimes for free." },
  { icon: "🌍", title: "Reduce landfill impact", desc: "Every successful exchange keeps material out of landfill and reduces your operation's carbon footprint." },
  { icon: "🔗", title: "Build supply networks",  desc: "Discover local companies with complementary material needs and form lasting supply partnerships." },
  { icon: "📊", title: "Track everything",       desc: "Your dashboard shows all listings, interests received, and connections made in one place." },
];

function CategoryCard({ wt, count }) {
  const slug = wt.label.toLowerCase().replace(/ & /g, "-").replace(/ /g, "-");
  return (
    <Link
      to={`/category/${slug}`}
      className={`relative flex flex-col items-center gap-3 p-5 rounded-2xl font-medium text-sm text-center hover:scale-105 transition-transform cursor-pointer shadow-sm ${wt.color}`}
    >
      <span className="text-4xl">{wt.icon}</span>
      <span className="font-semibold">{wt.label}</span>
      {count !== undefined && (
        <span className="text-xs opacity-70 font-normal">{count} listing{count !== 1 ? "s" : ""}</span>
      )}
    </Link>
  );
}

export default function Home() {
  const [stats,  setStats]  = useState({ listings: "—", companies: "—" });
  const [counts, setCounts] = useState({});
  const [apiError, setApiError] = useState("");

  useEffect(() => {
    API.get("/listings")
      .then((res) => {
        const listings  = res.data;
        const companies = new Set(listings.map((l) => l.owner_id)).size;
        setStats({ listings: listings.length, companies });
      })
      .catch(() => setApiError(
        API_URL_MISSING
          ? API_URL_ERROR
          : "Could not load live marketplace data. Check that the backend is deployed and reachable.",
      ));

    API.get("/listings/counts")
      .then((res) => setCounts(res.data))
      .catch(() => setApiError(
        API_URL_MISSING
          ? API_URL_ERROR
          : "Could not load live marketplace data. Check that the backend is deployed and reachable.",
      ));
  }, []);

  return (
    <div className="min-h-screen bg-white">

      {/* ── Hero ── */}
      <section className="relative overflow-hidden bg-gradient-to-br from-green-800 via-green-700 to-emerald-500 text-white">
        {/* decorative circles */}
        <div className="absolute -top-24 -right-24 w-96 h-96 bg-white/5 rounded-full" />
        <div className="absolute -bottom-16 -left-16 w-72 h-72 bg-white/5 rounded-full" />

        <div className="relative max-w-5xl mx-auto px-6 py-28 text-center">
          <span className="inline-block bg-white/15 backdrop-blur-sm text-white text-sm font-semibold px-5 py-2 rounded-full mb-6 border border-white/20">
            ♻️ Industrial Waste Exchange Platform
          </span>
          <h1 className="text-5xl sm:text-6xl font-extrabold leading-tight mb-6">
            One company's waste is<br />
            <span className="text-yellow-300">another's raw material.</span>
          </h1>
          <p className="text-lg text-green-100 max-w-2xl mx-auto mb-10 leading-relaxed">
            AI Waste Exchange connects companies to buy, sell, and reuse industrial
            waste — cutting disposal costs, reducing landfill, and building a circular economy.
          </p>
          <div className="flex flex-wrap gap-4 justify-center">
            <Link to="/register"
              className="bg-white text-green-800 font-bold px-10 py-3.5 rounded-2xl hover:bg-green-50 transition shadow-xl text-base">
              Get Started Free
            </Link>
            <Link to="/marketplace"
              className="border-2 border-white/60 text-white font-bold px-10 py-3.5 rounded-2xl hover:bg-white/10 transition text-base">
              Browse Marketplace →
            </Link>
          </div>
        </div>
      </section>

      {apiError && (
        <div role="alert" className="bg-amber-50 border-b border-amber-200 px-4 py-3 text-center text-sm text-amber-900">
          {apiError}
        </div>
      )}

      {/* ── Stats strip ── */}
      <section className="bg-green-700 text-white">
        <div className="max-w-4xl mx-auto px-6 py-6 grid grid-cols-2 sm:grid-cols-4 gap-6 text-center">
          {[
            { value: stats.listings,  label: "Active Listings" },
            { value: stats.companies, label: "Companies" },
            { value: "10+",           label: "Waste Categories" },
            { value: "Free",          label: "To Join" },
          ].map((s) => (
            <div key={s.label}>
              <p className="text-3xl font-extrabold text-yellow-300">{s.value}</p>
              <p className="text-green-200 text-sm mt-0.5">{s.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── How it works ── */}
      <section className="max-w-5xl mx-auto px-6 py-20">
        <div className="text-center mb-14">
          <h2 className="text-3xl font-extrabold text-gray-800">How it works</h2>
          <p className="text-gray-500 mt-2">Three steps to turn your waste into value.</p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
          {STEPS.map((s) => (
            <div key={s.num} className="relative bg-gradient-to-br from-green-50 to-emerald-50 rounded-2xl p-7 border border-green-100">
              <span className="absolute top-5 right-5 text-green-200 font-black text-5xl leading-none select-none">{s.num}</span>
              <div className="text-4xl mb-4">{s.icon}</div>
              <h3 className="text-lg font-bold text-gray-800 mb-2">{s.title}</h3>
              <p className="text-gray-500 text-sm leading-relaxed">{s.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── Waste categories with live counts ── */}
      <section className="bg-gray-50 py-20">
        <div className="max-w-5xl mx-auto px-6">
          <div className="text-center mb-10">
            <h2 className="text-3xl font-extrabold text-gray-800">Browse by category</h2>
            <p className="text-gray-500 mt-2">Click any category to see all listings and category-specific details.</p>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-4">
            {WASTE_TYPES.map((w) => (
              <CategoryCard key={w.label} wt={w} count={counts[w.label] ?? 0} />
            ))}
          </div>
        </div>
      </section>

      {/* ── Benefits ── */}
      <section className="max-w-5xl mx-auto px-6 py-20">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-extrabold text-gray-800">Why use AI Waste Exchange?</h2>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          {BENEFITS.map((b) => (
            <div key={b.title} className="flex gap-4 p-6 bg-white rounded-2xl shadow-sm border border-gray-100 hover:shadow-md transition">
              <span className="text-3xl shrink-0">{b.icon}</span>
              <div>
                <h3 className="font-bold text-gray-800 mb-1">{b.title}</h3>
                <p className="text-gray-500 text-sm leading-relaxed">{b.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ── CTA banner ── */}
      <section className="bg-gradient-to-br from-green-700 to-emerald-600 text-white">
        <div className="max-w-3xl mx-auto px-6 py-16 text-center">
          <h2 className="text-3xl font-extrabold mb-3">Ready to reduce waste and costs?</h2>
          <p className="text-green-100 mb-8 text-lg">
            Join companies already exchanging waste on the platform. It's completely free to register.
          </p>
          <Link to="/register"
            className="bg-white text-green-700 font-bold px-12 py-3.5 rounded-2xl hover:bg-green-50 transition shadow-xl inline-block text-base">
            Create a Free Account →
          </Link>
        </div>
      </section>

    </div>
  );
}
