import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "./lib/AuthContext";
import ProtectedRoute from "./components/ProtectedRoute";
import Nav from "./components/Nav";

import Home from "./pages/Home";
import Marketplace from "./pages/Marketplace";
import UploadWaste from "./pages/UploadWaste";
import ListingDetail from "./pages/ListingDetail";
import Assistant from "./pages/Assistant";
import Simulator from "./pages/Simulator";
import Login from "./pages/Login";
import Register from "./pages/Register";

import AccountLayout from "./pages/account/AccountLayout";
import Overview from "./pages/account/Overview";
import MyListings from "./pages/account/MyListings";
import DealsHistory from "./pages/account/DealsHistory";
import Profile from "./pages/account/Profile";
import Settings from "./pages/account/Settings";
import Complaints from "./pages/account/Complaints";
import AdminUsers from "./pages/account/AdminUsers";

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <div className="min-h-screen bg-ink font-body text-bone">
          <Nav />
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/marketplace" element={<Marketplace />} />
            <Route path="/listing/:id" element={<ListingDetail />} />
            <Route path="/assistant" element={<Assistant />} />
            <Route path="/simulator" element={<Simulator />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />

            <Route
              path="/upload"
              element={
                <ProtectedRoute>
                  <UploadWaste />
                </ProtectedRoute>
              }
            />

            <Route
              path="/dashboard"
              element={
                <ProtectedRoute>
                  <AccountLayout />
                </ProtectedRoute>
              }
            >
              <Route index element={<Overview />} />
              <Route path="users" element={<AdminUsers />} />
              <Route path="listings" element={<MyListings />} />
              <Route path="deals" element={<DealsHistory />} />
              <Route path="profile" element={<Profile />} />
              <Route path="complaints" element={<Complaints />} />
              <Route path="settings" element={<Settings />} />
            </Route>
          </Routes>
          <footer className="border-t border-rule py-8 text-center">
            <p className="label text-[10px] text-bone2">
              Re-Mat Exchange — Vite + React + Tailwind, rule-based AI, no paid APIs required.
            </p>
          </footer>
        </div>
      </BrowserRouter>
    </AuthProvider>
  );
}
