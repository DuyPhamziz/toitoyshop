import api from "../../../api/api";

// unwrap: api.js interceptor already returns response.data (ApiResponse)
// so response IS the ApiResponse — extract .data from it
const unwrap = (response) => response?.data ?? response;

export const getAdminUsers = async () => {
  const response = await api.get("/admin/users");
  return unwrap(response);
};

export const searchAdminUsers = async (params = {}) => {
  const response = await api.get("/admin/users/search", { params });
  return unwrap(response);
};

export const updateAdminUser = async (userId, payload) => {
  const response = await api.put(`/admin/users/${userId}`, payload);
  return unwrap(response);
};

export const lockAdminUser = async (userId) => {
  const response = await api.patch(`/admin/users/${userId}/lock`);
  return unwrap(response);
};

export const unlockAdminUser = async (userId) => {
  const response = await api.patch(`/admin/users/${userId}/unlock`);
  return unwrap(response);
};

export const getSystemOverview = async () => {
  const response = await api.get("/admin/system/overview");
  return unwrap(response);
};

export const getSystemProducts = async () => {
  const response = await api.get("/admin/system/products");
  return unwrap(response);
};

export const getSystemCategories = async () => {
  const response = await api.get("/admin/system/categories");
  return unwrap(response);
};

export const getSystemOrders = async () => {
  const response = await api.get("/admin/system/orders");
  return unwrap(response);
};

export const getSystemPayments = async () => {
  const response = await api.get("/admin/system/payments");
  return unwrap(response);
};

export const getAnalyticsRevenue = async (params = {}) => {
  const response = await api.get("/admin/analytics/revenue", { params });
  return unwrap(response);
};

export const getAnalyticsTopProducts = async () => {
  const response = await api.get("/admin/analytics/top-products");
  return unwrap(response);
};

export const getAnalyticsProductSales = async () => {
  const response = await api.get("/admin/analytics/product-sales");
  return unwrap(response);
};

export const getAnalyticsDaily = async () => {
  const response = await api.get("/admin/analytics/daily");
  return unwrap(response);
};

export const getAnalyticsSummary = async (params = 30) => {
  const queryParams = typeof params === "object" ? params : { period: params };
  const response = await api.get("/admin/analytics/summary", { params: queryParams });
  return unwrap(response);
};

export const getAnalyticsTopReviews = async (limit = 10) => {
  const response = await api.get("/admin/analytics/top-reviews", { params: { limit } });
  return unwrap(response);
};

export const getRecommendationTransactions = async () => {
  const response = await api.get("/admin/recommendation/transactions");
  return unwrap(response);
};

export const getRecommendationProductViews = async () => {
  const response = await api.get("/admin/recommendation/product-views");
  return unwrap(response);
};

export const retrainRecommendation = async () => {
  const response = await api.post("/admin/recommendation/retrain");
  return unwrap(response);
};
