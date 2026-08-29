import client from "./client";

// ---------------- AUTH ----------------

// ---------------- AUTH ----------------

export const registerUser = (data) => client.post("/api/auth/register", data);
export const loginUser = (data) => client.post("/api/auth/login", data);

export const sendEmailOtp = (data) =>
  client.post("/api/auth/send-email-otp", data);

export const verifyEmailOtp = (data) =>
  client.post("/api/auth/verify-email-otp", data);

// ---------------- CUSTOMER ----------------

export const createOrder = (orderData, file) => {
  const formData = new FormData();
  formData.append("file", file);
  formData.append("order", JSON.stringify(orderData));
  return client.post("/api/orders", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
};


export const forgotPassword = (data) =>
  client.post("/api/auth/forgot-password", data);

export const verifyResetOtp = (data) =>
  client.post("/api/auth/verify-reset-otp", data);

export const resetPassword = (data) =>
  client.post("/api/auth/reset-password", data);


export const getMyOrders = () => client.get("/api/orders/my");
export const getOrderById = (orderId) => client.get(`/api/orders/${orderId}`);
export const getOrderFile = (orderId) =>
  client.get(`/api/orders/${orderId}/file`, {
    responseType: "blob",
  });

// ---------------- ADMIN ----------------

export const getAllOrders = () => client.get("/api/admin/orders");
export const getShops = () => client.get("/api/admin/shops");
export const getDeliveryPersons = () => client.get("/api/admin/delivery-persons");
export const assignShop = (orderId, shopId) =>
  client.patch(`/api/admin/orders/${orderId}/assign-shop`, { shopId });
export const assignDelivery = (orderId, deliveryPersonId) =>
  client.patch(`/api/admin/orders/${orderId}/assign-delivery`, { deliveryPersonId });
export const getRegisteredStudents = () =>
  client.get("/api/admin/stats");

// ---------------- SHOP ----------------

export const getShopOrders = () => client.get("/api/shop/orders");
export const startPrinting = (orderId) =>
  client.patch(`/api/shop/orders/${orderId}/start-printing`);
export const markReadyForPickup = (orderId) =>
  client.patch(`/api/shop/orders/${orderId}/ready-for-pickup`);

// ---------------- DELIVERY ----------------

export const getDeliveryOrders = () => client.get("/api/delivery/orders");
export const markPickedUp = (orderId) =>
  client.patch(`/api/delivery/orders/${orderId}/picked-up`);
export const markOutForDelivery = (orderId) =>
  client.patch(`/api/delivery/orders/${orderId}/out-for-delivery`);
export const markDelivered = (orderId) =>
  client.patch(`/api/delivery/orders/${orderId}/delivered`);
