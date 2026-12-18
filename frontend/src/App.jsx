import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";

import Navbar          from "./components/Navbar";
import Footer          from "./components/Footer";
import ProtectedRoute  from "./components/ProtectedRoute";

import Home            from "./pages/Home";
import Login           from "./pages/Login";
import Register        from "./pages/Register";
import Dashboard       from "./pages/Dashboard";
import UploadWaste     from "./pages/UploadWaste";
import Marketplace     from "./pages/Marketplace";
import AdminPanel      from "./pages/AdminPanel";
import About           from "./pages/About";
import ListingDetail   from "./pages/ListingDetail";
import CompanyProfile  from "./pages/CompanyProfile";
import CategoryLanding from "./pages/CategoryLanding";

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <div className="flex flex-col min-h-screen">
          <Navbar />
          <main className="flex-1">
            <Routes>
              <Route path="/"               element={<Home />} />
              <Route path="/login"          element={<Login />} />
              <Route path="/register"       element={<Register />} />
              <Route path="/marketplace"    element={<Marketplace />} />
              <Route path="/about"          element={<About />} />
              <Route path="/listings/:id"   element={<ListingDetail />} />
              <Route path="/company/:id"    element={<CompanyProfile />} />
              <Route path="/category/:slug" element={<CategoryLanding />} />

              <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
              <Route path="/upload"    element={<ProtectedRoute><UploadWaste /></ProtectedRoute>} />
              <Route path="/admin"     element={<ProtectedRoute><AdminPanel /></ProtectedRoute>} />
            </Routes>
          </main>
          <Footer />
        </div>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
