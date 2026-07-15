// auth.js — demo auth layer. Passwords are stored in localStorage in the clear;
// this is a prototype data layer, not production security. Swap for a real
// backend (hashed passwords, sessions/JWT) before going live — see README.

const USERS_KEY = "wx_users_v1";
const SESSION_KEY = "wx_session_v1";

function readUsers() {
  try {
    return JSON.parse(localStorage.getItem(USERS_KEY)) || [];
  } catch {
    return [];
  }
}

function writeUsers(users) {
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

const SEED_USERS = [
  {
    id: "u-seller-demo",
    companyName: "Deccan Bakehouse",
    contactName: "Anita Rao",
    email: "seller@demo.com",
    password: "demo1234",
    role: "seller",
    phone: "+91 90000 11122",
    location: "Hyderabad",
    bio: "Daily bakery producing bread, pastry, and grain offcuts.",
    rating: 4.6,
    ratingCount: 18,
    verified: true,
    suspended: false,
    createdAt: Date.now() - 1000 * 60 * 60 * 24 * 120,
  },
  {
    id: "u-buyer-demo",
    companyName: "Green Loop Composting",
    contactName: "Vikram Shah",
    email: "buyer@demo.com",
    password: "demo1234",
    role: "buyer",
    phone: "+91 90000 33344",
    location: "Hyderabad",
    bio: "Industrial composting unit sourcing organic waste streams.",
    rating: 4.8,
    ratingCount: 27,
    verified: true,
    suspended: false,
    createdAt: Date.now() - 1000 * 60 * 60 * 24 * 200,
  },
  {
    id: "u-admin-demo",
    companyName: "Re-Mat Platform Ops",
    contactName: "Admin",
    email: "admin@demo.com",
    password: "demo1234",
    role: "admin",
    phone: "",
    location: "Hyderabad",
    bio: "Platform administration account.",
    rating: 0,
    ratingCount: 0,
    verified: true,
    suspended: false,
    createdAt: Date.now() - 1000 * 60 * 60 * 24 * 300,
  },
];

function ensureSeed() {
  const users = readUsers();
  if (users.length === 0) {
    writeUsers(SEED_USERS);
    return SEED_USERS;
  }
  return users;
}

export function listUsers() {
  return ensureSeed();
}

export function getUserById(id) {
  return ensureSeed().find((u) => u.id === id) || null;
}

export function register({ companyName, contactName, email, password, role, phone, location }) {
  const users = ensureSeed();
  if (users.some((u) => u.email.toLowerCase() === email.toLowerCase())) {
    throw new Error("An account with this email already exists.");
  }
  const user = {
    id: `u-${Date.now()}`,
    companyName,
    contactName,
    email,
    password,
    role, // "seller" | "buyer" | "both"
    phone: phone || "",
    location: location || "",
    bio: "",
    rating: 0,
    ratingCount: 0,
    verified: false,
    suspended: false,
    createdAt: Date.now(),
  };
  users.push(user);
  writeUsers(users);
  setSession(user.id);
  return user;
}

export function login(email, password) {
  const users = ensureSeed();
  const user = users.find((u) => u.email.toLowerCase() === email.toLowerCase());
  if (!user || user.password !== password) {
    throw new Error("Incorrect email or password.");
  }
  if (user.suspended) {
    throw new Error("This account has been suspended. Contact support.");
  }
  setSession(user.id);
  return user;
}

export function logout() {
  localStorage.removeItem(SESSION_KEY);
}

export function setSession(userId) {
  localStorage.setItem(SESSION_KEY, userId);
}

export function currentUser() {
  const id = localStorage.getItem(SESSION_KEY);
  if (!id) return null;
  return getUserById(id);
}

export function updateUser(id, patch) {
  const users = ensureSeed().map((u) => (u.id === id ? { ...u, ...patch } : u));
  writeUsers(users);
  return users.find((u) => u.id === id);
}

export function rateUser(id, stars) {
  const user = getUserById(id);
  if (!user) return;
  const totalStars = user.rating * user.ratingCount + stars;
  const ratingCount = user.ratingCount + 1;
  const rating = +(totalStars / ratingCount).toFixed(2);
  updateUser(id, { rating, ratingCount });
}

// --- Admin moderation helpers ---
export function setVerified(id, verified) {
  return updateUser(id, { verified });
}

export function setSuspended(id, suspended) {
  return updateUser(id, { suspended });
}

export function platformUserStats() {
  const users = ensureSeed();
  return {
    total: users.length,
    sellers: users.filter((u) => u.role === "seller" || u.role === "both").length,
    buyers: users.filter((u) => u.role === "buyer" || u.role === "both").length,
    verified: users.filter((u) => u.verified).length,
    suspended: users.filter((u) => u.suspended).length,
  };
}
