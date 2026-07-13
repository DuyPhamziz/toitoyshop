import api from "./api";

const unwrap = (response) => response?.data ?? response;

export const getCommentsByProduct = async (productId) => {
  const response = await api.get(`/comments/product/${productId}`);
  return unwrap(response);
};

export const getCommentSummary = async (productId) => {
  const response = await api.get(`/comments/product/${productId}/summary`);
  return unwrap(response);
};

/**
 * Post a comment (no purchase required, unlimited).
 */
export const createComment = async ({ productId, content }) => {
  const response = await api.post("/comments", { productId, content });
  return unwrap(response);
};

/**
 * Submit a star rating (requires product to be delivered).
 * One rating per user per product.
 */
export const createRating = async ({ productId, rating }) => {
  const response = await api.post("/ratings", { productId, rating });
  return unwrap(response);
};

/**
 * Get ratings-only for a product.
 */
export const getRatingsByProduct = async (productId) => {
  const response = await api.get(`/ratings/product/${productId}`);
  return unwrap(response);
};

export const deleteComment = async ({ commentId, userId }) => {
  const config = userId
    ? {
        headers: {
          "X-User-Id": userId,
        },
      }
    : undefined;
  const response = await api.delete(`/comments/${commentId}`, config);
  return unwrap(response);
};

export const getMostLikedProducts = async (limit = 8) => {
  const response = await api.get("/community/most-liked-products", { params: { limit } });
  return unwrap(response);
};

export const getTopRatedProducts = async (limit = 8) => {
  const response = await api.get("/community/top-rated-products", { params: { limit } });
  return unwrap(response);
};

export const likeProduct = async ({ userId, productId }) => {
  const response = await api.post(`/likes/${productId}`);
  return unwrap(response);
};

export const unlikeProduct = async ({ userId, productId }) => {
  const response = await api.delete(`/likes/${productId}`);
  return unwrap(response);
};

export const isProductLikedByUser = async ({ userId, productId }) => {
  const response = await api.get(`/likes/user/${userId}/product/${productId}`);
  return unwrap(response);
};

export const getModerationComments = async ({ unreadOnly = false, page = 0, size = 20 } = {}) => {
  const response = await api.get("/comments/moderation", {
    params: { unreadOnly, page, size },
  });
  return unwrap(response);
};

export const getUnreadCommentCount = async () => {
  const response = await api.get("/comments/moderation/unread-count");
  return unwrap(response);
};

export const markCommentAsRead = async (commentId) => {
  const response = await api.patch(`/comments/${commentId}/read`);
  return unwrap(response);
};

export const replyToComment = async ({ commentId, reply }) => {
  const response = await api.patch(`/comments/${commentId}/reply`, { reply });
  return unwrap(response);
};
