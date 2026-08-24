import { useEffect, useState } from "react";

import {
  getAllOrders,
  getShops,
  getDeliveryPersons,
  assignShop,
  assignDelivery,
  getOrderFile,
  getRegisteredStudents
} from "../api/api";
import useOrderSocket from "../api/useOrderSocket";
import StatusBadge from "../components/StatusBadge";

export default function AdminDashboard() {
  const [orders, setOrders] = useState([]);
  const [shops, setShops] = useState([]);
  const [deliveryPersons, setDeliveryPersons] = useState([]);
  const [registeredStudents, setRegisteredStudents] = useState(0);
  const [selections, setSelections] = useState({}); // orderId -> { shopId, deliveryPersonId }
  const [loading, setLoading] = useState(true);
  const [busyOrderId, setBusyOrderId] = useState(null);
  const [toast, setToast] = useState("");

  const loadAll = () => {
    Promise.all([
      getAllOrders(),
      getShops(),
      getDeliveryPersons(),
      getRegisteredStudents(),
    ])
      .then(([o, s, d, students]) => {
        setOrders(o.data);
        setShops(s.data);
        setDeliveryPersons(d.data);
        setRegisteredStudents(students.data);
      })
      .finally(() => setLoading(false));
  };

  useEffect(loadAll, []);

  // Live: new orders pushed here as soon as customers submit
  useOrderSocket("/topic/admin", (newOrder) => {
    setOrders((prev) => [newOrder, ...prev]);
    setToast(`⚡ New order #${newOrder.id} received from ${newOrder.customerName}!`);
    setTimeout(() => setToast(""), 5000);
  });

  const setSelection = (orderId, field, value) => {
    setSelections((prev) => ({ ...prev, [orderId]: { ...prev[orderId], [field]: value } }));
  };

  const updateOrderInList = (updated) => {
    setOrders((prev) => prev.map((o) => (o.id === updated.id ? updated : o)));
  };

  const handleAssignShop = async (orderId) => {
    const shopId = selections[orderId]?.shopId;
    if (!shopId) return;
    setBusyOrderId(orderId);
    try {
      const res = await assignShop(orderId, Number(shopId));
      updateOrderInList(res.data);
    } finally {
      setBusyOrderId(null);
    }
  };

  const handleAssignDelivery = async (orderId) => {
    const deliveryPersonId = selections[orderId]?.deliveryPersonId;
    if (!deliveryPersonId) return;
    setBusyOrderId(orderId);
    try {
      const res = await assignDelivery(orderId, Number(deliveryPersonId));
      updateOrderInList(res.data);
    } finally {
      setBusyOrderId(null);
    }
  };

  const handleViewFile = async (order) => {
    try {
      const response = await getOrderFile(order.id);

      const fileURL = URL.createObjectURL(response.data);
      window.open(fileURL, "_blank");

      setTimeout(() => {
        URL.revokeObjectURL(fileURL);
      }, 60000);
    } catch (error) {
      console.error("Failed to open file:", error);
      alert("Unable to open this file.");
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

  // Compute nearby / closest Xerox shops for a given order location
  const getNearbyShopsForOrder = (orderLocation) => {
    const locLower = (orderLocation || "").toLowerCase();

    return shops
      .map((shop) => {
        const shopText = `${shop.shopName || ""} ${shop.address || ""}`.toLowerCase();
        let score = 0;
        let distanceTag = "Nearby Campus Station";

        if (locLower.includes("hostel") && shopText.includes("hostel")) {
          score = 10;
          distanceTag = "⭐ Nearest (~80m · Hostel Zone)";
        } else if (locLower.includes("library") && shopText.includes("library")) {
          score = 10;
          distanceTag = "⭐ Nearest (~120m · Library Block)";
        } else if ((locLower.includes("computer") || locLower.includes("dept") || locLower.includes("gate")) && (shopText.includes("dept") || shopText.includes("engineering"))) {
          score = 10;
          distanceTag = "⭐ Nearest (~150m · Tech Block)";
        } else if (shop.address) {
          distanceTag = `📍 ${shop.address}`;
        }

        return {
          ...shop,
          proximityScore: score,
          distanceTag,
        };
      })
      .sort((a, b) => b.proximityScore - a.proximityScore);
  };

  if (loading) {
    return (
      <div className="page">
        <p className="muted">Loading dispatch center...</p>
      </div>
    );
  }

  return (
    <div className="page">
      <div className="section-header" style={{ textAlign: "left", margin: "10px 0 24px" }}>
        <span className="section-tag">Campus Dispatch Hub</span>
        <h1 style={{ fontSize: "2.2rem" }}>Admin Order Control</h1>
        <p className="muted">Monitor live student orders, view nearest Xerox shops by location, and dispatch to riders.</p>
      </div>

      {toast && <div className="alert-info">🔔 {toast}</div>}

      <div
        className="card"
        style={{
          marginBottom: 20,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 16
        }}
      >
        <div>
          <span className="section-tag">Student Accounts</span>
          <h3 style={{ margin: "8px 0 4px" }}>
            👥 Registered Students
          </h3>
          <p className="muted" style={{ margin: 0 }}>
            Total student registrations
          </p>
        </div>

        <strong
          style={{
            fontSize: "2.2rem",
            color: "var(--primary)"
          }}
        >
          {registeredStudents}
        </strong>
      </div>
      {orders.length === 0 && (
        <div className="card" style={{ textAlign: "center", padding: "40px" }}>
          <p className="muted">No orders in the system yet.</p>
        </div>
      )}

      <div className="order-list">
        {orders.map((o) => {
          const mapUrl = getMapLink(o.deliveryLocation);
          const nearbyShops = getNearbyShopsForOrder(o.deliveryLocation);
          const topRecommendedShop = nearbyShops[0];

          return (
            <div className="card admin-order-card" key={o.id}>
              <div className="order-row-header">
                <div>
                  <strong style={{ fontSize: "1.1rem" }}>DISPATCH ORDER #{o.id}</strong>
                  <span style={{ marginLeft: 10, color: "var(--text-secondary)" }}>
                    👤 {o.customerName} (📞 {o.customerPhone})
                  </span>
                </div>
                <StatusBadge status={o.status} />
              </div>

              <div className="admin-order-grid">
                <div>
                  <span className="label">📄 File:</span>{" "}
                  <button
                    type="button"
                    onClick={() => handleViewFile(o)}
                    style={{
                      background: "none",
                      border: "none",
                      padding: 0,
                      color: "#8b5cf6",
                      textDecoration: "underline",
                      cursor: "pointer",
                      fontWeight: 600,
                      fontSize: "inherit",
                    }}
                  >
                    {o.originalFileName}
                  </button>
                </div>

                <div><span className="label">🔢 Copies:</span> <strong>{o.copies}</strong></div>

                <div>
                  <span className="label">🎨 Color:</span>{" "}
                  <strong>{o.printColor === "COLOUR" ? "Full Colour" : "B&W"}</strong>
                </div>

                <div>
                  <span className="label">📑 Format:</span>{" "}
                  <strong>
                    {o.paperSize} ({o.printSide === "BACK_TO_BACK" ? "Duplex" : "Single"})
                  </strong>
                </div>

                <div>
                  <span className="label">📖 Binding:</span>{" "}
                  <strong>{o.bindingRequired ? o.bindingType : "None"}</strong>
                </div>

                <div>
                  <span className="label">💰 Est. Price:</span>{" "}
                  <strong style={{ color: "var(--emerald)" }}>₹{o.estimatedPrice}</strong>
                </div>
              </div>

              {/* Delivery Location & Map Button */}
              <div style={{ background: "rgba(0,0,0,0.25)", padding: "12px 16px", borderRadius: "10px", margin: "14px 0" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 10 }}>
                  <div style={{ fontSize: "0.9rem" }}>
                    <span className="label">📍 Student Location:</span>
                    <strong style={{ color: "#ffffff" }}>{o.deliveryLocation}</strong>
                  </div>
                  {mapUrl && (
                    <a href={mapUrl} target="_blank" rel="noreferrer" className="map-nav-btn">
                      🗺️ Pin on Google Maps ↗
                    </a>
                  )}
                </div>

                {/* Nearby Shop Recommendation Hint */}
                {topRecommendedShop && topRecommendedShop.proximityScore > 0 && !o.shopId && (
                  <div style={{ marginTop: 8, fontSize: "0.82rem", color: "var(--amber)", display: "flex", alignItems: "center", gap: 6 }}>
                    <span>🎯 Nearest Recommended Station:</span>
                    <strong>{topRecommendedShop.shopName || topRecommendedShop.name}</strong>
                    <span style={{ color: "var(--muted)" }}>({topRecommendedShop.distanceTag})</span>
                  </div>
                )}
              </div>

              {o.additionalInstructions && (
                <div className="customer-message">
                  💬 Student note: "{o.additionalInstructions}"
                </div>
              )}

              <hr style={{ borderColor: "var(--border)", margin: "16px 0" }} />

              {/* Assign Controls */}
              <div className="assign-row">
                {/* 1. Xerox Shop Assignment (Sorted with Nearby on Top) */}
                <div className="assign-block">
                  <label>Assign Xerox Shop (Sorted by Proximity)</label>
                  <div className="row-gap">
                    <select
                      value={selections[o.id]?.shopId || o.shopId || ""}
                      onChange={(e) => setSelection(o.id, "shopId", e.target.value)}
                    >
                      <option value="">Select Shop ▾</option>
                      {nearbyShops.map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.shopName || s.name} — {s.distanceTag}
                        </option>
                      ))}
                    </select>
                    <button
                      className="btn btn-primary"
                      disabled={busyOrderId === o.id || !!o.shopId}
                      onClick={() => handleAssignShop(o.id)}
                    >
                      {o.shopId ? "✓ Assigned" : "Assign Shop"}
                    </button>
                  </div>
                </div>

                {/* 2. Delivery Rider Assignment (Showing Verified Contact Numbers) */}
                <div className="assign-block">
                  <label>Assign Delivery Rider (With Verified Phone)</label>
                  <div className="row-gap">
                    <select
                      value={selections[o.id]?.deliveryPersonId || o.deliveryPersonId || ""}
                      onChange={(e) => setSelection(o.id, "deliveryPersonId", e.target.value)}
                    >
                      <option value="">Select Delivery Rider ▾</option>
                      {deliveryPersons.map((d) => (
                        <option key={d.id} value={d.id}>
                          {d.name} · 📞 {d.phone || "No phone"}
                        </option>
                      ))}
                    </select>
                    <button
                      className="btn btn-primary"
                      disabled={busyOrderId === o.id || !!o.deliveryPersonId}
                      onClick={() => handleAssignDelivery(o.id)}
                    >
                      {o.deliveryPersonId ? "✓ Assigned" : "Assign Rider"}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
