// notifications.js — per-user notification feed. A light interval-based
// generator simulates "real-time" marketplace activity (new matches, price
// moves) without needing a websocket server.
const KEY = "wx_notifications_v1";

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

export function getNotifications(userId) {
  return read()
    .filter((n) => n.userId === userId)
    .sort((a, b) => b.createdAt - a.createdAt);
}

export function unreadCount(userId) {
  return getNotifications(userId).filter((n) => !n.read).length;
}

export function pushNotification(userId, { title, body, kind = "info" }) {
  const items = read();
  items.push({
    id: `n-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    userId,
    title,
    body,
    kind, // info | success | alert
    read: false,
    createdAt: Date.now(),
  });
  write(items);
}

export function markAllRead(userId) {
  const items = read().map((n) => (n.userId === userId ? { ...n, read: true } : n));
  write(items);
}

const AMBIENT_EVENTS = [
  { title: "New match found", body: "A buyer near you is looking for material matching one of your listings.", kind: "success" },
  { title: "Market price moved", body: "Category prices shifted slightly in the last hour — check the simulator for the latest read.", kind: "info" },
  { title: "Pickup reminder", body: "A scheduled pickup is coming up — confirm the time window with the driver.", kind: "alert" },
];

// Called periodically from the Nav to simulate live marketplace activity.
export function maybeEmitAmbientEvent(userId) {
  if (!userId) return;
  const event = AMBIENT_EVENTS[Math.floor(Math.random() * AMBIENT_EVENTS.length)];
  pushNotification(userId, event);
}
