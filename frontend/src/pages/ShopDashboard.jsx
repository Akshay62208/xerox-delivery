import { useEffect, useState } from "react";
import { getShopOrders, startPrinting, markReadyForPickup } from "../api/api";
import { useAuth } from "../context/AuthContext";
import useOrderSocket from "../api/useOrderSocket";
import StatusBadge from "../components/StatusBadge";
import client from "../api/client";


export default function ShopDashboard() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState(null);
  const { user } = useAuth();

  const load = () => {
    getShopOrders().then((res) => setOrders(res.data)).finally(() => setLoading(false));
  };

  useEffect(load, []);

  useOrderSocket(user ? `/topic/shop/${user.userId}` : null, (updated) => {
    setOrders((prev) => {
      const exists = prev.some((o) => o.id === updated.id);
      return exists ? prev.map((o) => (o.id === updated.id ? updated : o)) : [updated, ...prev];
    });
  });

  const updateInList = (updated) => setOrders((prev) => prev.map((o) => (o.id === updated.id ? updated : o)));

  const handleStartPrinting = async (orderId) => {
    setBusyId(orderId);
    try {
      const res = await startPrinting(orderId);
      updateInList(res.data);
    } finally {
      setBusyId(null);
    }
  };

  const handleMarkReady = async (orderId) => {
    setBusyId(orderId);
    try {
      const res = await markReadyForPickup(orderId);
      updateInList(res.data);
    } finally {
      setBusyId(null);
    }
  };

  if (loading) {
    return (
      <div className="page">
        <p className="muted">Loading shop printing queue...</p>
      </div>
    );
  }
  const handleViewFile = async (order) => {
    try {
      const response = await client.get(
        `/api/orders/${order.id}/file`,
        {
          responseType: "blob",
        }
      );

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

  return (
    <div className="page">
      <div className="section-header" style={{ textAlign: "left", margin: "10px 0 24px" }}>
        <span className="section-tag">Xerox Station Queue</span>
        <h1 style={{ fontSize: "2.2rem" }}>Print Center Dashboard</h1>
        <p className="muted">Manage queued documents, print specifications, and handoff to campus delivery riders.</p>
      </div>

      {orders.length === 0 && (
        <div className="card" style={{ textAlign: "center", padding: "40px" }}>
          <div style={{ fontSize: "2.5rem", marginBottom: 8 }}>🖨️</div>
          <h3>Queue is Clear</h3>
          <p className="muted">No orders currently assigned to your print shop.</p>
        </div>
      )}

      <div className="order-list">
        {orders.map((o) => (
          <div className="card order-row" key={o.id}>
            <div className="order-row-header">
              <div>
                <strong style={{ fontSize: "1.1rem" }}>JOB #{o.id}</strong>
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
                <strong style={{ color: o.printColor === "COLOUR" ? "var(--amber)" : "var(--text)" }}>
                  {o.printColor === "COLOUR" ? "Full Colour" : "Black & White"}
                </strong>
              </div>
              <div className="meta-chip">
                <span>📑 Paper:</span>
                <strong>{o.paperSize} ({o.printSide === "BACK_TO_BACK" ? "Duplex" : "Single Side"})</strong>
              </div>
              <div className="meta-chip">
                <span>📖 Binding:</span>
                <strong style={{ color: o.bindingRequired ? "var(--primary)" : "var(--muted)" }}>
                  {o.bindingRequired ? o.bindingType : "None"}
                </strong>
              </div>
            </div>

            {o.additionalInstructions && (
              <div className="customer-message">
                💬 Student Note: "{o.additionalInstructions}"
              </div>
            )}

            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 12, marginTop: 14, paddingTop: 14, borderTop: "1px solid var(--border)" }}>
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={() => handleViewFile(o)}
                style={{ borderColor: "var(--primary)", color: "#c7d2fe" }}
              >
                📥 Download Original Document ↗
              </button>

              <div className="row-gap">
                <button
                  className="btn btn-primary btn-sm"
                  disabled={busyId === o.id || (o.status !== "DELIVERY_ASSIGNED" && o.status !== "SHOP_ASSIGNED")}
                  onClick={() => handleStartPrinting(o.id)}
                >
                  ▶️ Start Printing
                </button>
                <button
                  className="btn btn-success btn-sm"
                  disabled={busyId === o.id || o.status !== "PRINTING"}
                  onClick={() => handleMarkReady(o.id)}
                >
                  ✓ Ready for Pickup
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
