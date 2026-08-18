import { useEffect, useState } from "react";
import { getMyOrders } from "../api/api";
import { useAuth } from "../context/AuthContext";
import useOrderSocket from "../api/useOrderSocket";
import StatusBadge from "../components/StatusBadge";
import { Link } from "react-router-dom";

export default function MyOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  const load = () => {
    getMyOrders()
      .then((res) => setOrders(res.data))
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  // Live status updates for this customer
  useOrderSocket(user ? `/topic/customer/${user.userId}` : null, (updated) => {
    setOrders((prev) => {
      const exists = prev.some((o) => o.id === updated.id);
      return exists ? prev.map((o) => (o.id === updated.id ? updated : o)) : [updated, ...prev];
    });
  });

  const getMapLink = (locationStr) => {
    if (!locationStr) return null;
    const match = locationStr.match(/Coords:\s*([\d.-]+),\s*([\d.-]+)/);
    if (match) {
      return `https://www.google.com/maps/search/?api=1&query=${match[1]},${match[2]}`;
    }
    return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(locationStr)}`;
  };

  if (loading) {
    return (
      <div className="page">
        <p className="muted">Loading your orders...</p>
      </div>
    );
  }

  return (
    <div className="page">
      <div className="section-header" style={{ textAlign: "left", margin: "10px 0 24px" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 12 }}>
          <div>
            <span className="section-tag">Student Dashboard</span>
            <h1 style={{ fontSize: "2.2rem" }}>My Print Orders</h1>
          </div>
          <Link to="/new-order" className="btn btn-primary">
            ➕ New Print Order
          </Link>
        </div>
      </div>

      {orders.length === 0 && (
        <div className="card" style={{ textAlign: "center", padding: "48px 20px" }}>
          <div style={{ fontSize: "3rem", marginBottom: 12 }}>📄</div>
          <h3>No Orders Placed Yet</h3>
          <p className="muted" style={{ maxWidth: 450, margin: "8px auto 20px" }}>
            Ready to print your notes, assignments, or thesis? Place your order and get it delivered to your hostel room.
          </p>
          <Link to="/new-order" className="btn btn-primary">
            Place Your First Order
          </Link>
        </div>
      )}

      <div className="order-list">
        {orders.map((o) => {
          const mapUrl = getMapLink(o.deliveryLocation);
          return (
            <div className="order-row" key={o.id}>
              <div className="order-row-header">
                <div>
                  <span className="order-id-tag">ORDER #{o.id}</span>
                  <span style={{ marginLeft: 10, color: "var(--text-secondary)", fontWeight: 600 }}>
                    {o.originalFileName}
                  </span>
                </div>
                <StatusBadge status={o.status} />
              </div>

              <div className="order-meta-grid">
                <div className="meta-chip">
                  <span>🔢 Copies:</span>
                  <strong>{o.copies}</strong>
                </div>
                <div className="meta-chip">
                  <span>🎨 Color:</span>
                  <strong>{o.printColor === "COLOUR" ? "Colour" : "Black & White"}</strong>
                </div>
                <div className="meta-chip">
                  <span>📑 Paper:</span>
                  <strong>{o.paperSize} ({o.printSide === "BACK_TO_BACK" ? "Duplex" : "Single"})</strong>
                </div>
                <div className="meta-chip">
                  <span>📖 Binding:</span>
                  <strong>{o.bindingRequired ? `${o.bindingType} Binding` : "None"}</strong>
                </div>
                {o.estimatedPrice != null && (
                  <div className="meta-chip">
                    <span>💰 Amount:</span>
                    <strong style={{ color: "var(--emerald)" }}>₹{o.estimatedPrice}</strong>
                  </div>
                )}
              </div>

              {/* Delivery Address & Map Link */}
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 10, marginTop: 12, paddingTop: 12, borderTop: "1px solid var(--border)" }}>
                <div style={{ fontSize: "0.88rem", color: "var(--text-secondary)" }}>
                  <span>📍 Destination: </span>
                  <strong style={{ color: "#ffffff" }}>{o.deliveryLocation}</strong>
                </div>

                {mapUrl && (
                  <a href={mapUrl} target="_blank" rel="noreferrer" className="map-nav-btn">
                    🗺️ View on Map ↗
                  </a>
                )}
              </div>

              {/* Assigned Xerox Shop & Delivery Rider Contact Info */}
              {(o.shopName || o.deliveryPersonName) && (
                <div style={{ background: "rgba(0,0,0,0.2)", padding: "12px 14px", borderRadius: "8px", marginTop: 12, display: "flex", flexDirection: "column", gap: "10px" }}>
                  {o.shopName && (
                    <div style={{ fontSize: "0.88rem", color: "var(--text-secondary)" }}>
                      🏪 <span>Printing at: </span>
                      <strong style={{ color: "var(--text)" }}>{o.shopName}</strong>
                    </div>
                  )}

                  {/* Highlighted Delivery Rider Contact with Direct Call Button */}
                  {o.deliveryPersonName && (
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 10, borderTop: o.shopName ? "1px solid rgba(255,255,255,0.06)" : "none", paddingTop: o.shopName ? 8 : 0 }}>
                      <div>
                        <div style={{ fontSize: "0.9rem", fontWeight: "700", color: "#ffffff" }}>
                          🛵 Assigned Delivery Rider: {o.deliveryPersonName}
                        </div>
                        {o.deliveryPersonPhone && (
                          <div style={{ fontSize: "0.85rem", color: "var(--amber)", marginTop: 2 }}>
                            📞 Contact: <strong>{o.deliveryPersonPhone}</strong>
                          </div>
                        )}
                      </div>

                      {o.deliveryPersonPhone && (
                        <a
                          href={`tel:${o.deliveryPersonPhone}`}
                          className="btn btn-gps btn-sm"
                          style={{ textDecoration: "none" }}
                        >
                          📞 Call Rider ({o.deliveryPersonPhone})
                        </a>
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
