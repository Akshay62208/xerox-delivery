import { useEffect, useState } from "react";
import { getDeliveryOrders, markPickedUp, markOutForDelivery, markDelivered } from "../api/api";
import { useAuth } from "../context/AuthContext";
import useOrderSocket from "../api/useOrderSocket";
import StatusBadge from "../components/StatusBadge";

export default function DeliveryDashboard() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState(null);
  const { user } = useAuth();

  const load = () => {
    getDeliveryOrders().then((res) => setOrders(res.data)).finally(() => setLoading(false));
  };

  useEffect(load, []);

  useOrderSocket(user ? `/topic/delivery/${user.userId}` : null, (updated) => {
    setOrders((prev) => {
      const exists = prev.some((o) => o.id === updated.id);
      return exists ? prev.map((o) => (o.id === updated.id ? updated : o)) : [updated, ...prev];
    });
  });

  const updateInList = (updated) => setOrders((prev) => prev.map((o) => (o.id === updated.id ? updated : o)));

  const runAction = async (fn, orderId) => {
    setBusyId(orderId);
    try {
      const res = await fn(orderId);
      updateInList(res.data);
    } finally {
      setBusyId(null);
    }
  };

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
        <p className="muted">Loading campus delivery routes...</p>
      </div>
    );
  }

  return (
    <div className="page">
      <div className="section-header" style={{ textAlign: "left", margin: "10px 0 24px" }}>
        <span className="section-tag">Campus Rider Hub</span>
        <h1 style={{ fontSize: "2.2rem" }}>Delivery Dashboard</h1>
        <p className="muted">Pick up printed packets from Xerox stations and navigate directly to student hostel rooms.</p>
      </div>

      {orders.length === 0 && (
        <div className="card" style={{ textAlign: "center", padding: "40px" }}>
          <div style={{ fontSize: "2.5rem", marginBottom: 8 }}>🛵</div>
          <h3>No Deliveries Assigned</h3>
          <p className="muted">You have no active print orders waiting for pickup or delivery right now.</p>
        </div>
      )}

      <div className="order-list">
        {orders.map((o) => {
          const mapUrl = getMapLink(o.deliveryLocation);
          return (
            <div className="card order-row" key={o.id}>
              <div className="order-row-header">
                <div>
                  <strong style={{ fontSize: "1.1rem" }}>DELIVERY #{o.id}</strong>
                  <span style={{ marginLeft: 10, color: "var(--text-secondary)", fontWeight: 600 }}>
                    {o.originalFileName} ({o.copies} copies)
                  </span>
                </div>
                <StatusBadge status={o.status} />
              </div>

              <div style={{ background: "rgba(0,0,0,0.25)", padding: "14px", borderRadius: "10px", margin: "12px 0", display: "grid", gap: "10px" }}>
                <div style={{ fontSize: "0.92rem" }}>
                  <span>🏪 <strong>Pickup From Shop:</strong> </span>
                  <span style={{ color: "var(--amber)" }}>{o.shopName || "Awaiting Shop assignment"}</span>
                </div>

                <div style={{ fontSize: "0.92rem", display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 8 }}>
                  <div>
                    <span>📍 <strong>Deliver To Student:</strong> </span>
                    <span style={{ color: "#ffffff" }}>{o.deliveryLocation}</span>
                  </div>
                  {mapUrl && (
                    <a href={mapUrl} target="_blank" rel="noreferrer" className="btn btn-gps btn-sm">
                      🧭 Start GPS Navigation ↗
                    </a>
                  )}
                </div>

                <div style={{ fontSize: "0.85rem", color: "var(--muted)", borderTop: "1px solid rgba(255,255,255,0.06)", paddingTop: 8 }}>
                  <span>👤 Student: <strong style={{ color: "var(--text)" }}>{o.customerName}</strong></span>
                  <span style={{ marginLeft: 16 }}>📞 Phone: <a href={`tel:${o.customerPhone}`} style={{ color: "var(--accent)" }}>{o.customerPhone}</a></span>
                </div>
              </div>

              {o.additionalInstructions && (
                <div className="customer-message">
                  💬 Student Note: "{o.additionalInstructions}"
                </div>
              )}

              <div className="row-gap" style={{ marginTop: 14, justifyContent: "flex-end" }}>
                <button
                  className="btn btn-ghost btn-sm"
                  disabled={busyId === o.id || o.status !== "READY_FOR_PICKUP"}
                  onClick={() => runAction(markPickedUp, o.id)}
                >
                  📦 Mark Picked Up
                </button>
                <button
                  className="btn btn-primary btn-sm"
                  disabled={busyId === o.id || o.status !== "PICKED_UP"}
                  onClick={() => runAction(markOutForDelivery, o.id)}
                >
                  🛵 Out for Delivery
                </button>
                <button
                  className="btn btn-success btn-sm"
                  disabled={busyId === o.id || o.status !== "OUT_FOR_DELIVERY"}
                  onClick={() => runAction(markDelivered, o.id)}
                >
                  ✓ Mark Delivered
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
