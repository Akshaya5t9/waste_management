// complaints.js — support tickets, optionally tied to a deal.
const KEY = "wx_complaints_v1";

function read() {
  try {
    return JSON.parse(localStorage.getItem(KEY)) || [];
  } catch {
    return [];
  }
}

function write(items) {
  localStorage.setItem(KEY, JSON.stringify(items));
}

export const COMPLAINT_CATEGORIES = [
  "Quality mismatch",
  "Pickup no-show",
  "Payment issue",
  "Inaccurate listing",
  "Other",
];

export function getComplaintsForUser(userId) {
  return read()
    .filter((c) => c.userId === userId)
    .sort((a, b) => b.createdAt - a.createdAt);
}

export function fileComplaint({ userId, dealId, category, subject, description }) {
  const items = read();
  const complaint = {
    id: `c-${Date.now()}`,
    userId,
    dealId: dealId || null,
    category,
    subject,
    description,
    status: "Open",
    createdAt: Date.now(),
    updatedAt: Date.now(),
    responses: [],
  };
  items.push(complaint);
  write(items);
  return complaint;
}

// Deterministic mock "support response" so the flow feels alive without a backend.
export function autoRespond(complaintId) {
  const items = read();
  const c = items.find((i) => i.id === complaintId);
  if (!c) return null;
  c.responses.push({
    from: "support",
    text: "Thanks for the report — we've logged this and a coordinator will review the pickup/deal record within 24 hours.",
    createdAt: Date.now(),
  });
  c.status = "In Review";
  c.updatedAt = Date.now();
  write(items);
  return c;
}

// --- Admin ---
export function getAllComplaints() {
  return read().sort((a, b) => b.createdAt - a.createdAt);
}

export function replyToComplaint(complaintId, text, status = "In Review") {
  const items = read();
  const c = items.find((i) => i.id === complaintId);
  if (!c) return null;
  c.responses.push({ from: "support", text, createdAt: Date.now() });
  c.status = status;
  c.updatedAt = Date.now();
  write(items);
  return c;
}

export function setComplaintStatus(complaintId, status) {
  const items = read();
  const c = items.find((i) => i.id === complaintId);
  if (!c) return null;
  c.status = status;
  c.updatedAt = Date.now();
  write(items);
  return c;
}
