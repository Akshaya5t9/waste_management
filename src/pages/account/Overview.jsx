import { useMemo } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../../lib/AuthContext";
import { getListingsByOwner, getListings, dashboardMetrics } from "../../lib/store";
import { getDealsForUser, getAllDeals } from "../../lib/deals";
import { getAllComplaints } from "../../lib/complaints";
import { platformUserStats } from "../../lib/auth";
import { WASTE_CATEGORIES, calcImpact } from "../../lib/aiEngine";
import CountUp from "../../components/CountUp";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
} from "recharts";

const PIE_COLORS = ["#1E9150", "#0E8F7C", "#A8760C", "#C1352F", "#8CA084", "#DCEAD5"];

export default function Overview() {
  const { user } = useAuth();
  const isAdmin = user.role === "admin";
  const isBuyerOnly = user.role === "buyer";

  const myListings = getListingsByOwner(user.id);
  const myDeals = getDealsForUser(user.id);
  const activeDeals = myDeals.filter((d) => !["completed", "cancelled"].includes(d.status));
  const completedDeals = myDeals.filter((d) => d.status === "completed");

  const metrics = dashboardMetrics();
  const listings = getListings();
  const userStats = isAdmin ? platformUserStats() : null;
  const openTickets = isAdmin ? getAllComplaints().filter((c) => c.status !== "Resolved").length : 0;
  const allDealsCount = isAdmin ? getAllDeals().length : 0;

  const byCategory = useMemo(() => {
    const map = {};
    listings.forEach((l) => {
      const label = WASTE_CATEGORIES[l.categoryKey]?.label || "Other";
      map[label] = (map[label] || 0) + Number(l.quantityKg || 0);
    });
    return Object.entries(map).map(([name, kg]) => ({ name, kg }));
  }, [listings]);

  const totalImpact = useMemo(() => {
    return listings.reduce(
      (acc, l) => {
        const imp = calcImpact(l.categoryKey, Number(l.quantityKg || 0));
        acc.co2 += imp.co2Kg;
        acc.water += imp.waterL;
        return acc;
      },
      { co2: 0, water: 0 }
    );
  }, [listings]);

  return (
    <div>
      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        {isAdmin ? (
          <>
            <MetricCard label="Total Users" value={userStats.total} to="/dashboard/users" />
            <MetricCard label="Listings Live" value={metrics.totalListings} to="/dashboard/listings" accent="text-accent" />
            <MetricCard label="Deals Platform-wide" value={allDealsCount} to="/dashboard/deals" accent="text-teal" />
            <MetricCard label="Open Tickets" value={openTickets} to="/dashboard/complaints" accent="text-gold" />
          </>
        ) : (
          <>
            {!isBuyerOnly && <MetricCard label="My Listings" value={myListings.length} to="/dashboard/listings" />}
            <MetricCard label="Active Deals" value={activeDeals.length} to="/dashboard/deals" accent="text-gold" />
            <MetricCard label="Completed Deals" value={completedDeals.length} to="/dashboard/deals" accent="text-teal" />
            <MetricCard label="Platform Lots Listed" value={metrics.totalListings} accent="text-accent" />
            {isBuyerOnly && (
              <MetricCard label="Browse the Manifest" value="→" to="/marketplace" accent="text-accent" />
            )}
          </>
        )}
      </div>

      <div className="mt-10 grid gap-6 lg:grid-cols-5">
        <div className="card p-5 lg:col-span-3">
          <div className="label text-[10px] text-bone2">Listed volume across the marketplace (kg)</div>
          <div className="mt-4 h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={byCategory} margin={{ left: -20 }}>
                <CartesianGrid stroke="#D3E0CC" strokeDasharray="3 3" vertical={false} />
                <XAxis
                  dataKey="name"
                  tick={{ fill: "#57694F", fontSize: 10 }}
                  axisLine={{ stroke: "#D3E0CC" }}
                  tickLine={false}
                  interval={0}
                  angle={-20}
                  textAnchor="end"
                  height={60}
                />
                <YAxis tick={{ fill: "#57694F", fontSize: 10 }} axisLine={{ stroke: "#D3E0CC" }} tickLine={false} />
                <Tooltip
                  contentStyle={{ background: "#FFFFFF", border: "1px solid #D3E0CC", fontSize: 12, color: "#132018" }}
                  cursor={{ fill: "rgba(30,145,80,0.08)" }}
                />
                <Bar dataKey="kg" fill="#1E9150" radius={[3, 3, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card p-5 lg:col-span-2">
          <div className="label text-[10px] text-bone2">Category mix</div>
          <div className="mt-4 h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={byCategory} dataKey="kg" nameKey="name" innerRadius={45} outerRadius={80} paddingAngle={2}>
                  {byCategory.map((_, i) => (
                    <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ background: "#FFFFFF", border: "1px solid #D3E0CC", fontSize: 12, color: "#132018" }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        <div className="rounded-lg border border-rule bg-panel2 p-5">
          <div className="label text-[10px] text-bone2">Platform-wide CO₂ avoided</div>
          <div className="disp mt-1 text-2xl font-bold text-teal">
            <CountUp value={Math.round(totalImpact.co2)} /> kg
          </div>
        </div>
        <div className="rounded-lg border border-rule bg-panel2 p-5">
          <div className="label text-[10px] text-bone2">Platform-wide water saved</div>
          <div className="disp mt-1 text-2xl font-bold text-teal">
            <CountUp value={Math.round(totalImpact.water)} /> L
          </div>
        </div>
      </div>

      {!isAdmin && activeDeals.length > 0 && (
        <div className="mt-10">
          <div className="label mb-3 text-[10px] text-bone2">Needs your attention</div>
          <div className="space-y-2">
            {activeDeals.slice(0, 3).map((d) => (
              <Link
                key={d.id}
                to={`/listing/${d.listingId}`}
                className="flex items-center justify-between rounded-lg border border-rule bg-panel px-4 py-3 text-sm hover:border-accent"
              >
                <span className="text-bone">
                  {d.status === "negotiating" ? "Negotiation in progress" : d.status === "agreed" ? "Choose a pickup option" : "Pickup in progress"}
                </span>
                <span className="label text-[10px] text-accent">Open →</span>
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function MetricCard({ label, value, accent = "text-bone", to }) {
  const content = (
    <div className="card p-4 transition-transform hover:-translate-y-0.5 hover:border-accent/60">
      <div className="label text-[10px] text-bone2">{label}</div>
      <div className={`disp mt-1 text-2xl font-bold ${accent}`}>
        {typeof value === "number" ? <CountUp value={value} /> : value}
      </div>
    </div>
  );
  return to ? <Link to={to}>{content}</Link> : content;
}
