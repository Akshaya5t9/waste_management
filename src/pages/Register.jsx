import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../lib/AuthContext";

const ROLES = [
  { id: "seller", label: "Sell waste", body: "List material you'd otherwise throw away." },
  { id: "buyer", label: "Buy material", body: "Source reclaimed material for your business." },
  { id: "both", label: "Both", body: "List waste and browse the marketplace." },
];

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    companyName: "",
    contactName: "",
    email: "",
    password: "",
    role: "seller",
    phone: "",
    location: "",
  });
  const [error, setError] = useState("");

  function handleChange(e) {
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }));
  }

  function handleSubmit(e) {
    e.preventDefault();
    setError("");
    try {
      register(form);
      navigate("/dashboard");
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div className="mx-auto flex max-w-lg flex-col px-5 py-16">
      <div className="label text-[10px] text-teal">Get started</div>
      <h1 className="disp mt-2 text-3xl font-bold text-bone">Register your business</h1>
      <p className="mt-2 text-sm text-bone2">Free to join — no payment details required for the demo.</p>

      <form onSubmit={handleSubmit} className="card mt-8 space-y-5 p-6">
        {error && <div className="rounded-md border border-red/40 bg-red/10 px-3 py-2 text-xs text-red">{error}</div>}

        <div>
          <span className="label text-[10px] text-bone2">I want to</span>
          <div className="mt-2 grid grid-cols-3 gap-2">
            {ROLES.map((r) => (
              <button
                type="button"
                key={r.id}
                onClick={() => setForm((f) => ({ ...f, role: r.id }))}
                className={`rounded-lg border p-3 text-left transition-colors ${
                  form.role === r.id ? "border-accent bg-panel2" : "border-rule hover:border-bone2"
                }`}
              >
                <div className="text-xs font-semibold text-bone">{r.label}</div>
                <div className="mt-1 text-[10px] text-bone2">{r.body}</div>
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <Field label="Business Name" name="companyName" value={form.companyName} onChange={handleChange} required />
          <Field label="Contact Name" name="contactName" value={form.contactName} onChange={handleChange} required />
        </div>
        <Field label="Email" name="email" type="email" value={form.email} onChange={handleChange} required />
        <Field label="Password" name="password" type="password" value={form.password} onChange={handleChange} required />
        <div className="grid grid-cols-2 gap-4">
          <Field label="Phone" name="phone" value={form.phone} onChange={handleChange} />
          <Field label="City" name="location" value={form.location} onChange={handleChange} placeholder="Hyderabad" />
        </div>

        <button type="submit" className="btn-primary w-full">
          Create account
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-bone2">
        Already registered?{" "}
        <Link to="/login" className="text-accent hover:underline">
          Log in
        </Link>
      </p>
    </div>
  );
}

function Field({ label, required, ...props }) {
  return (
    <label className="block">
      <span className="label text-[10px] text-bone2">
        {label} {required && <span className="text-red">*</span>}
      </span>
      <input {...props} required={required} className="input mt-1.5" />
    </label>
  );
}
