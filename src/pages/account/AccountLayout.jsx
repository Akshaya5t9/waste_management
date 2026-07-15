import { NavLink, Outlet } from "react-router-dom";
import { useAuth } from "../../lib/AuthContext";
import {
  LayoutGrid,
  Package,
  Handshake,
  UserRound,
  MessageSquareWarning,
  Settings as SettingsIcon,
  ShieldCheck,
} from "lucide-react";

function tabsFor(role) {
  if (role === "admin") {
    return [
      { to: "/dashboard", label: "Overview", icon: LayoutGrid, end: true },
      { to: "/dashboard/users", label: "Users", icon: UserRound },
      { to: "/dashboard/listings", label: "All Listings", icon: Package },
      { to: "/dashboard/deals", label: "All Deals", icon: Handshake },
      { to: "/dashboard/complaints", label: "Support Tickets", icon: MessageSquareWarning },
      { to: "/dashboard/settings", label: "Settings", icon: SettingsIcon },
    ];
  }
  const tabs = [{ to: "/dashboard", label: "Overview", icon: LayoutGrid, end: true }];
  if (role !== "buyer") tabs.push({ to: "/dashboard/listings", label: "My Listings", icon: Package });
  tabs.push(
    { to: "/dashboard/deals", label: "Deals & History", icon: Handshake },
    { to: "/dashboard/profile", label: "Profile", icon: UserRound },
    { to: "/dashboard/complaints", label: "Complaints", icon: MessageSquareWarning },
    { to: "/dashboard/settings", label: "Settings", icon: SettingsIcon }
  );
  return tabs;
}

const ROLE_STYLE = {
  seller: "border-accent text-accent",
  buyer: "border-teal text-teal",
  both: "border-gold text-gold",
  admin: "border-red text-red",
};

const ROLE_LABEL = {
  seller: "Seller",
  buyer: "Buyer",
  both: "Buyer & Seller",
  admin: "Platform Admin",
};

export default function AccountLayout() {
  const { user } = useAuth();
  const tabs = tabsFor(user?.role);

  return (
    <div className="mx-auto max-w-6xl px-5 py-12">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="label text-[10px] text-teal">Account</div>
          <h1 className="disp mt-1 text-2xl font-bold text-bone md:text-3xl">
            {user?.companyName || "Your account"}
          </h1>
        </div>
        <span className={`label flex items-center gap-1.5 rounded-full border px-3 py-1 text-[10px] ${ROLE_STYLE[user?.role] || "border-rule text-bone2"}`}>
          {user?.role === "admin" && <ShieldCheck size={12} />}
          {ROLE_LABEL[user?.role] || "Member"}
        </span>
      </div>

      <nav className="mt-6 flex gap-1 overflow-x-auto border-b border-rule">
        {tabs.map((t) => (
          <NavLink
            key={t.to}
            to={t.to}
            end={t.end}
            className={({ isActive }) =>
              `label flex items-center gap-1.5 whitespace-nowrap border-b-2 px-3 py-3 text-[10px] transition-colors ${
                isActive ? "border-accent text-accent" : "border-transparent text-bone2 hover:text-bone"
              }`
            }
          >
            <t.icon size={13} />
            {t.label}
          </NavLink>
        ))}
      </nav>

      <div className="mt-8">
        <Outlet />
      </div>
    </div>
  );
}
