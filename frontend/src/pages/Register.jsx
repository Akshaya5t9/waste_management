import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import Button from "../components/Button";
import Toast from "../components/Toast";
import { useToast } from "../hooks/useToast";
import { useAuth } from "../context/AuthContext";
import API, { getApiErrorMessage } from "../api/api";

function Register() {
  const [company, setCompany] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});

  const { login } = useAuth();
  const navigate = useNavigate();
  const { toast, showToast, hideToast } = useToast();

  function validate() {
    const e = {};
    if (!company.trim()) e.company = "Company name is required.";
    if (!email.trim()) e.email = "Email is required.";
    else if (!/\S+@\S+\.\S+/.test(email)) e.email = "Enter a valid email.";
    if (!password) e.password = "Password is required.";
    else if (password.length < 6) e.password = "Password must be at least 6 characters.";
    return e;
  }

  async function handleRegister() {
    const e = validate();
    if (Object.keys(e).length) { setErrors(e); return; }
    setErrors({});
    setLoading(true);
    try {
      const res = await API.post("/register", { company, email, password });
      login(res.data.access_token, res.data.user);
      showToast("Account created! Welcome 🎉");
      setTimeout(() => navigate("/dashboard"), 1000);
    } catch (err) {
      showToast(
        getApiErrorMessage(err, "Registration failed. Please try again."),
        "error",
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-green-50">
      {toast && <Toast message={toast.message} type={toast.type} onClose={hideToast} />}

      <div className="bg-white p-8 rounded-xl shadow-lg w-96">
        <h1 className="text-3xl font-bold text-center text-green-700 mb-6">Create Account</h1>

        <div className="mb-4">
          <input
            className={`w-full border p-3 rounded ${errors.company ? "border-red-400" : ""}`}
            placeholder="Company Name"
            value={company}
            onChange={(e) => setCompany(e.target.value)}
          />
          {errors.company && <p className="text-red-500 text-xs mt-1">{errors.company}</p>}
        </div>

        <div className="mb-4">
          <input
            className={`w-full border p-3 rounded ${errors.email ? "border-red-400" : ""}`}
            placeholder="Email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          {errors.email && <p className="text-red-500 text-xs mt-1">{errors.email}</p>}
        </div>

        <div className="mb-6">
          <input
            className={`w-full border p-3 rounded ${errors.password ? "border-red-400" : ""}`}
            placeholder="Password (min 6 characters)"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          {errors.password && <p className="text-red-500 text-xs mt-1">{errors.password}</p>}
        </div>

        <Button text={loading ? "Creating account…" : "Register"} onClick={handleRegister} disabled={loading} />

        <p className="text-center text-sm text-gray-500 mt-4">
          Already have an account?{" "}
          <Link to="/login" className="text-green-600 font-medium hover:underline">Log in</Link>
        </p>
      </div>
    </div>
  );
}

export default Register;
