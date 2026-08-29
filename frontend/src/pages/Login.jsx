import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import {
  forgotPassword,
  verifyResetOtp,
  resetPassword,
} from "../api/api";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  const [showForgotPassword, setShowForgotPassword] = useState(false);
  const [resetStep, setResetStep] = useState(1);

  const [resetOtp, setResetOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [resetLoading, setResetLoading] = useState(false);

  const { login } = useAuth();
  const navigate = useNavigate();

  const roleHome = (role) => {
    if (role === "ADMIN") return "/admin";
    if (role === "SHOP") return "/shop";
    if (role === "DELIVERY") return "/delivery";
    return "/";
  };

  // -------------------------
  // NORMAL LOGIN
  // -------------------------
  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");
    setLoading(true);

    try {
      const data = await login(email, password);
      navigate(roleHome(data.role));
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Login failed. Check your credentials."
      );
    } finally {
      setLoading(false);
    }
  };

  // -------------------------
  // FORGOT PASSWORD
  // -------------------------
  const openForgotPassword = () => {
    setError("");
    setSuccess("");
    setShowForgotPassword(true);
    setResetStep(1);
    setResetOtp("");
    setNewPassword("");
  };

  const closeForgotPassword = () => {
    setShowForgotPassword(false);
    setResetStep(1);
    setResetOtp("");
    setNewPassword("");
    setError("");
    setSuccess("");
  };

  // STEP 1 - SEND OTP
  const handleSendResetOtp = async () => {
    setError("");
    setSuccess("");

    const cleanEmail = email.trim().toLowerCase();

    if (!cleanEmail) {
      setError("Please enter your email address.");
      return;
    }

    setResetLoading(true);

    try {
      await forgotPassword({
        email: cleanEmail,
      });

      setEmail(cleanEmail);
      setResetStep(2);

      setSuccess(
        "If an account exists with this email, a password reset OTP has been sent."
      );
    } catch (err) {
      setError(
        err.response?.data?.message ||
        err.response?.data ||
        "Failed to send reset OTP."
      );
    } finally {
      setResetLoading(false);
    }
  };

  // STEP 2 - VERIFY OTP
  const handleVerifyResetOtp = async () => {
    setError("");
    setSuccess("");

    if (resetOtp.length !== 6) {
      setError("Please enter the 6-digit OTP.");
      return;
    }

    setResetLoading(true);

    try {
      await verifyResetOtp({
        email: email.trim().toLowerCase(),
        otp: resetOtp.trim(),
      });

      setResetStep(3);
      setSuccess("OTP verified successfully.");
    } catch (err) {
      setError(
        err.response?.data?.message ||
        err.response?.data ||
        "Invalid or expired OTP."
      );
    } finally {
      setResetLoading(false);
    }
  };

  // STEP 3 - RESET PASSWORD
  const handleResetPassword = async () => {
    setError("");
    setSuccess("");

    if (newPassword.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }

    setResetLoading(true);

    try {
      await resetPassword({
        email: email.trim().toLowerCase(),
        newPassword,
      });

      setSuccess(
        "Password reset successfully. You can now log in."
      );

      setTimeout(() => {
        closeForgotPassword();
      }, 1500);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        err.response?.data ||
        "Failed to reset password."
      );
    } finally {
      setResetLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <form
        className="card auth-card"
        onSubmit={showForgotPassword ? (e) => e.preventDefault() : handleSubmit}
      >
        {!showForgotPassword ? (
          <>
            <h2>Welcome back</h2>
            <p className="muted">Log in to XeroxGo</p>

            {error && <div className="alert-error">{error}</div>}

            {success && (
              <div className="alert-success">{success}</div>
            )}

            <label>Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              disabled={loading}
              autoComplete="email"
            />

            <label>Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              disabled={loading}
              autoComplete="current-password"
            />

            <div style={{ textAlign: "right", marginTop: "6px" }}>
              <button
                type="button"
                onClick={openForgotPassword}
                style={{
                  background: "none",
                  border: "none",
                  padding: 0,
                  cursor: "pointer",
                  color: "var(--primary)",
                }}
              >
                Forgot password?
              </button>
            </div>

            <button
              className="btn btn-primary btn-block"
              type="submit"
              disabled={loading}
            >
              {loading ? "Logging in..." : "Login"}
            </button>

            {/* Quick Demo Credentials */}
            <div
              style={{
                marginTop: 20,
                paddingTop: 14,
                borderTop: "1px solid var(--border)",
              }}
            >
              <div
                style={{
                  fontSize: "0.78rem",
                  color: "var(--muted)",
                  marginBottom: 8,
                  textAlign: "center",
                }}
              >
                ⚡ QUICK DEMO LOGINS:
              </div>

              <div
                style={{
                  display: "flex",
                  gap: "6px",
                  flexWrap: "wrap",
                  justifyContent: "center",
                }}
              >
                <button
                  type="button"
                  className="preset-chip"
                  onClick={() => setEmail("admin@xerox.com")}
                >
                  🔒 Admin
                </button>

                <button
                  type="button"
                  className="preset-chip"
                  onClick={() => setEmail("shop1@xerox.com")}
                >
                  🏪 Shop
                </button>

                <button
                  type="button"
                  className="preset-chip"
                  onClick={() => setEmail("delivery1@xerox.com")}
                >
                  🛵 Rider (8861559878)
                </button>
              </div>
            </div>

            <p
              className="muted center"
              style={{ marginTop: 14 }}
            >
              No student account?{" "}
              <Link to="/register">Sign up here</Link>
            </p>
          </>
        ) : (
          <>
            <h2>Reset Password</h2>

            <p className="muted">
              {resetStep === 1 && "Enter your email to receive an OTP."}
              {resetStep === 2 && "Enter the OTP sent to your email."}
              {resetStep === 3 && "Create your new password."}
            </p>

            {error && <div className="alert-error">{error}</div>}

            {success && (
              <div className="alert-success">{success}</div>
            )}

            {/* STEP 1 */}
            {resetStep === 1 && (
              <>
                <label>Email</label>

                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  disabled={resetLoading}
                  autoComplete="email"
                />

                <button
                  type="button"
                  className="btn btn-primary btn-block"
                  onClick={handleSendResetOtp}
                  disabled={resetLoading || !email.trim()}
                  style={{ marginTop: 16 }}
                >
                  {resetLoading ? "Sending OTP..." : "Send Reset OTP"}
                </button>
              </>
            )}

            {/* STEP 2 */}
            {resetStep === 2 && (
              <>
                <label>Email</label>

                <input
                  type="email"
                  value={email}
                  disabled
                />

                <label>Enter OTP</label>

                <input
                  type="text"
                  value={resetOtp}
                  onChange={(e) =>
                    setResetOtp(
                      e.target.value
                        .replace(/\D/g, "")
                        .slice(0, 6)
                    )
                  }
                  placeholder="Enter 6-digit OTP"
                  maxLength={6}
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  disabled={resetLoading}
                />

                <button
                  type="button"
                  className="btn btn-primary btn-block"
                  onClick={handleVerifyResetOtp}
                  disabled={
                    resetLoading ||
                    resetOtp.length !== 6
                  }
                  style={{ marginTop: 16 }}
                >
                  {resetLoading
                    ? "Verifying..."
                    : "Verify OTP"}
                </button>

                <button
                  type="button"
                  className="btn btn-secondary btn-block"
                  onClick={() => setResetStep(1)}
                  disabled={resetLoading}
                  style={{ marginTop: 8 }}
                >
                  Change Email
                </button>
              </>
            )}

            {/* STEP 3 */}
            {resetStep === 3 && (
              <>
                <label>New Password</label>

                <input
                  type="password"
                  value={newPassword}
                  onChange={(e) =>
                    setNewPassword(e.target.value)
                  }
                  placeholder="Enter new password"
                  minLength={6}
                  autoComplete="new-password"
                  disabled={resetLoading}
                />

                <button
                  type="button"
                  className="btn btn-primary btn-block"
                  onClick={handleResetPassword}
                  disabled={
                    resetLoading ||
                    newPassword.length < 6
                  }
                  style={{ marginTop: 16 }}
                >
                  {resetLoading
                    ? "Resetting Password..."
                    : "Reset Password"}
                </button>
              </>
            )}

            <p
              className="muted center"
              style={{ marginTop: 18 }}
            >
              <button
                type="button"
                onClick={closeForgotPassword}
                style={{
                  background: "none",
                  border: "none",
                  cursor: "pointer",
                  color: "var(--primary)",
                }}
              >
                ← Back to Login
              </button>
            </p>
          </>
        )}
      </form>
    </div>
  );
}