import apiClient from "./axiosClient";

/**
 * Get product recommendations (frequently bought together) — public endpoint
 * @param {string} productId
 * @returns {Promise<{data: Product[]}>}
 */
export const getProductRecommendations = (productId) => {
  return apiClient.get(`/products/${productId}/recommendations`);
};

/**
 * Get homepage general recommendations (trending/top-confidence) — public endpoint
 * @param {number} limit
 * @returns {Promise<{data: Product[]}>}
 */
export const getHomeRecommendations = (limit = 8) => {
  return apiClient.get(`/products/recommendations/home?limit=${limit}`);
};

/**
 * Get personalized recommendations for logged-in user — requires auth
 * @param {number} limit
 * @returns {Promise<{data: Product[]}>}
 */
export const getPersonalizedRecommendations = (limit = 8) => {
  return apiClient.get(`/recommendations/personalized?limit=${limit}`);
};

/**
 * Run FP-Growth mining (Admin only)
 * @returns {Promise<{data: {generatedRecommendations, elapsedMs, timestamp}}>}
 */
export const runRecommendationMining = () => {
  return apiClient.post("/admin/recommendations/run");
};

/**
 * Get all recommendation rules with pagination (Admin only)
 * @param {{page?: number, size?: number, source?: string, keyword?: string}} opts
 * @returns {Promise<{data: {rules: Rule[], page, size, totalElements, totalPages}}>}
 */
export const getRecommendationRules = (opts = {}) => {
  const { page = 0, size = 50, source = "", keyword = "" } = opts;
  const params = new URLSearchParams({ page, size });
  if (source) params.set("source", source);
  if (keyword?.trim()) params.set("keyword", keyword.trim());
  return apiClient.get(`/admin/recommendations/rules?${params}`);
};

/**
 * Get recommendation statistics (Admin only)
 * @returns {Promise<{data: Stats}>}
 */
export const getRecommendationStats = () => {
  return apiClient.get("/admin/recommendations/stats");
};

/**
 * Clear all recommendation rules (Admin only)
 * @returns {Promise}
 */
export const clearRecommendationRules = () => {
  return apiClient.delete("/admin/recommendations/rules");
};

/**
 * Get cart recommendations based on current cart product IDs
 * @param {string[]} cartProductIds Array of product IDs in cart
 * @returns {Promise<{data: Product[]}>}
 */
export const getCartRecommendations = (cartProductIds) => {
  return apiClient.post("/recommendations/cart", { cartProductIds });
};

export default {
  getProductRecommendations,
  getHomeRecommendations,
  getPersonalizedRecommendations,
  getCartRecommendations,
  runRecommendationMining,
  getRecommendationRules,
  getRecommendationStats,
  clearRecommendationRules,
};
