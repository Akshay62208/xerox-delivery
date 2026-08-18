const STATUS_META = {
  PLACED: { label: "Placed", color: "#8b8fa3" },
  SHOP_ASSIGNED: { label: "Shop Assigned", color: "#f0ad4e" },
  DELIVERY_ASSIGNED: { label: "Delivery Assigned", color: "#f0ad4e" },
  PRINTING: { label: "Printing", color: "#5bc0de" },
  READY_FOR_PICKUP: { label: "Ready for Pickup", color: "#5bc0de" },
  PICKED_UP: { label: "Picked Up", color: "#9b59f6" },
  OUT_FOR_DELIVERY: { label: "Out for Delivery", color: "#9b59f6" },
  DELIVERED: { label: "Delivered", color: "#4caf50" },
  CANCELLED: { label: "Cancelled", color: "#e05263" },
};

export default function StatusBadge({ status }) {
  const meta = STATUS_META[status] || { label: status, color: "#888" };
  return (
    <span className="status-badge" style={{ borderColor: meta.color, color: meta.color }}>
      {meta.label}
    </span>
  );
}
