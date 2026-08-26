import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { sendEmailOtp, verifyEmailOtp } from "../api/api";

export default function Register() {
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    phone: "",
    role: "CUSTOMER",
    shopName: "",
    address: "",
  });

  const [otp, setOtp] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [emailVerified, setEmailVerified] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);
  const [otpLoading, setOtpLoading] = useState(false);
  const [verifyLoading, setVerifyLoading] = useState(false);

  const { register } = useAuth();
  const navigate = useNavigate();

  const roleHome = (role) => {
    if (role === "ADMIN") return "/admin";
    if (role === "SHOP") return "/shop";
    if (role === "DELIVERY") return "/delivery";
    return "/";
  };

  const update = (field) => (e) => {
    const value = e.target.value;

    setForm((prev) => ({
      ...prev,
      [field]: value,
    }));

    // If email is changed after OTP was sent,
    // the previous verification is no longer valid.
    if (field === "email") {
      setEmailVerified(false);
      setOtpSent(false);
      setOtp("");
      setSuccess("");
    }
  };

  const handleSendOtp = async () => {
    setError("");
    setSuccess("");

    const email = form.email.trim().toLowerCase();

    if (!email) {
      setError("Please enter your email address.");
      return;
    }

    setOtpLoading(true);

    try {
      await sendEmailOtp({ email });

      setOtpSent(true);
      setOtp("");
      setSuccess("OTP sent to your email. Please check your inbox.");
    } catch (err) {
      setError(
        err.response?.data?.message ||
        err.response?.data ||
        "Failed to send OTP."
      );
    } finally {
      setOtpLoading(false);
    }
  };

  const handleVerifyOtp = async () => {
    setError("");
    setSuccess("");

    const email = form.email.trim().toLowerCase();

    if (!otp.trim()) {
      setError("Please enter the OTP.");
      return;
    }

    setVerifyLoading(true);

    try {
      await verifyEmailOtp({
        email,
        otp: otp.trim(),
      });

      setEmailVerified(true);
      setSuccess("Email verified successfully.");
    } catch (err) {
      setEmailVerified(false);

      setError(
        err.response?.data?.message ||
        err.response?.data ||
        "Invalid or expired OTP."
      );
    } finally {
      setVerifyLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    if (!emailVerified) {
      setError("Please verify your email before creating your account.");
      return;
    }

    setLoading(true);

    try {
      const data = await register({
        ...form,
        email: form.email.trim().toLowerCase(),
      });

      navigate(roleHome(data.role));
    } catch (err) {
      setError(
        err.response?.data?.message ||
        err.response?.data ||
        "Registration failed."
      );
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

        {success && (
          <div className="alert-success">
            {success}
          </div>
        )}

        <label>I am a</label>
        <select
          value={form.role}
          onChange={update("role")}
          disabled={loading}
        >
          <option value="CUSTOMER">Student / Customer</option>
          <option value="SHOP">Xerox Shop Partner</option>
          <option value="DELIVERY">Campus Delivery Partner</option>
        </select>

        <label>Full name</label>
        <input
          value={form.name}
          onChange={update("name")}
          required
          disabled={loading}
        />

        <label>Email</label>

        <div style={{ display: "flex", gap: "8px" }}>
          <input
            type="email"
            value={form.email}
            onChange={update("email")}
            required
            disabled={loading || emailVerified}
            autoComplete="email"
            style={{ flex: 1 }}
          />

          {!emailVerified && (
            <button
              type="button"
              className="btn btn-secondary"
              onClick={handleSendOtp}
              disabled={otpLoading || !form.email.trim()}
            >
              {otpLoading ? "Sending..." : otpSent ? "Resend OTP" : "Send OTP"}
            </button>
          )}
        </div>

        {emailVerified && (
          <p style={{ color: "green", marginTop: "6px" }}>
            ✓ Email verified
          </p>
        )}

        {otpSent && !emailVerified && (
          <>
            <label>Enter Email OTP</label>

            <div style={{ display: "flex", gap: "8px" }}>
              <input
                type="text"
                value={otp}
                onChange={(e) =>
                  setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))
                }
                placeholder="Enter 6-digit OTP"
                maxLength={6}
                inputMode="numeric"
                autoComplete="one-time-code"
                required
                disabled={verifyLoading}
                style={{ flex: 1 }}
              />

              <button
                type="button"
                className="btn btn-secondary"
                onClick={handleVerifyOtp}
                disabled={verifyLoading || otp.length !== 6}
              >
                {verifyLoading ? "Verifying..." : "Verify"}
              </button>
            </div>
          </>
        )}

        <label>Password</label>
        <input
          type="password"
          value={form.password}
          onChange={update("password")}
          required
          minLength={6}
          disabled={loading}
          autoComplete="new-password"
        />

        <label>Phone</label>
        <input
          value={form.phone}
          onChange={update("phone")}
          required
          disabled={loading}
          autoComplete="tel"
        />

        {form.role === "SHOP" && (
          <>
            <label>Shop name</label>
            <input
              value={form.shopName}
              onChange={update("shopName")}
              required
              disabled={loading}
            />
          </>
        )}

        <label>Address / base location</label>
        <input
          value={form.address}
          onChange={update("address")}
          disabled={loading}
          autoComplete="street-address"
        />

        <button
          className="btn btn-primary btn-block"
          type="submit"
          disabled={loading || !emailVerified}
        >
          {loading ? "Creating account..." : "Sign up"}
        </button>

        {!emailVerified && (
          <p className="muted center">
            Verify your email to enable Sign up.
          </p>
        )}

        <p className="muted center">
          Already have an account?{" "}
          <Link to="/login">Log in</Link>
        </p>
      </form>
    </div>
  );
}