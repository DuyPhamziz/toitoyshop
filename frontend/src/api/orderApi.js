import api from "./api";

/**
 * Customer-facing order API.
 * All endpoints extract user identity from the JWT Bearer token on the backend —
 * userId is NEVER sent via header or URL path for customer operations.
 */

/** List orders for the currently authenticated user (paginated). */
export const getMyOrders = (params = {}) => api.get("/orders/my-orders", { params });

/** Fetch a single order by ID. Access is validated server-side (owner or staff). */
export const getOrderById = (orderId) => api.get(`/orders/${orderId}`);

/** Create a new order. User identity comes from JWT, NOT from the X-User-Id header. */
export const createOrder = (payload) => api.post("/orders", payload);

/** Checkout: place the current user's cart as an order. */
export const checkoutOrder = (payload) => api.post("/orders/checkout", payload);

/** Confirm order received — customer confirms delivery. */
export const confirmOrderReceived = (orderId) =>
  api.post(`/orders/${orderId}/confirm-received`);

/** Cancel an order — customer-initiated cancellation. */
export const cancelOrder = (orderId) =>
  api.post(`/orders/${orderId}/cancel`);

/** Customer request return */
export const requestReturn = (orderId, payload) =>
  api.post(`/orders/${orderId}/return`, payload);

/** Staff approve return & refund */
export const approveReturn = (orderId, staffNote) =>
  api.post(`/orders/${orderId}/return/approve`, null, { params: { staffNote } });

/** Staff reject return */
export const rejectReturn = (orderId, staffNote) =>
  api.post(`/orders/${orderId}/return/reject`, null, { params: { staffNote } });

/** Admin / Staff only — list all orders */
export const getAllOrders = (params = {}) => api.get("/orders", { params });

/** Admin / Staff only — update order status */
export const updateOrderStatus = (orderId, status) =>
  api.put(`/orders/${orderId}/status/${status}`);

export default {
  getMyOrders,
  getOrderById,
  createOrder,
  checkoutOrder,
  confirmOrderReceived,
  cancelOrder,
  requestReturn,
  approveReturn,
  rejectReturn,
  getAllOrders,
  updateOrderStatus,
};
