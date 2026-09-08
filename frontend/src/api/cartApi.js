import api from "./api";

export const getCart = () => api.get("/cart");

export const addCartItem = ({ variantId, quantity }) =>
  api.post("/cart/add", {
    variant_id: variantId,
    quantity,
  });

export const updateCartItem = ({ variantId, quantity }) =>
  api.put("/cart/update", {
    variant_id: variantId,
    quantity,
  });

export const removeCartItem = ({ variantId }) => api.delete(`/cart/item/${variantId}`);

export default {
  getCart,
  addCartItem,
  updateCartItem,
  removeCartItem,
};
