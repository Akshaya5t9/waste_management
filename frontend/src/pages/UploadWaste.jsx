import { useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import Toast from "../components/Toast";
import { useToast } from "../hooks/useToast";
import { WASTE_TYPES, getWasteType } from "../utils/wasteTypes";
import API, { getApiErrorMessage } from "../api/api";

const UNITS      = ["kg", "tonnes", "litres", "units", "cubic metres"];
const CONDITIONS = ["New / Surplus", "Lightly Used", "Heavily Used", "Damaged / Scrap"];
const PRICE_TYPES = ["Free to Collect", "Negotiable", "Fixed Price"];

function Field({ label, error, children, hint }) {
  return (
    <div className="mb-5">
      <label className="block text-sm font-semibold text-gray-700 mb-1">{label}</label>
      {hint && <p className="text-xs text-gray-400 mb-1">{hint}</p>}
      {children}
      {error && <p className="text-red-500 text-xs mt-1">{error}</p>}
    </div>
  );
}

function Select({ value, onChange, options, placeholder, error }) {
  return (
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className={`w-full border rounded-xl p-3 bg-white text-gray-700 focus:outline-none focus:ring-2 focus:ring-green-400 ${error ? "border-red-400" : "border-gray-200"}`}
    >
      <option value="">{placeholder}</option>
      {options.map((o) => <option key={o}>{o}</option>)}
    </select>
  );
}

function Input({ value, onChange, placeholder, type = "text", error }) {
  return (
    <input
      type={type}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      className={`w-full border rounded-xl p-3 text-gray-700 focus:outline-none focus:ring-2 focus:ring-green-400 ${error ? "border-red-400" : "border-gray-200"}`}
    />
  );
}

export default function UploadWaste() {
  const navigate = useNavigate();
  const { toast, showToast, hideToast } = useToast();
  const fileRef = useRef();

  const [step, setStep]       = useState(1); // 1 = type, 2 = details, 3 = extras
  const [loading, setLoading] = useState(false);
  const [errors, setErrors]   = useState({});
  const [imagePreview, setImagePreview] = useState(null);
  const [imageFile, setImageFile]       = useState(null);

  const [form, setForm] = useState({
    waste_type:  "",
    title:       "",
    quantity:    "",
    unit:        "",
    location:    "",
    description: "",
    condition:   "",
    price_type:  "",
    price_value: "",
  });
  const [extras, setExtras] = useState({});

  const wt = form.waste_type ? getWasteType(form.waste_type) : null;

  function set(field, value) {
    setForm((p) => ({ ...p, [field]: value }));
  }

  function handleImageChange(e) {
    const file = e.target.files[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) { showToast("Image must be under 5 MB.", "error"); return; }
    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
  }

  function validateStep1() {
    if (!form.waste_type) return { waste_type: "Select a waste type." };
    return {};
  }

  function validateStep2() {
    const e = {};
    if (!form.title.trim())                                      e.title    = "Title is required.";
    if (!form.quantity || isNaN(form.quantity) || +form.quantity <= 0) e.quantity = "Enter a valid quantity.";
    if (!form.unit)                                              e.unit     = "Select a unit.";
    if (!form.location.trim())                                   e.location = "Location is required.";
    if (!form.condition)                                         e.condition = "Select a condition.";
    if (!form.price_type)                                        e.price_type = "Select a price type.";
    if (form.price_type === "Fixed Price" && (!form.price_value || +form.price_value <= 0))
      e.price_value = "Enter a price.";
    return e;
  }

  function nextStep() {
    const e = step === 1 ? validateStep1() : validateStep2();
    if (Object.keys(e).length) { setErrors(e); return; }
    setErrors({});
    setStep((s) => s + 1);
  }

  async function handleSubmit() {
    setLoading(true);
    try {
      const fd = new FormData();
      fd.append("title",       form.title);
      fd.append("waste_type",  form.waste_type);
      fd.append("quantity",    form.quantity);
      fd.append("unit",        form.unit);
      fd.append("location",    form.location);
      fd.append("condition",   form.condition);
      fd.append("price_type",  form.price_type);
      if (form.description) fd.append("description", form.description);
      if (form.price_type === "Fixed Price" && form.price_value)
        fd.append("price_value", form.price_value);
      if (Object.keys(extras).length)
        fd.append("extra_attrs", JSON.stringify(extras));
      if (imageFile) fd.append("image", imageFile);

      await API.post("/listings", fd, { headers: { "Content-Type": "multipart/form-data" } });
      showToast("Listing submitted for review! ✅");
      setTimeout(() => navigate("/dashboard"), 1200);
    } catch (err) {
      showToast(getApiErrorMessage(err, "Failed to submit listing."), "error");
    } finally {
      setLoading(false);
    }
  }

  // ── Step indicators ──
  const steps = ["Choose Type", "Details", "Category Info"];

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-emerald-50 py-10 px-4">
      {toast && <Toast message={toast.message} type={toast.type} onClose={hideToast} />}

      <div className="max-w-2xl mx-auto">

        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-extrabold text-gray-800">Upload Waste Listing</h1>
          <p className="text-gray-500 mt-1 text-sm">Fill in 3 quick steps to list your waste material.</p>
        </div>

        {/* Step bar */}
        <div className="flex items-center justify-center gap-2 mb-8">
          {steps.map((s, i) => (
            <div key={s} className="flex items-center gap-2">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold transition-all ${
                step > i + 1 ? "bg-green-600 text-white" :
                step === i + 1 ? "bg-green-600 text-white ring-4 ring-green-200" :
                "bg-gray-200 text-gray-400"
              }`}>
                {step > i + 1 ? "✓" : i + 1}
              </div>
              <span className={`text-sm font-medium hidden sm:block ${step === i + 1 ? "text-green-700" : "text-gray-400"}`}>{s}</span>
              {i < steps.length - 1 && <div className={`w-10 h-0.5 ${step > i + 1 ? "bg-green-500" : "bg-gray-200"}`} />}
            </div>
          ))}
        </div>

        <div className="bg-white rounded-2xl shadow-lg p-8">

          {/* ── Step 1: Choose Waste Type ── */}
          {step === 1 && (
            <div>
              <h2 className="text-xl font-bold text-gray-800 mb-1">What type of waste?</h2>
              <p className="text-gray-400 text-sm mb-6">Select the category that best describes your material.</p>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {WASTE_TYPES.map((w) => (
                  <button
                    key={w.label}
                    onClick={() => { set("waste_type", w.label); setErrors({}); }}
                    className={`flex flex-col items-center gap-2 p-4 rounded-xl border-2 transition-all text-sm font-medium ${
                      form.waste_type === w.label
                        ? `${w.color} border-current shadow-md scale-105`
                        : "border-gray-100 bg-gray-50 text-gray-600 hover:border-gray-300"
                    }`}
                  >
                    <span className="text-3xl">{w.icon}</span>
                    {w.label}
                  </button>
                ))}
              </div>
              {errors.waste_type && <p className="text-red-500 text-sm mt-3">{errors.waste_type}</p>}

              {wt && (
                <div className={`mt-6 rounded-xl p-4 ${wt.color}`}>
                  <p className="text-sm font-medium">{wt.icon} {wt.label}</p>
                  <p className="text-xs mt-1 opacity-75">{wt.description}</p>
                </div>
              )}

              <button onClick={nextStep} className="mt-6 w-full bg-green-600 hover:bg-green-700 text-white py-3 rounded-xl font-bold transition">
                Continue →
              </button>
            </div>
          )}

          {/* ── Step 2: Listing Details ── */}
          {step === 2 && (
            <div>
              <div className="flex items-center gap-2 mb-6">
                {wt && <span className={`text-sm font-medium px-3 py-1 rounded-full ${wt.color}`}>{wt.icon} {wt.label}</span>}
                <button onClick={() => setStep(1)} className="text-xs text-gray-400 hover:text-gray-600 ml-auto">← Change type</button>
              </div>

              <h2 className="text-xl font-bold text-gray-800 mb-5">Listing details</h2>

              <Field label="Listing Title" error={errors.title}>
                <Input value={form.title} onChange={(v) => set("title", v)} placeholder="e.g. Aluminium offcuts from production line" error={errors.title} />
              </Field>

              <div className="grid grid-cols-2 gap-3">
                <Field label="Quantity" error={errors.quantity}>
                  <Input type="number" value={form.quantity} onChange={(v) => set("quantity", v)} placeholder="e.g. 500" error={errors.quantity} />
                </Field>
                <Field label="Unit" error={errors.unit}>
                  <Select value={form.unit} onChange={(v) => set("unit", v)} options={UNITS} placeholder="Select unit…" error={errors.unit} />
                </Field>
              </div>

              <Field label="Location" error={errors.location}>
                <Input value={form.location} onChange={(v) => set("location", v)} placeholder="e.g. Chennai, Tamil Nadu" error={errors.location} />
              </Field>

              <Field label="Condition" error={errors.condition}>
                <Select value={form.condition} onChange={(v) => set("condition", v)} options={CONDITIONS} placeholder="Select condition…" error={errors.condition} />
              </Field>

              <Field label="Pricing" error={errors.price_type}>
                <div className="flex gap-2 flex-wrap mb-2">
                  {PRICE_TYPES.map((pt) => (
                    <button
                      key={pt}
                      onClick={() => set("price_type", pt)}
                      className={`px-4 py-2 rounded-xl text-sm font-medium border-2 transition ${
                        form.price_type === pt
                          ? "bg-green-600 text-white border-green-600"
                          : "border-gray-200 text-gray-600 hover:border-green-400"
                      }`}
                    >
                      {pt}
                    </button>
                  ))}
                </div>
                {errors.price_type && <p className="text-red-500 text-xs">{errors.price_type}</p>}
                {form.price_type === "Fixed Price" && (
                  <div className="mt-2">
                    <Input type="number" value={form.price_value} onChange={(v) => set("price_value", v)} placeholder="Price in ₹" error={errors.price_value} />
                    {errors.price_value && <p className="text-red-500 text-xs mt-1">{errors.price_value}</p>}
                  </div>
                )}
              </Field>

              <Field label="Description" hint="Optional — add any extra details about condition, availability, or collection logistics.">
                <textarea
                  rows={3}
                  value={form.description}
                  onChange={(e) => set("description", e.target.value)}
                  placeholder="Any additional details…"
                  className="w-full border border-gray-200 rounded-xl p-3 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-green-400"
                />
              </Field>

              {/* Photo upload */}
              <Field label="Photo" hint="Optional — a clear photo significantly increases buyer interest. Max 5 MB, JPG/PNG/WEBP.">
                <div
                  onClick={() => fileRef.current.click()}
                  className="border-2 border-dashed border-gray-200 rounded-xl p-6 text-center cursor-pointer hover:border-green-400 transition"
                >
                  {imagePreview ? (
                    <img src={imagePreview} alt="preview" className="max-h-48 mx-auto rounded-lg object-cover" />
                  ) : (
                    <div className="text-gray-400">
                      <p className="text-3xl mb-2">📷</p>
                      <p className="text-sm">Click to upload a photo</p>
                    </div>
                  )}
                  <input ref={fileRef} type="file" accept="image/*" onChange={handleImageChange} className="hidden" />
                </div>
                {imagePreview && (
                  <button onClick={() => { setImageFile(null); setImagePreview(null); }} className="text-xs text-red-400 hover:text-red-600 mt-1">
                    Remove photo
                  </button>
                )}
              </Field>

              <div className="flex gap-3 mt-2">
                <button onClick={() => setStep(1)} className="flex-1 border border-gray-200 py-3 rounded-xl text-gray-600 font-medium hover:bg-gray-50 transition">
                  ← Back
                </button>
                <button onClick={nextStep} className="flex-1 bg-green-600 hover:bg-green-700 text-white py-3 rounded-xl font-bold transition">
                  Continue →
                </button>
              </div>
            </div>
          )}

          {/* ── Step 3: Category-specific extras ── */}
          {step === 3 && (
            <div>
              <div className="flex items-center gap-2 mb-6">
                {wt && <span className={`text-sm font-medium px-3 py-1 rounded-full ${wt.color}`}>{wt.icon} {wt.label}</span>}
              </div>
              <h2 className="text-xl font-bold text-gray-800 mb-1">Category details</h2>
              <p className="text-gray-400 text-sm mb-6">
                {wt?.extraFields?.length
                  ? "These fields help buyers assess your material more accurately."
                  : "No extra fields for this category."}
              </p>

              {wt?.extraFields?.map((f) => (
                <Field key={f.key} label={f.label}>
                  {f.type === "select" ? (
                    <Select
                      value={extras[f.key] || ""}
                      onChange={(v) => setExtras((p) => ({ ...p, [f.key]: v }))}
                      options={f.options}
                      placeholder="Select…"
                    />
                  ) : (
                    <Input
                      value={extras[f.key] || ""}
                      onChange={(v) => setExtras((p) => ({ ...p, [f.key]: v }))}
                      placeholder={f.placeholder}
                    />
                  )}
                </Field>
              ))}

              {/* Summary card */}
              <div className="bg-green-50 rounded-xl p-4 mt-4 mb-6 text-sm space-y-1">
                <p className="font-semibold text-green-800 mb-2">Review summary</p>
                <p className="text-gray-600"><span className="font-medium">Type:</span> {wt?.icon} {form.waste_type}</p>
                <p className="text-gray-600"><span className="font-medium">Title:</span> {form.title}</p>
                <p className="text-gray-600"><span className="font-medium">Quantity:</span> {form.quantity} {form.unit}</p>
                <p className="text-gray-600"><span className="font-medium">Location:</span> {form.location}</p>
                <p className="text-gray-600"><span className="font-medium">Condition:</span> {form.condition}</p>
                <p className="text-gray-600"><span className="font-medium">Price:</span> {form.price_type}{form.price_type === "Fixed Price" ? ` — ₹${form.price_value}` : ""}</p>
                {imagePreview && <p className="text-gray-600"><span className="font-medium">Photo:</span> ✓ Attached</p>}
              </div>

              <div className="flex gap-3">
                <button onClick={() => setStep(2)} className="flex-1 border border-gray-200 py-3 rounded-xl text-gray-600 font-medium hover:bg-gray-50 transition">
                  ← Back
                </button>
                <button
                  onClick={handleSubmit}
                  disabled={loading}
                  className="flex-1 bg-green-600 hover:bg-green-700 disabled:bg-green-300 text-white py-3 rounded-xl font-bold transition"
                >
                  {loading ? "Submitting…" : "Submit Listing ✓"}
                </button>
              </div>
            </div>
          )}

        </div>
      </div>
    </div>
  );
}
