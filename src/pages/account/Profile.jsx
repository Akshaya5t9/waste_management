import { useState } from "react";
import { useAuth } from "../../lib/AuthContext";
import StarRating from "../../components/StarRating";
import { getListingsByOwner } from "../../lib/store";
import { getDealsForUser } from "../../lib/deals";

export default function Profile() {
  const { user, updateProfile } = useAuth();
  const [bio, setBio] = useState(user.bio || "");
  const [saved, setSaved] = useState(false);

  const listings = getListingsByOwner(user.id);
  const deals = getDealsForUser(user.id);
  const completed = deals.filter((d) => d.status === "completed").length;

  function save(e) {
    e.preventDefault();
    updateProfile({ bio });
    setSaved(true);
    setTimeout(() => setSaved(false), 1800);
  }

  return (
    <div className="grid gap-6 md:grid-cols-5">
      <div className="card p-6 md:col-span-2">
        <div className="flex items-center gap-4">
          <span className="flex h-14 w-14 items-center justify-center rounded-full bg-accent text-lg font-bold text-ink">
            {user.companyName?.[0]?.toUpperCase() || "U"}
          </span>
          <div>
            <div className="disp text-lg font-bold text-bone">{user.companyName}</div>
            <StarRating value={user.rating} count={user.ratingCount} />
          </div>
        </div>

        <div className="label mt-6 space-y-3 text-[10px] text-bone2">
          <Row label="Contact" value={user.contactName} />
          <Row label="Email" value={user.email} />
          <Row label="Phone" value={user.phone || "Not set"} />
          <Row label="Location" value={user.location || "Not set"} />
          <Row label="Role" value={user.role === "both" ? "Buyer & Seller" : user.role} />
          <Row label="Verified" value={user.verified ? "Yes" : "Pending review"} />
          <Row label="Member since" value={new Date(user.createdAt).toLocaleDateString()} />
        </div>
      </div>

      <div className="md:col-span-3 space-y-6">
        <div className="grid grid-cols-3 gap-4">
          <MetricCard label="Listings" value={listings.length} />
          <MetricCard label="Deals" value={deals.length} />
          <MetricCard label="Completed" value={completed} accent="text-teal" />
        </div>

        <form onSubmit={save} className="card p-5">
          <span className="label text-[10px] text-bone2">Business bio</span>
          <textarea
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            rows={4}
            placeholder="What does your business produce or need? This shows on your listings."
            className="input mt-2 resize-none"
          />
          <div className="mt-3 flex items-center gap-3">
            <button type="submit" className="btn-primary">
              Save profile
            </button>
            {saved && <span className="text-xs text-teal">Saved</span>}
          </div>
        </form>
      </div>
    </div>
  );
}

function Row({ label, value }) {
  return (
    <div className="flex items-center justify-between border-t border-rule pt-3 first:border-0 first:pt-0">
      <span>{label}</span>
      <span className="text-bone normal-case tracking-normal">{value}</span>
    </div>
  );
}

function MetricCard({ label, value, accent = "text-bone" }) {
  return (
    <div className="card p-4 text-center">
      <div className={`disp text-2xl font-bold ${accent}`}>{value}</div>
      <div className="label mt-1 text-[9px] text-bone2">{label}</div>
    </div>
  );
}
