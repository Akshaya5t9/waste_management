import { useState } from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "../../lib/AuthContext";
import { listUsers, setVerified, setSuspended, platformUserStats } from "../../lib/auth";
import { getListingsByOwner } from "../../lib/store";
import { getDealsForUser } from "../../lib/deals";
import { ShieldCheck, ShieldOff, BadgeCheck, Ban } from "lucide-react";

export default function AdminUsers() {
  const { user } = useAuth();
  const [users, setUsers] = useState(listUsers());
  const stats = platformUserStats();

  if (user.role !== "admin") return <Navigate to="/dashboard" replace />;

  function refresh() {
    setUsers(listUsers());
  }

  return (
    <div>
      <div className="grid grid-cols-2 gap-4 md:grid-cols-5">
        <Stat label="Total Users" value={stats.total} />
        <Stat label="Sellers" value={stats.sellers} accent="text-accent" />
        <Stat label="Buyers" value={stats.buyers} accent="text-teal" />
        <Stat label="Verified" value={stats.verified} accent="text-teal" />
        <Stat label="Suspended" value={stats.suspended} accent="text-red" />
      </div>

      <div className="mt-8 space-y-3">
        {users.map((u) => {
          const listingsCount = getListingsByOwner(u.id).length;
          const dealsCount = getDealsForUser(u.id).length;
          return (
            <div key={u.id} className="card flex flex-wrap items-center justify-between gap-4 p-4">
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-panel2 text-sm font-bold text-accent">
                  {u.companyName?.[0]?.toUpperCase() || "U"}
                </span>
                <div>
                  <div className="disp text-sm font-semibold text-bone">{u.companyName}</div>
                  <div className="text-xs text-bone2">
                    {u.email} · {u.role} · {listingsCount} listing{listingsCount === 1 ? "" : "s"} · {dealsCount} deal{dealsCount === 1 ? "" : "s"}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2">
                {u.verified && (
                  <span className="label flex items-center gap-1 rounded-full border border-teal px-2.5 py-1 text-[9px] text-teal">
                    <BadgeCheck size={11} /> Verified
                  </span>
                )}
                {u.suspended && (
                  <span className="label flex items-center gap-1 rounded-full border border-red px-2.5 py-1 text-[9px] text-red">
                    <Ban size={11} /> Suspended
                  </span>
                )}
                {u.role !== "admin" && (
                  <>
                    <button
                      onClick={() => {
                        setVerified(u.id, !u.verified);
                        refresh();
                      }}
                      className="label flex items-center gap-1 rounded-md border border-rule px-2.5 py-1.5 text-[9px] text-bone2 hover:border-teal hover:text-teal"
                    >
                      <ShieldCheck size={11} /> {u.verified ? "Unverify" : "Verify"}
                    </button>
                    <button
                      onClick={() => {
                        setSuspended(u.id, !u.suspended);
                        refresh();
                      }}
                      className="label flex items-center gap-1 rounded-md border border-rule px-2.5 py-1.5 text-[9px] text-bone2 hover:border-red hover:text-red"
                    >
                      <ShieldOff size={11} /> {u.suspended ? "Reinstate" : "Suspend"}
                    </button>
                  </>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function Stat({ label, value, accent = "text-bone" }) {
  return (
    <div className="card p-4">
      <div className="label text-[10px] text-bone2">{label}</div>
      <div className={`disp mt-1 text-2xl font-bold ${accent}`}>{value}</div>
    </div>
  );
}
