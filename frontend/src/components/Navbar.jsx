import { Link, useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate("/login");
    setMenuOpen(false);
  };

  const homeLink =
    user?.role === "ADMIN" ? "/admin" :
      user?.role === "SHOP" ? "/shop" :
        user?.role === "DELIVERY" ? "/delivery" : "/";

  const [darkMode, setDarkMode] = useState(() => {
    return localStorage.getItem("theme") !== "light";
  });

  useEffect(() => {
    document.documentElement.setAttribute(
      "data-theme",
      darkMode ? "dark" : "light"
    );

    localStorage.setItem("theme", darkMode ? "dark" : "light");
  }, [darkMode]);

  const toggleTheme = () => {
    setDarkMode((prev) => !prev);
  };

  return (
    <>
      <nav className="navbar">
        <Link to={homeLink} className="brand" onClick={() => setMenuOpen(false)}>
          <span className="brand-logo">⚡</span>
          <span className="brand-gradient">XeroxGo</span>
          <span className="brand-badge">Campus Express</span>
        </Link>

        {/* Desktop navigation */}
        <div className="nav-right desktop-nav">
          {user ? (
            <>
              {user.role === "CUSTOMER" && (
                <>
                  <Link to="/new-order" className="btn btn-ghost btn-sm">
                    ➕ New Print
                  </Link>

                  <Link to="/my-orders" className="btn btn-ghost btn-sm">
                    📦 Orders
                  </Link>
                </>
              )}

              <button
                type="button"
                className="theme-toggle"
                onClick={toggleTheme}
                aria-label="Toggle theme"
              >
                {darkMode ? "☀️" : "🌙"}
              </button>

              <span className="nav-user">
                {user.name} <span className="role-tag">{user.role}</span>
              </span>

              <button
                className="btn btn-ghost btn-sm"
                onClick={handleLogout}
              >
                Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="btn btn-ghost">
                Login
              </Link>

              <Link to="/register" className="btn btn-primary">
                Sign Up
              </Link>
            </>
          )}
        </div>

        {/* Mobile menu button */}
        <div className="mobile-nav-actions">
          <button
            type="button"
            className="theme-toggle mobile-theme-toggle"
            onClick={toggleTheme}
            aria-label="Toggle theme"
          >
            {darkMode ? "☀️" : "🌙"}
          </button>

          <button
            type="button"
            className="mobile-menu-button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-label="Open menu"
          >
            {menuOpen ? "✕" : "☰"}
          </button>
        </div>
        {/* Mobile customer name */}
        {user && (
          <div className="mobile-user-name">
            {user.role === "CUSTOMER" ? `Welcome, ${user.name}` : user.name}
          </div>
        )}
      </nav>

      {/* Mobile menu */}
      {menuOpen && (
        <div className="mobile-menu">

          {/* Close button */}
          <button
            type="button"
            className="mobile-menu-close"
            onClick={() => setMenuOpen(false)}
            aria-label="Close menu"
          >
            ✕
          </button>

          {user ? (
            <>
              <div className="mobile-menu-user">
                <div className="mobile-menu-avatar">👤</div>
                <div>
                  <strong>{user.name}</strong>
                  <span>{user.role}</span>
                </div>
              </div>

              {user.role === "CUSTOMER" && (
                <>
                  <Link
                    to="/new-order"
                    className="mobile-menu-item"
                    onClick={() => setMenuOpen(false)}
                  >
                    🖨️ New Print
                  </Link>

                  <Link
                    to="/my-orders"
                    className="mobile-menu-item"
                    onClick={() => setMenuOpen(false)}
                  >
                    📦 My Orders
                  </Link>
                </>
              )}

              <button
                className="mobile-menu-item mobile-logout"
                onClick={handleLogout}
              >
                🚪 Logout
              </button>
            </>
          ) : (
            <>
              <Link
                to="/login"
                className="mobile-menu-item"
                onClick={() => setMenuOpen(false)}
              >
                🔐 Login
              </Link>

              <Link
                to="/register"
                className="mobile-menu-item"
                onClick={() => setMenuOpen(false)}
              >
                🚀 Sign Up
              </Link>
            </>
          )}
        </div>
      )}
    </>
  );
}