import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../lib/AuthContext";

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  function handleSubmit(e) {
    e.preventDefault();
    setError("");
    try {
      login(email, password);
      navigate(location.state?.from || "/dashboard");
    } catch (err) {
      setError(err.message);
    }
  }

  function fillDemo(role) {
    if (role === "seller") {
      setEmail("seller@demo.com");
      setPassword("demo1234");
    } else if (role === "admin") {
      setEmail("admin@demo.com");
      setPassword("demo1234");
    } else {
      setEmail("buyer@demo.com");
      setPassword("demo1234");
    }
  }

  return (
    <div className="mx-auto flex min-h-[80vh] max-w-md flex-col justify-center px-5 py-16">
      <div className="label text-[10px] text-teal">Welcome back</div>
      <h1 className="disp mt-2 text-3xl font-bold text-bone">Log in to Re-Mat</h1>
      <p className="mt-2 text-sm text-bone2">
        Buy and sell waste lots, negotiate, and track pickups.
      </p>

      <form onSubmit={handleSubmit} className="card mt-8 space-y-4 p-6">
        {error && <div className="rounded-md border border-red/40 bg-red/10 px-3 py-2 text-xs text-red">{error}</div>}
        <label className="block">
          <span className="label text-[10px] text-bone2">Email</span>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="input mt-1.5"
            placeholder="you@company.com"
          />
        </label>
        <label className="block">
          <span className="label text-[10px] text-bone2">Password</span>
          <input
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="input mt-1.5"
            placeholder="••••••••"
          />
        </label>
        <button type="submit" className="btn-primary w-full">
          Log in
        </button>
      </form>

      <div className="mt-4 flex gap-2">
        <button onClick={() => fillDemo("seller")} className="btn-ghost flex-1 text-[10px]">
          Seller demo
        </button>
        <button onClick={() => fillDemo("buyer")} className="btn-ghost flex-1 text-[10px]">
          Buyer demo
        </button>
        <button onClick={() => fillDemo("admin")} className="btn-ghost flex-1 text-[10px]">
          Admin demo
        </button>
      </div>

      <p className="mt-6 text-center text-sm text-bone2">
        New here?{" "}
        <Link to="/register" className="text-accent hover:underline">
          Create an account
        </Link>
      </p>
    </div>
  );
}
