import api from "./api";

export const createVnPayUrl = (orderId) => {
  return api.post("/payments/vnpay/create", { orderId });
};

export const getPaymentStatus = (orderId) => {
  return api.get(`/orders/${orderId}/payment-status`);
};

export default { createVnPayUrl, getPaymentStatus };
