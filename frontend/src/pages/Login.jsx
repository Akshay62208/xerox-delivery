import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const roleHome = (role) => {
    if (role === "ADMIN") return "/admin";
    if (role === "SHOP") return "/shop";
    if (role === "DELIVERY") return "/delivery";
    return "/";
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const data = await login(email, password);
      navigate(roleHome(data.role));
    } catch (err) {
      setError(err.response?.data?.message || "Login failed. Check your credentials.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <form className="card auth-card" onSubmit={handleSubmit}>
        <h2>Welcome back</h2>
        <p className="muted">Log in to XeroxGo</p>

        {error && <div className="alert-error">{error}</div>}

        <label>Email</label>
        <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />

        <label>Password</label>
        <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />

        <button className="btn btn-primary btn-block" type="submit" disabled={loading}>
          {loading ? "Logging in..." : "Login"}
        </button>

        {/* Quick Demo Credentials for Fast Testing */}
        <div style={{ marginTop: 20, paddingTop: 14, borderTop: "1px solid var(--border)" }}>
          <div style={{ fontSize: "0.78rem", color: "var(--muted)", marginBottom: 8, textAlign: "center" }}>
            ⚡ QUICK DEMO LOGINS:
          </div>
          <div style={{ display: "flex", gap: "6px", flexWrap: "wrap", justifyContent: "center" }}>
            <button
              type="button"
              className="preset-chip"
              onClick={() => { setEmail("admin@xerox.com"); setPassword("admin123"); }}
            >
              🔒 Admin
            </button>
            <button
              type="button"
              className="preset-chip"
              onClick={() => { setEmail("shop1@xerox.com"); setPassword("password123"); }}
            >
              🏪 Shop
            </button>
            <button
              type="button"
              className="preset-chip"
              onClick={() => { setEmail("delivery1@xerox.com"); setPassword("password123"); }}
            >
              🛵 Rider (8861559878)
            </button>
          </div>
        </div>

        <p className="muted center" style={{ marginTop: 14 }}>
          No student account? <Link to="/register">Sign up here</Link>
        </p>
      </form>
    </div>
  );
}
