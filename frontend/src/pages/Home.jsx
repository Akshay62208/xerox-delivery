import { useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Home() {
  const { user } = useAuth();

  // Quick interactive price estimator state on Home page
  const [calcCopies, setCalcCopies] = useState(1);
  const [calcPages, setCalcPages] = useState(10);
  const [calcColor, setCalcColor] = useState("BLACK_AND_WHITE");
  const [calcBinding, setCalcBinding] = useState("SPIRAL");

  const calcPrice = () => {
    const pageRate = calcColor === "COLOUR" ? 5 : 1.5;
    const printCost = calcPages * calcCopies * pageRate;
    let bindCost = 0;
    if (calcBinding === "SPIRAL") bindCost = 30;
    else if (calcBinding === "STAPLE") bindCost = 5;
    else if (calcBinding === "SOFTCOVER") bindCost = 60;
    else if (calcBinding === "HARDCOVER") bindCost = 150;
    return (printCost + bindCost).toFixed(0);
  };

  return (
    <div className="page">
      {/* HERO SECTION */}
      <div className="hero-wrapper">
        <div className="hero-content">
          <div className="hero-pill">
            <span className="dot"></span>
            <span>🎓 High-Speed Campus Xerox &amp; Hostel Delivery</span>
          </div>

          <h1 className="hero-title">
            Print. Bind. Deliver. <span>Right to Your Hostel Door.</span>
          </h1>

          <p className="hero-subtitle">
            Skip the endless xerox shop queues. Upload assignment PDFs, lab manuals, thesis
            reports, choose bindings, pinpoint your campus room, and get it delivered in minutes.
          </p>

          <div className="hero-cta-group">
            {user ? (
              <>
                <Link className="btn btn-primary btn-lg" to="/new-order">
                  ⚡ Place Print Order Now
                </Link>
                <Link className="btn btn-ghost" to="/my-orders">
                  📦 Track Live Orders
                </Link>
              </>
            ) : (
              <>
                <Link className="btn btn-primary btn-lg" to="/register">
                  🚀 Start Printing (Sign Up Free)
                </Link>
                <Link className="btn btn-ghost" to="/login">
                  🔑 Login
                </Link>
              </>
            )}
          </div>

          <div className="hero-stats-row">
            <div className="stat-item">
              <span className="stat-value">⚡ 15 Mins</span>
              <span className="stat-label">Avg. Hostel Delivery</span>
            </div>
            <div className="stat-item">
              <span className="stat-value">📑 50k+</span>
              <span className="stat-label">Pages Printed</span>
            </div>
            <div className="stat-item">
              <span className="stat-value">⭐ 4.9/5</span>
              <span className="stat-label">Student Rating</span>
            </div>
          </div>
        </div>

        {/* HERO IMAGE */}
        <div className="hero-visual-card">
          <img
            src="/images/hero_students.jpg"
            alt="University students printing notes"
            className="hero-img"
          />
          <div className="hero-floating-badge">
            <div>
              <div className="floating-badge-text">🖨️ High-Speed Laser Xerox</div>
              <div style={{ fontSize: "0.75rem", color: "#94a3b8" }}>80 GSM Crisp White Paper</div>
            </div>
            <span style={{ fontSize: "1.3rem" }}>✨</span>
          </div>
        </div>
      </div>

      {/* QUICK PRICE ESTIMATOR & SERVICES GRID */}
      <div className="section-header">
        <span className="section-tag">Campus Services</span>
        <h2 className="section-title">Everything You Need for Exams &amp; Projects</h2>
        <p className="section-desc">
          Top-tier printing standards tailored specifically for university submissions and daily study needs.
        </p>
      </div>

      <div className="services-grid">
        {/* Service 1 */}
        <div className="service-card">
          <img src="/images/print_services.jpg" alt="Print and binding types" className="service-img-preview" />
          <div className="service-icon">📖</div>
          <h3 className="service-title">Thesis &amp; Project Binding</h3>
          <p className="service-desc">
            Gold-embossed hardcover thesis books, spiral-bound lab records, and stapled assignment sets.
          </p>
          <div className="service-price-tag">Starting at ₹5 / binding</div>
        </div>

        {/* Service 2 */}
        <div className="service-card">
          <img src="/images/campus_delivery.jpg" alt="Campus hostel delivery" className="service-img-preview" />
          <div className="service-icon">🛵</div>
          <h3 className="service-title">GPS Hostel Room Delivery</h3>
          <p className="service-desc">
            Drop a pin on your hostel block, cafeteria, or library. Our student delivery riders bring it directly to you.
          </p>
          <div className="service-price-tag">Live GPS Location Sharing</div>
        </div>

        {/* Quick Estimator Card */}
        <div className="service-card" style={{ background: "linear-gradient(145deg, #151f32, #111827)", border: "1.5px solid var(--primary)" }}>
          <div className="service-icon">🧮</div>
          <h3 className="service-title">Instant Print Estimator</h3>
          <p className="service-desc" style={{ marginBottom: 10 }}>
            Quickly estimate your order cost before uploading:
          </p>
          
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "8px", marginBottom: "10px" }}>
            <div>
              <label style={{ fontSize: "0.75rem", margin: "2px 0" }}>Pages</label>
              <input
                type="number"
                min="1"
                value={calcPages}
                onChange={(e) => setCalcPages(Number(e.target.value))}
                style={{ padding: "6px 8px", fontSize: "0.85rem" }}
              />
            </div>
            <div>
              <label style={{ fontSize: "0.75rem", margin: "2px 0" }}>Copies</label>
              <input
                type="number"
                min="1"
                value={calcCopies}
                onChange={(e) => setCalcCopies(Number(e.target.value))}
                style={{ padding: "6px 8px", fontSize: "0.85rem" }}
              />
            </div>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "8px", marginBottom: "12px" }}>
            <div>
              <label style={{ fontSize: "0.75rem", margin: "2px 0" }}>Color</label>
              <select
                value={calcColor}
                onChange={(e) => setCalcColor(e.target.value)}
                style={{ padding: "6px 8px", fontSize: "0.85rem" }}
              >
                <option value="BLACK_AND_WHITE">B&amp;W (₹1.5)</option>
                <option value="COLOUR">Colour (₹5)</option>
              </select>
            </div>
            <div>
              <label style={{ fontSize: "0.75rem", margin: "2px 0" }}>Binding</label>
              <select
                value={calcBinding}
                onChange={(e) => setCalcBinding(e.target.value)}
                style={{ padding: "6px 8px", fontSize: "0.85rem" }}
              >
                <option value="NONE">None (₹0)</option>
                <option value="STAPLE">Staple (+₹5)</option>
                <option value="SPIRAL">Spiral (+₹30)</option>
                <option value="SOFTCOVER">Softcover (+₹60)</option>
                <option value="HARDCOVER">Hardcover (+₹150)</option>
              </select>
            </div>
          </div>

          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: "auto", borderTop: "1px solid var(--border)", paddingTop: "10px" }}>
            <span style={{ fontSize: "0.85rem", color: "#94a3b8" }}>Est. Price:</span>
            <span style={{ fontSize: "1.4rem", fontWeight: "800", color: "var(--emerald)" }}>₹{calcPrice()}</span>
          </div>

          <Link to="/new-order" className="btn btn-primary btn-sm" style={{ marginTop: "10px", width: "100%" }}>
            Order with this Setup →
          </Link>
        </div>
      </div>

      {/* HOW IT WORKS WORKFLOW */}
      <div className="workflow-box">
        <div className="section-header" style={{ margin: "0 0 20px" }}>
          <span className="section-tag">Smooth Workflow</span>
          <h2 className="section-title">How XeroxGo Works</h2>
        </div>

        <div className="workflow-grid">
          {[
            { num: "1", title: "Upload File", desc: "PDF or photo of notes / project" },
            { num: "2", title: "Pick Specs", desc: "Color, paper size, binding type" },
            { num: "3", title: "Pin GPS Location", desc: "Drop pin on your hostel / room" },
            { num: "4", title: "Shop Prints", desc: "Assigned to nearest campus xerox" },
            { num: "5", title: "Doorstep Delivery", desc: "Rider delivers straight to you" },
          ].map((step) => (
            <div className="workflow-node" key={step.num}>
              <div className="node-num">{step.num}</div>
              <div className="node-title">{step.title}</div>
              <div className="node-desc">{step.desc}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
