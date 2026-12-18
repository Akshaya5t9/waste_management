import { Link } from "react-router-dom";
import { WASTE_TYPES } from "../utils/wasteTypes";

const TIMELINE = [
  {
    icon: "🏭",
    title: "The problem",
    desc: "Every year, millions of tonnes of industrial waste end up in landfill simply because companies don't know who needs it. Metal offcuts, surplus chemicals, paper by-products — all discarded at a cost.",
  },
  {
    icon: "💡",
    title: "The idea",
    desc: "One company's production waste is often exactly the raw material another company is buying. The gap between them isn't availability — it's visibility.",
  },
  {
    icon: "🌐",
    title: "The platform",
    desc: "AI Waste Exchange is a marketplace that closes that gap. Companies list their surplus waste, others find it, and exchanges happen directly — reducing costs, landfill, and emissions for both sides.",
  },
];

const FAQS = [
  {
    q: "Is it free to use?",
    a: "Yes. Registering and listing waste is completely free. We don't charge for connections made through the platform.",
  },
  {
    q: "Who can register?",
    a: "Any company, manufacturer, or industrial business that produces or needs surplus waste materials. Individual sellers are not supported at this time.",
  },
  {
    q: "How does the approval process work?",
    a: "After you submit a listing, our admin team reviews it within 24 hours to ensure it meets platform guidelines. Once approved, it appears live in the marketplace.",
  },
  {
    q: "How do two companies actually connect?",
    a: "A buyer clicks 'I'm Interested' on a listing and can send an optional message. The seller receives the buyer's company name and email on their dashboard and can reply directly.",
  },
  {
    q: "What waste types are supported?",
    a: "We currently support 10 categories: Metal Scrap, Plastic Waste, Paper & Cardboard, Chemical Waste, Electronic Waste, Organic Waste, Glass, Textile Waste, Wood Waste, and Other.",
  },
  {
    q: "Can I close a listing once the waste is taken?",
    a: "Yes. From your dashboard you can mark any active listing as Closed, which removes it from the marketplace while keeping your history intact.",
  },
];

function FAQItem({ q, a }) {
  return (
    <div className="border-b border-gray-100 py-5">
      <p className="font-semibold text-gray-800 mb-2">{q}</p>
      <p className="text-gray-500 text-sm leading-relaxed">{a}</p>
    </div>
  );
}

export default function About() {
  return (
    <div className="min-h-screen bg-white">

      {/* ── Header ── */}
      <section className="bg-gradient-to-br from-green-700 to-emerald-600 text-white">
        <div className="max-w-3xl mx-auto px-6 py-20 text-center">
          <h1 className="text-4xl sm:text-5xl font-extrabold mb-4">About AI Waste Exchange</h1>
          <p className="text-green-100 text-lg leading-relaxed">
            We're building the infrastructure for a circular industrial economy —
            starting with making waste visible to the people who need it.
          </p>
        </div>
      </section>

      {/* ── Story ── */}
      <section className="max-w-4xl mx-auto px-6 py-20">
        <h2 className="text-2xl font-bold text-gray-800 mb-10 text-center">Our story</h2>
        <div className="flex flex-col gap-0">
          {TIMELINE.map((item, i) => (
            <div key={i} className="flex gap-6 relative">
              {/* vertical line */}
              {i < TIMELINE.length - 1 && (
                <div className="absolute left-6 top-14 bottom-0 w-0.5 bg-green-100" />
              )}
              <div className="shrink-0 w-12 h-12 rounded-full bg-green-100 flex items-center justify-center text-2xl z-10">
                {item.icon}
              </div>
              <div className="pb-10">
                <h3 className="font-bold text-gray-800 text-lg mb-2">{item.title}</h3>
                <p className="text-gray-500 leading-relaxed">{item.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ── Waste categories ── */}
      <section className="bg-green-50 py-16">
        <div className="max-w-4xl mx-auto px-6">
          <h2 className="text-2xl font-bold text-gray-800 mb-2 text-center">What we handle</h2>
          <p className="text-center text-gray-500 mb-8 text-sm">10 waste categories, all in one place.</p>
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
            {WASTE_TYPES.map((w) => (
              <div
                key={w.label}
                className={`flex flex-col items-center gap-2 p-4 rounded-xl font-medium text-sm text-center ${w.color}`}
              >
                <span className="text-2xl">{w.icon}</span>
                {w.label}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── How it works ── */}
      <section className="max-w-3xl mx-auto px-6 py-20">
        <h2 className="text-2xl font-bold text-gray-800 mb-10 text-center">How it works, step by step</h2>

        {[
          ["Register", "Create a free company account with your name and email. No subscription, no credit card."],
          ["List your waste", "Fill in a short form describing the material, quantity, unit, and location. Submit for review."],
          ["Get approved", "Our admin reviews your listing within 24 hours and publishes it to the marketplace."],
          ["Buyers find you", "Companies browsing the marketplace see your listing. They can filter by waste type and search by location."],
          ["Connect directly", "An interested buyer clicks 'I'm Interested' and you receive their company and email on your dashboard."],
          ["Exchange", "You and the buyer coordinate directly. Mark the listing as Closed once the waste is collected."],
        ].map(([title, desc], i) => (
          <div key={i} className="flex gap-5 mb-8">
            <div className="shrink-0 w-9 h-9 rounded-full bg-green-600 text-white font-bold text-sm flex items-center justify-center">
              {i + 1}
            </div>
            <div>
              <p className="font-semibold text-gray-800">{title}</p>
              <p className="text-gray-500 text-sm mt-0.5 leading-relaxed">{desc}</p>
            </div>
          </div>
        ))}
      </section>

      {/* ── FAQ ── */}
      <section className="bg-gray-50 py-16">
        <div className="max-w-2xl mx-auto px-6">
          <h2 className="text-2xl font-bold text-gray-800 mb-8 text-center">Frequently asked questions</h2>
          {FAQS.map((f) => <FAQItem key={f.q} {...f} />)}
        </div>
      </section>

      {/* ── CTA ── */}
      <section className="max-w-2xl mx-auto px-6 py-16 text-center">
        <h2 className="text-2xl font-bold text-gray-800 mb-3">Ready to get started?</h2>
        <p className="text-gray-500 mb-8">Join companies already exchanging waste on the platform.</p>
        <div className="flex gap-4 justify-center flex-wrap">
          <Link
            to="/register"
            className="bg-green-600 hover:bg-green-700 text-white font-bold px-8 py-3 rounded-xl transition"
          >
            Register your company
          </Link>
          <Link
            to="/marketplace"
            className="border-2 border-green-600 text-green-600 hover:bg-green-50 font-bold px-8 py-3 rounded-xl transition"
          >
            Browse marketplace
          </Link>
        </div>
      </section>

    </div>
  );
}
