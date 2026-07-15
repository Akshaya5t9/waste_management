import { useState } from "react";
import { useAuth } from "../../lib/AuthContext";
import { getDealsForUser } from "../../lib/deals";
import { getListing } from "../../lib/store";
import { getUserById } from "../../lib/auth";
import {
  getComplaintsForUser,
  getAllComplaints,
  fileComplaint,
  autoRespond,
  replyToComplaint,
  setComplaintStatus,
  COMPLAINT_CATEGORIES,
} from "../../lib/complaints";

export default function Complaints() {
  const { user } = useAuth();
  if (user.role === "admin") return <AdminComplaints />;
  return <MyComplaints userId={user.id} />;
}

function AdminComplaints() {
  const [complaints, setComplaints] = useState(getAllComplaints());
  const [replyDrafts, setReplyDrafts] = useState({});

  function refresh() {
    setComplaints(getAllComplaints());
  }

  function sendReply(id) {
    const text = (replyDrafts[id] || "").trim();
    if (!text) return;
    replyToComplaint(id, text, "In Review");
    setReplyDrafts((d) => ({ ...d, [id]: "" }));
    refresh();
  }

  function resolve(id) {
    setComplaintStatus(id, "Resolved");
    refresh();
  }

  return (
    <div className="max-w-3xl">
      <div className="label text-[10px] text-bone2">
        {complaints.length} ticket{complaints.length === 1 ? "" : "s"} platform-wide
      </div>

      {complaints.length === 0 ? (
        <div className="mt-6 rounded-lg border border-dashed border-rule p-10 text-center text-sm text-bone2">
          No support tickets filed yet.
        </div>
      ) : (
        <div className="mt-6 space-y-3">
          {complaints.map((c) => {
            const filer = getUserById(c.userId);
            return (
              <div key={c.id} className="card p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="disp text-sm font-semibold text-bone">{c.subject}</div>
                    <div className="label mt-0.5 text-[9px] text-bone2">
                      {filer?.companyName || "Unknown"} · {c.category} · {new Date(c.createdAt).toLocaleDateString()}
                    </div>
                  </div>
                  <span
                    className={`label rounded-full border px-2.5 py-1 text-[9px] ${
                      c.status === "Open" ? "border-gold text-gold" : c.status === "Resolved" ? "border-teal text-teal" : "border-accent text-accent"
                    }`}
                  >
                    {c.status}
                  </span>
                </div>
                <p className="mt-2 text-sm text-bone2">{c.description}</p>
                {c.responses.map((r, i) => (
                  <div key={i} className="mt-3 rounded-lg border border-rule bg-panel2 p-3 text-xs text-bone">
                    <div className="label mb-1 text-[9px] text-teal">Support</div>
                    {r.text}
                  </div>
                ))}
                {c.status !== "Resolved" && (
                  <div className="mt-3 flex gap-2">
                    <input
                      value={replyDrafts[c.id] || ""}
                      onChange={(e) => setReplyDrafts((d) => ({ ...d, [c.id]: e.target.value }))}
                      placeholder="Reply to this ticket…"
                      className="input flex-1 text-xs"
                    />
                    <button onClick={() => sendReply(c.id)} className="btn-ghost text-[10px]">
                      Reply
                    </button>
                    <button onClick={() => resolve(c.id)} className="label rounded-md border border-teal px-3 text-[10px] text-teal">
                      Resolve
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

function MyComplaints({ userId }) {
  const user = { id: userId };
  const [complaints, setComplaints] = useState(getComplaintsForUser(user.id));
  const [showForm, setShowForm] = useState(complaints.length === 0);
  const deals = getDealsForUser(user.id);

  const [form, setForm] = useState({
    dealId: "",
    category: COMPLAINT_CATEGORIES[0],
    subject: "",
    description: "",
  });

  function submit(e) {
    e.preventDefault();
    const c = fileComplaint({ userId: user.id, ...form });
    setTimeout(() => {
      autoRespond(c.id);
      setComplaints(getComplaintsForUser(user.id));
    }, 900);
    setComplaints(getComplaintsForUser(user.id));
    setForm({ dealId: "", category: COMPLAINT_CATEGORIES[0], subject: "", description: "" });
    setShowForm(false);
  }

  return (
    <div className="max-w-3xl">
      <div className="flex items-center justify-between">
        <div className="label text-[10px] text-bone2">
          {complaints.length} ticket{complaints.length === 1 ? "" : "s"}
        </div>
        <button onClick={() => setShowForm((v) => !v)} className="btn-primary text-[10px]">
          {showForm ? "Close" : "+ File a complaint"}
        </button>
      </div>

      {showForm && (
        <form onSubmit={submit} className="card mt-4 space-y-4 p-5">
          <label className="block">
            <span className="label text-[10px] text-bone2">Related deal (optional)</span>
            <select
              value={form.dealId}
              onChange={(e) => setForm((f) => ({ ...f, dealId: e.target.value }))}
              className="input mt-1.5"
            >
              <option value="">Not related to a specific deal</option>
              {deals.map((d) => {
                const listing = getListing(d.listingId);
                return (
                  <option key={d.id} value={d.id}>
                    {listing?.company || "Listing"} — ₹{d.agreedPricePerKg || "?"}/kg
                  </option>
                );
              })}
            </select>
          </label>

          <label className="block">
            <span className="label text-[10px] text-bone2">Category</span>
            <select
              value={form.category}
              onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))}
              className="input mt-1.5"
            >
              {COMPLAINT_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </label>

          <label className="block">
            <span className="label text-[10px] text-bone2">Subject</span>
            <input
              required
              value={form.subject}
              onChange={(e) => setForm((f) => ({ ...f, subject: e.target.value }))}
              placeholder="Short summary"
              className="input mt-1.5"
            />
          </label>

          <label className="block">
            <span className="label text-[10px] text-bone2">Description</span>
            <textarea
              required
              rows={4}
              value={form.description}
              onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
              placeholder="What happened?"
              className="input mt-1.5 resize-none"
            />
          </label>

          <button type="submit" className="btn-primary w-full">
            Submit ticket
          </button>
        </form>
      )}

      {complaints.length === 0 && !showForm ? (
        <div className="mt-6 rounded-lg border border-dashed border-rule p-10 text-center text-sm text-bone2">
          No complaints filed — hopefully it stays that way.
        </div>
      ) : (
        <div className="mt-6 space-y-3">
          {complaints.map((c) => (
            <div key={c.id} className="card p-4">
              <div className="flex items-center justify-between">
                <div className="disp text-sm font-semibold text-bone">{c.subject}</div>
                <span
                  className={`label rounded-full border px-2.5 py-1 text-[9px] ${
                    c.status === "Open" ? "border-gold text-gold" : "border-teal text-teal"
                  }`}
                >
                  {c.status}
                </span>
              </div>
              <div className="label mt-1 text-[9px] text-bone2">{c.category} · {new Date(c.createdAt).toLocaleDateString()}</div>
              <p className="mt-2 text-sm text-bone2">{c.description}</p>
              {c.responses.map((r, i) => (
                <div key={i} className="mt-3 rounded-lg border border-rule bg-panel2 p-3 text-xs text-bone">
                  <div className="label mb-1 text-[9px] text-teal">Support</div>
                  {r.text}
                </div>
              ))}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
