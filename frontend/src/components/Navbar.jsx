import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const homeLink =
    user?.role === "ADMIN" ? "/admin" :
    user?.role === "SHOP" ? "/shop" :
    user?.role === "DELIVERY" ? "/delivery" : "/";

  return (
    <nav className="navbar">
      <Link to={homeLink} className="brand">
        <span className="brand-logo">⚡</span>
        <span className="brand-gradient">XeroxGo</span>
        <span className="brand-badge">Campus Express</span>
      </Link>

      <div className="nav-right">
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
            <span className="nav-user">
              {user.name} <span className="role-tag">{user.role}</span>
            </span>
            <button className="btn btn-ghost btn-sm" onClick={handleLogout}>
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
    </nav>
  );
}
