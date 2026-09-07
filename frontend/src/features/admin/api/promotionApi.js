import api from "../../../api/api";

const unwrap = (response) => response?.data ?? response;

export const getPromotions = async () => {
  const response = await api.get("/promotions");
  return unwrap(response);
};

export const getPromotionById = async (promotionId) => {
  const response = await api.get(`/promotions/${promotionId}`);
  return unwrap(response);
};

export const createPromotion = async (payload) => {
  const response = await api.post("/promotions", payload);
  return unwrap(response);
};

export const updatePromotion = async (promotionId, payload) => {
  const response = await api.put(`/promotions/${promotionId}`, payload);
  return unwrap(response);
};

export const updatePromotionStatus = async (promotionId, isActive) => {
  const response = await api.patch(`/promotions/${promotionId}/status`, { isActive });
  return unwrap(response);
};

// ===== Public endpoints =====

/** Get active public promotions for the /promotions page */
export const getPublicPromotions = async () => {
  const response = await api.get("/promotions/public");
  return unwrap(response);
};

/** Validate a voucher code before applying — interceptor already unwraps */
export const validateVoucher = async (code, subtotal = 0) => {
  return api.post("/promotions/validate", { code, subtotal }); // returns ApiResponse directly
};

/** All promotions for a specific product (all statuses including expired/inactive) */
export const getProductPromotions = async (productId) => {
  const response = await api.get(`/promotions/product/${productId}`);
  return unwrap(response);
};
