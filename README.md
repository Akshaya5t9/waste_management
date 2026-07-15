# Re-Mat Exchange

A working prototype of an AI waste-exchange marketplace — free/open tooling only:
**Vite + React + Tailwind CSS + React Router + Recharts**. No paid APIs, no backend
required to try it.

## Run it

```bash
npm install
npm run dev
```

Open the printed local URL (usually `http://localhost:5173`).

```bash
npm run build && npm run preview   # production build
```

## Try it fast — demo accounts

Three seeded accounts are ready on `/login` (buttons pre-fill the form):

| Role   | Email             | Password  |
|--------|-------------------|-----------|
| Seller | seller@demo.com   | demo1234  |
| Buyer  | buyer@demo.com    | demo1234  |
| Admin  | admin@demo.com    | demo1234  |

Log in as the buyer, open a listing owned by the seller, make an offer — then log
out and back in as the seller to counter, accept, choose a pickup method, and
advance the pickup through its stages. Log in as admin to see the platform-wide
moderation view instead of a personal one.

## What's here

- **Three account views, one login** — the dashboard renders differently by
  role. **Sellers** see My Listings + their deals. **Buyers** don't get a
  listings tab at all (they browse instead), just Deals & History. **Admins**
  get a platform-wide view: all users (verify/suspend), all listings
  (fraud-flag review + remove/restore), all deals, and every support ticket
  (reply/resolve) — see the demo accounts above.
- **Accounts** — register as a seller, buyer, or both (`/register`), with a real
  session (`/login`, `/dashboard`). Auth is a localStorage-backed demo layer —
  see the security note below.
- **Listings with photos** — sellers attach up to 4 photos when listing a lot
  (`/upload`), via a dedicated **Take Photo** button (opens the device camera
  on mobile) or **Choose from Gallery** button (opens the photo library / file
  picker), plus drag-and-drop on desktop. Photos are resized client-side
  before storage.
- **AI analysis** — live classification (with a category icon), quality grade,
  hazard level, price estimate, and a 30-day market-price benchmark as you type.
- **Smart matching** — ranked buyer archetypes per material.
- **Negotiation** — buyers open a deal with an offer; either side can counter,
  accept, or decline, with the full offer history kept on the thread.
- **Pickup, two ways** — once a price is agreed, choose **self pickup** (buyer
  arranges their own transport, free) or **platform pickup** (our fleet collects
  and delivers for a fee, quoted transparently from a base fee + distance +
  weight). Pickup then moves through Requested → Scheduled → Picked Up →
  In Transit → Delivered.
- **Ratings** — once a deal is delivered, each side rates the other.
- **Marketplace sorting & filters** — filter by category (with icons), search,
  and sort by newest / price / quantity.
- **Real-time feel** — a polling notification feed shows toast pop-ups the
  moment a new offer, counter, or deal event happens, a live pulse dot in the
  header, an ambient event generator simulating other marketplace activity,
  relative timestamps ("2h ago") throughout, and animated count-up stats on
  the dashboard.
- **Complaints / support tickets** — filed against a deal or standalone, with a
  mock support response; admins reply and resolve from their own queue.
- **Assistant** (`/assistant`) — chat-style "what can I do with X" helper.
- **Simulator** (`/simulator`) — compares reuse paths (raw sale vs. biochar vs.
  activated carbon, etc.) by profit, CO₂, and water cost.

## What's real vs. simulated

Everything runs in the browser; data lives in `localStorage` (see `src/lib/`),
so it persists across reloads on one device but isn't shared between real
users or browsers. That's the trade-off for "free tools, no backend."
**Passwords are stored in the clear in localStorage** — this is a prototype
auth layer for demo purposes only, not production security.

The "AI" features are transparent, rule-based logic in `src/lib/aiEngine.js`,
not calls to a hosted model:

| Feature | Where it lives | How it works now |
|---|---|---|
| Waste classification | `classifyWaste()` | Keyword scoring against 9 material categories |
| Quality prediction | `predictQuality()` | Heuristics on condition text + quantity |
| Price prediction | `predictPrice()` | Base rate x quality multiplier x bulk discount |
| Market price benchmark | `marketPriceIndex()` | Seeded 30-day simulated series per category |
| Carbon/water savings | `calcImpact()` | Published per-kg diversion factors |
| Smart matching | `matchBuyers()` | Weighted score: fit minus distance plus urgency/quantity boosts |
| Fraud flags | `fraudFlags()` | Price-outlier, sparse-description, no-photo checks |
| LLM assistant | `askAssistant()` | Keyword-matched knowledge base |
| Transformation simulator | `simulateTransform()` | Static revenue/cost/impact table per material |
| Pickup fee | `calcPickupFee()` in `logistics.js` | Base fee + per-km + per-kg, distance simulated from location strings |

This keeps the whole app deployable for free (Netlify/Vercel/GitHub Pages) with
zero API keys.

## Swapping in real services later

Each function above is a clean seam:

- **Assistant** → replace `askAssistant()`'s body with a fetch to your backend,
  which calls a hosted LLM.
- **Image recognition** → have the photo-upload step call a vision API and feed
  its output into `classifyWaste()`'s return shape (`{ key, label, hazard,
  uses, confidence }`) so nothing downstream needs to change.
- **Real distance/pickup fees** → replace `estimateDistanceKm()` in
  `logistics.js` with a maps/distance-matrix API call.
- **Multi-user, real-time** → swap `src/lib/store.js`, `auth.js`, `deals.js`,
  `complaints.js`, and `notifications.js` for calls to a real backend
  (FastAPI/Node + PostgreSQL, as sketched in the original brief, or a
  websocket layer for live notifications). Every function in those files is
  already shaped like an API call (`(args) -> data`), so the UI barely changes.

## Project structure

```
src/
  lib/
    aiEngine.js      — classification, pricing, matching, simulator, assistant
    logistics.js     — pickup options + fee calculation
    store.js         — listings (localStorage)
    auth.js          — users, sessions, ratings (localStorage)
    AuthContext.jsx  — React context wrapper around auth.js
    deals.js         — negotiation threads + pickup tracking
    complaints.js    — support tickets
    notifications.js — per-user notification feed
  components/
    Nav.jsx, ListingCard.jsx, PhotoUpload.jsx, StarRating.jsx, ProtectedRoute.jsx
  pages/
    Home.jsx, Marketplace.jsx, UploadWaste.jsx, ListingDetail.jsx,
    Assistant.jsx, Simulator.jsx, Login.jsx, Register.jsx
    account/
      AccountLayout.jsx, Overview.jsx, MyListings.jsx, DealsHistory.jsx,
      Profile.jsx, Settings.jsx, Complaints.jsx
```

## Routes

- `/` — landing page
- `/marketplace` — browse and filter all listings
- `/listing/:id` — full listing detail: photos, market price, matching,
  negotiation, pickup, ratings
- `/upload` — list a waste lot (requires login)
- `/assistant` — chat-style material assistant
- `/simulator` — waste transformation simulator
- `/login`, `/register` — auth
- `/dashboard` — account overview (requires login)
- `/dashboard/listings` — your listings
- `/dashboard/deals` — deal history, filterable
- `/dashboard/profile` — public profile + bio
- `/dashboard/complaints` — support tickets
- `/dashboard/settings` — account details, password, sign out
