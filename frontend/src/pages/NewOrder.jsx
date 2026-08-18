import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { createOrder } from "../api/api";
import LocationPicker from "../components/LocationPicker";

const initialForm = {
  copies: 1,
  printColor: "BLACK_AND_WHITE",
  paperSize: "A4",
  printSide: "SINGLE_SIDE",
  bindingRequired: false,
  bindingType: "NONE",
  deliveryLocation: "",
  additionalInstructions: "",
};

export default function NewOrder() {
  const [form, setForm] = useState(initialForm);
  const [file, setFile] = useState(null);
  const [isDragging, setIsDragging] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(null);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const update = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleFile = (selectedFile) => {
    if (selectedFile) {
      setFile(selectedFile);
      setError("");
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFile(e.dataTransfer.files[0]);
    }
  };

  // Live estimated cost calculation
  const calculateEstimatedTotal = () => {
    const pageRate = form.printColor === "COLOUR" ? 5 : 1.5;
    const paperMultiplier = form.paperSize === "A3" ? 2 : 1;
    // Base estimate assuming ~10 pages per document if not known yet
    const estimatedPages = 10;
    const printCost = estimatedPages * form.copies * pageRate * paperMultiplier;

    let bindingCost = 0;
    if (form.bindingRequired) {
      if (form.bindingType === "STAPLE") bindingCost = 5 * form.copies;
      else if (form.bindingType === "SPIRAL") bindingCost = 30 * form.copies;
      else if (form.bindingType === "SOFTCOVER") bindingCost = 60 * form.copies;
      else if (form.bindingType === "HARDCOVER") bindingCost = 150 * form.copies;
    }

    return {
      perPage: (pageRate * paperMultiplier).toFixed(2),
      binding: bindingCost,
      total: Math.max(10, printCost + bindingCost).toFixed(0),
    };
  };

  const costBreakdown = calculateEstimatedTotal();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess(null);

    if (!file) {
      setError("Please upload a PDF or image document to print.");
      return;
    }
    if (form.bindingRequired && form.bindingType === "NONE") {
      setError("Please choose a binding type (Spiral, Staple, Softcover, or Hardcover).");
      return;
    }
    if (!form.deliveryLocation.trim()) {
      setError("Please share or select your campus delivery location using the map.");
      return;
    }

    setLoading(true);
    try {
      const payload = {
        ...form,
        copies: Number(form.copies),
        bindingType: form.bindingRequired ? form.bindingType : null,
      };
      const res = await createOrder(payload, file);
      setSuccess(res.data);
      setForm(initialForm);
      setFile(null);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to submit order.");
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="page">
        <div className="card success-card" style={{ maxWidth: 650, margin: "20px auto" }}>
          <div style={{ fontSize: "3rem", marginBottom: 10 }}>🎉</div>
          <h2>Order #{success.id} Placed Successfully!</h2>
          <p className="muted" style={{ marginBottom: 20 }}>
            Your print request has been submitted to the admin dispatch and nearest campus xerox shop.
          </p>

          <div className="alert-info" style={{ textAlign: "left" }}>
            <strong>💰 Estimated Amount:</strong> ₹{success.estimatedPrice} · <strong>Status:</strong> Placed (Assigned soon)
          </div>

          <ul className="summary-list">
            <li><strong>📄 Document:</strong> {success.originalFileName}</li>
            <li><strong>🔢 Copies:</strong> {success.copies}</li>
            <li><strong>🎨 Color Mode:</strong> {success.printColor === "COLOUR" ? "Full Colour" : "Black & White"}</li>
            <li><strong>📑 Paper Size:</strong> {success.paperSize} ({success.printSide === "BACK_TO_BACK" ? "Duplex" : "Single Sided"})</li>
            <li><strong>📖 Binding:</strong> {success.bindingRequired ? `${success.bindingType} Binding` : "None"}</li>
            <li><strong>📍 Delivery Spot:</strong> {success.deliveryLocation}</li>
          </ul>

          <div className="row-gap" style={{ justifyContent: "center", marginTop: 24 }}>
            <button className="btn btn-primary" onClick={() => navigate("/my-orders")}>
              📦 View My Orders &amp; Track Live
            </button>
            <button className="btn btn-ghost" onClick={() => setSuccess(null)}>
              📄 Place Another Print
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="page">
      <div className="section-header" style={{ textAlign: "left", margin: "10px 0 24px" }}>
        <span className="section-tag">⚡ Fast Print &amp; Hostel Delivery</span>
        <h1 style={{ fontSize: "2.2rem" }}>New Print Order</h1>
        <p className="muted">Configure printing specifications and pinpoint your exact hostel room on the map.</p>
      </div>

      {error && <div className="alert-error">⚠️ {error}</div>}

      <form onSubmit={handleSubmit}>
        <div className="order-form-container">
          {/* LEFT COLUMN: SPECS & LOCATION */}
          <div className="specs-column">
            {/* 1. FILE UPLOAD DROPZONE */}
            <div className="card">
              <h3 style={{ fontSize: "1.15rem", marginBottom: 14 }}>1. Upload Your Document</h3>
              <div
                className={`file-dropzone ${isDragging ? "active" : ""}`}
                onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={handleDrop}
              >
                <input
                  type="file"
                  accept=".pdf,.jpg,.jpeg,.png,.webp,.doc,.docx"
                  onChange={(e) => handleFile(e.target.files[0])}
                  className="hidden-file-input"
                />
                <div className="dropzone-icon">📁</div>
                <div className="dropzone-label">
                  {file ? file.name : "Drag & drop PDF, Assignment, or Photo here"}
                </div>
                <div className="dropzone-sub">
                  or click to browse files from your phone/laptop (PDF, Images up to 25MB)
                </div>
              </div>

              {file && (
                <div className="file-selected-chip">
                  <div className="file-chip-info">
                    <span style={{ fontSize: "1.4rem" }}>📄</span>
                    <div>
                      <div className="file-chip-name">{file.name}</div>
                      <div className="file-chip-size">{(file.size / 1024 / 1024).toFixed(2)} MB</div>
                    </div>
                  </div>
                  <button type="button" className="btn btn-ghost btn-sm" onClick={() => setFile(null)}>
                    Change File
                  </button>
                </div>
              )}
            </div>

            {/* 2. PRINT SPECS & BINDING */}
            <div className="card">
              <h3 style={{ fontSize: "1.15rem", marginBottom: 14 }}>2. Choose Print Specifications</h3>

              {/* Number of Copies */}
              <label>Number of Copies</label>
              <div style={{ display: "flex", gap: "10px", alignItems: "center", maxWidth: 220, marginBottom: 14 }}>
                <button
                  type="button"
                  className="btn btn-ghost"
                  style={{ width: 40, height: 40, padding: 0 }}
                  onClick={() => update("copies", Math.max(1, form.copies - 1))}
                >
                  -
                </button>
                <input
                  type="number"
                  min="1"
                  max="100"
                  value={form.copies}
                  onChange={(e) => update("copies", Math.max(1, parseInt(e.target.value) || 1))}
                  style={{ textAlign: "center", fontWeight: "700", fontSize: "1.1rem" }}
                  required
                />
                <button
                  type="button"
                  className="btn btn-ghost"
                  style={{ width: 40, height: 40, padding: 0 }}
                  onClick={() => update("copies", form.copies + 1)}
                >
                  +
                </button>
              </div>

              {/* Color Mode */}
              <div className="option-group-title">🎨 Print Color Mode</div>
              <div className="option-cards-grid">
                <div
                  className={`option-card ${form.printColor === "BLACK_AND_WHITE" ? "selected" : ""}`}
                  onClick={() => update("printColor", "BLACK_AND_WHITE")}
                >
                  <div className="option-card-icon">🖤</div>
                  <div className="option-card-label">Black &amp; White</div>
                  <div className="option-card-sub">₹1.50 / page</div>
                </div>
                <div
                  className={`option-card ${form.printColor === "COLOUR" ? "selected" : ""}`}
                  onClick={() => update("printColor", "COLOUR")}
                >
                  <div className="option-card-icon">🌈</div>
                  <div className="option-card-label">Full Colour</div>
                  <div className="option-card-sub">₹5.00 / page</div>
                </div>
              </div>

              {/* Paper Size & Sides Grid */}
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px", marginTop: "14px" }}>
                <div>
                  <div className="option-group-title">📑 Paper Size</div>
                  <div className="option-cards-grid">
                    <div
                      className={`option-card ${form.paperSize === "A4" ? "selected" : ""}`}
                      onClick={() => update("paperSize", "A4")}
                    >
                      <div className="option-card-icon">📄</div>
                      <div className="option-card-label">A4 Regular</div>
                    </div>
                    <div
                      className={`option-card ${form.paperSize === "A3" ? "selected" : ""}`}
                      onClick={() => update("paperSize", "A3")}
                    >
                      <div className="option-card-icon">📰</div>
                      <div className="option-card-label">A3 Large</div>
                    </div>
                  </div>
                </div>

                <div>
                  <div className="option-group-title">↔️ Print Side</div>
                  <div className="option-cards-grid">
                    <div
                      className={`option-card ${form.printSide === "SINGLE_SIDE" ? "selected" : ""}`}
                      onClick={() => update("printSide", "SINGLE_SIDE")}
                    >
                      <div className="option-card-icon">📝</div>
                      <div className="option-card-label">Single Sided</div>
                    </div>
                    <div
                      className={`option-card ${form.printSide === "BACK_TO_BACK" ? "selected" : ""}`}
                      onClick={() => update("printSide", "BACK_TO_BACK")}
                    >
                      <div className="option-card-icon">📖</div>
                      <div className="option-card-label">Back to Back</div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Binding Options */}
              <div className="option-group-title" style={{ marginTop: 24 }}>
                📖 Project &amp; Thesis Binding
              </div>
              <div className="option-cards-grid">
                <div
                  className={`option-card ${!form.bindingRequired ? "selected" : ""}`}
                  onClick={() => { update("bindingRequired", false); update("bindingType", "NONE"); }}
                >
                  <div className="option-card-icon">🚫</div>
                  <div className="option-card-label">No Binding</div>
                  <div className="option-card-sub">Loose sheets</div>
                </div>

                <div
                  className={`option-card ${form.bindingRequired && form.bindingType === "STAPLE" ? "selected" : ""}`}
                  onClick={() => { update("bindingRequired", true); update("bindingType", "STAPLE"); }}
                >
                  <div className="option-card-icon">📎</div>
                  <div className="option-card-label">Staple</div>
                  <div className="option-card-sub">+₹5</div>
                </div>

                <div
                  className={`option-card ${form.bindingRequired && form.bindingType === "SPIRAL" ? "selected" : ""}`}
                  onClick={() => { update("bindingRequired", true); update("bindingType", "SPIRAL"); }}
                >
                  <div className="option-card-icon">🌀</div>
                  <div className="option-card-label">Spiral Bind</div>
                  <div className="option-card-sub">+₹30</div>
                </div>

                <div
                  className={`option-card ${form.bindingRequired && form.bindingType === "SOFTCOVER" ? "selected" : ""}`}
                  onClick={() => { update("bindingRequired", true); update("bindingType", "SOFTCOVER"); }}
                >
                  <div className="option-card-icon">📘</div>
                  <div className="option-card-label">Softcover</div>
                  <div className="option-card-sub">+₹60</div>
                </div>

                <div
                  className={`option-card ${form.bindingRequired && form.bindingType === "HARDCOVER" ? "selected" : ""}`}
                  onClick={() => { update("bindingRequired", true); update("bindingType", "HARDCOVER"); }}
                >
                  <div className="option-card-icon">📕</div>
                  <div className="option-card-label">Hardcover Thesis</div>
                  <div className="option-card-sub">+₹150</div>
                </div>
              </div>
            </div>

            {/* 3. INTERACTIVE GPS MAP LOCATION PICKER */}
            <div className="card">
              <h3 style={{ fontSize: "1.15rem", marginBottom: 14 }}>3. Delivery Location</h3>
              <LocationPicker
                value={form.deliveryLocation}
                onChange={(loc) => update("deliveryLocation", loc)}
              />

              <label style={{ marginTop: 16 }}>Special Instructions (Optional)</label>
              <textarea
                value={form.additionalInstructions}
                onChange={(e) => update("additionalInstructions", e.target.value)}
                placeholder='e.g. "Please call when at hostel gate. Print page 1-5 in color and rest in B&W."'
                rows={2}
              />
            </div>
          </div>

          {/* RIGHT COLUMN: STICKY LIVE COST SUMMARY & SUBMIT */}
          <div className="sticky-estimator">
            <div className="estimator-header">
              <h3 style={{ fontSize: "1.2rem" }}>💰 Live Summary</h3>
              <span className="badge" style={{ background: "rgba(16, 185, 129, 0.2)", color: "#34d399", padding: "3px 8px", borderRadius: 12, fontSize: "0.75rem", fontWeight: 700 }}>
                REALTIME
              </span>
            </div>

            <div className="student-deal-banner">
              <span>🎓</span>
              <span><strong>Student Perks:</strong> Free delivery on campus orders above ₹50!</span>
            </div>

            <ul className="price-breakdown-list">
              <li>
                <span>Color Mode</span>
                <strong>{form.printColor === "COLOUR" ? "Colour (₹5.00)" : "B&W (₹1.50)"}</strong>
              </li>
              <li>
                <span>Paper &amp; Side</span>
                <strong>{form.paperSize} · {form.printSide === "BACK_TO_BACK" ? "Duplex" : "Single"}</strong>
              </li>
              <li>
                <span>Copies</span>
                <strong>{form.copies} copy{form.copies > 1 ? "ies" : ""}</strong>
              </li>
              <li>
                <span>Binding</span>
                <strong>{form.bindingRequired ? `${form.bindingType} (+₹${costBreakdown.binding})` : "None (₹0)"}</strong>
              </li>
              <li>
                <span>Hostel Delivery</span>
                <strong style={{ color: "var(--emerald)" }}>FREE (Campus)</strong>
              </li>
            </ul>

            <div className="price-total-row">
              <div className="price-total-label">Estimated Total</div>
              <div className="price-total-amount">₹{costBreakdown.total}</div>
            </div>
            <p className="muted small" style={{ marginTop: 4 }}>
              *Final price confirmed by shop based on exact page count.
            </p>

            <button
              className="btn btn-primary btn-block"
              type="submit"
              disabled={loading}
              style={{ fontSize: "1.05rem", padding: "14px" }}
            >
              {loading ? "⚡ Submitting Order..." : "🚀 Place Print Order"}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
