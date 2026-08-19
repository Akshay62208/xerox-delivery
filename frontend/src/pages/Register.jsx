import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Register() {
  const [form, setForm] = useState({
    name: "", email: "", password: "", phone: "",
    role: "CUSTOMER", shopName: "", address: "",
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();

  const roleHome = (role) => {
    if (role === "ADMIN") return "/admin";
    if (role === "SHOP") return "/shop";
    if (role === "DELIVERY") return "/delivery";
    return "/";
  };

  const update = (field) => (e) => setForm({ ...form, [field]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const data = await register(form);
      navigate(roleHome(data.role));
    } catch (err) {
      setError(err.response?.data?.message || "Registration failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <form className="card auth-card" onSubmit={handleSubmit}>
        <h2>Create your account</h2>
        <p className="muted">Join XeroxGo</p>

        {error && <div className="alert-error">{error}</div>}

        <label>I am a</label>
        <select value={form.role} onChange={update("role")}>
          <option value="CUSTOMER">Student / Customer</option>
          <option value="SHOP">Xerox Shop Partner</option>
          <option value="DELIVERY">Campus Delivery Partner</option>
        </select>

        <label>Full name</label>
        <input value={form.name} onChange={update("name")} required />

        <label>Email</label>
        <input type="email" value={form.email} onChange={update("email")} required />

        <label>Password</label>
        <input type="password" value={form.password} onChange={update("password")} required minLength={6} />

        <label>Phone</label>
        <input value={form.phone} onChange={update("phone")} required />

        {form.role === "SHOP" && (
          <>
            <label>Shop name</label>
            <input value={form.shopName} onChange={update("shopName")} required />
          </>
        )}

        {(form.role === "SHOP" || form.role === "DELIVERY" || form.role === "CUSTOMER") && (
          <>
            <label>Address / base location</label>
            <input value={form.address} onChange={update("address")} />
          </>
        )}

        <button className="btn btn-primary btn-block" type="submit" disabled={loading}>
          {loading ? "Creating account..." : "Sign up"}
        </button>
        <p className="muted center" style={{ marginTop: 14 }}>
          Already have an account? <Link to="/login">Login here</Link>
        </p>

        <p className="muted center">
          Already have an account? <Link to="/login">Log in</Link>
        </p>
      </form>
    </div>
  );
}
