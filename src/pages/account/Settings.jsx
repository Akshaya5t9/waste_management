import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../lib/AuthContext";

const ROLES = [
  { id: "seller", label: "Sell waste" },
  { id: "buyer", label: "Buy material" },
  { id: "both", label: "Both" },
];

export default function Settings() {
  const { user, updateProfile, logout } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    contactName: user.contactName || "",
    phone: user.phone || "",
    location: user.location || "",
    role: user.role,
  });
  const [password, setPassword] = useState({ next: "", confirm: "" });
  const [savedInfo, setSavedInfo] = useState(false);
  const [savedPassword, setSavedPassword] = useState(false);
  const [pwError, setPwError] = useState("");

  function saveInfo(e) {
    e.preventDefault();
    updateProfile(form);
    setSavedInfo(true);
    setTimeout(() => setSavedInfo(false), 1800);
  }

  function savePassword(e) {
    e.preventDefault();
    setPwError("");
    if (password.next.length < 6) {
      setPwError("Password should be at least 6 characters.");
      return;
    }
    if (password.next !== password.confirm) {
      setPwError("Passwords don't match.");
      return;
    }
    updateProfile({ password: password.next });
    setPassword({ next: "", confirm: "" });
    setSavedPassword(true);
    setTimeout(() => setSavedPassword(false), 1800);
  }

  function handleLogout() {
    logout();
    navigate("/");
  }

  return (
    <div className="max-w-2xl space-y-8">
      <form onSubmit={saveInfo} className="card space-y-4 p-6">
        <div className="disp text-base font-semibold text-bone">Business details</div>
        <div className="grid grid-cols-2 gap-4">
          <Field label="Contact name" value={form.contactName} onChange={(v) => setForm((f) => ({ ...f, contactName: v }))} />
          <Field label="Phone" value={form.phone} onChange={(v) => setForm((f) => ({ ...f, phone: v }))} />
        </div>
        <Field label="City" value={form.location} onChange={(v) => setForm((f) => ({ ...f, location: v }))} />

        <div>
          <span className="label text-[10px] text-bone2">Account type</span>
          <div className="mt-2 grid grid-cols-3 gap-2">
            {ROLES.map((r) => (
              <button
                type="button"
                key={r.id}
                onClick={() => setForm((f) => ({ ...f, role: r.id }))}
                className={`rounded-lg border p-2.5 text-xs transition-colors ${
                  form.role === r.id ? "border-accent bg-panel2 text-bone" : "border-rule text-bone2 hover:border-bone2"
                }`}
              >
                {r.label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button type="submit" className="btn-primary">
            Save changes
          </button>
          {savedInfo && <span className="text-xs text-teal">Saved</span>}
        </div>
      </form>

      <form onSubmit={savePassword} className="card space-y-4 p-6">
        <div className="disp text-base font-semibold text-bone">Change password</div>
        {pwError && <div className="rounded-md border border-red/40 bg-red/10 px-3 py-2 text-xs text-red">{pwError}</div>}
        <div className="grid grid-cols-2 gap-4">
          <Field
            label="New password"
            type="password"
            value={password.next}
            onChange={(v) => setPassword((p) => ({ ...p, next: v }))}
          />
          <Field
            label="Confirm password"
            type="password"
            value={password.confirm}
            onChange={(v) => setPassword((p) => ({ ...p, confirm: v }))}
          />
        </div>
        <div className="flex items-center gap-3">
          <button type="submit" className="btn-primary">
            Update password
          </button>
          {savedPassword && <span className="text-xs text-teal">Updated</span>}
        </div>
      </form>

      <div className="card space-y-3 p-6">
        <div className="disp text-base font-semibold text-bone">Session</div>
        <p className="text-xs text-bone2">Sign out of Re-Mat on this device.</p>
        <button onClick={handleLogout} className="btn-ghost text-red">
          Log out
        </button>
      </div>
    </div>
  );
}

function Field({ label, value, onChange, type = "text" }) {
  return (
    <label className="block">
      <span className="label text-[10px] text-bone2">{label}</span>
      <input type={type} value={value} onChange={(e) => onChange(e.target.value)} className="input mt-1.5" />
    </label>
  );
}
