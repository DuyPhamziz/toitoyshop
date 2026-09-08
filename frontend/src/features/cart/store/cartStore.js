import { create } from "zustand";
import { persist } from "zustand/middleware";

const getCartKey = (product = {}) => product.cartKey || product.variantId || product.defaultVariantId || product.id;

const normalizeCartItem = (product, quantity) => ({
  ...product,
  cartKey: getCartKey(product),
  variantId: product.variantId || product.defaultVariantId || product.variant?.id || null,
  productId: product.productId || product.id || null,
  quantity,
  price: Number(product.price || product.currentPrice || product.salePrice || 0),
  stockQuantity: Number(product.stockQuantity || 0),
});

export const useCartStore = create(
  persist(
    (set, get) => ({
      cart: [],

      addToCart: (product, quantity = 1) => {
        const { cart } = get();
        const normalizedItem = normalizeCartItem(product, quantity);
        const existingItem = cart.find((item) => item.cartKey === normalizedItem.cartKey);

        if (existingItem) {
          set({
            cart: cart.map((item) =>
              item.cartKey === normalizedItem.cartKey
                ? { ...item, ...normalizedItem, quantity: Math.min(item.quantity + quantity, item.stockQuantity || normalizedItem.stockQuantity || item.quantity + quantity) }
                : item
            ),
          });
        } else {
          set({
            cart: [...cart, normalizedItem],
          });
        }
      },

      removeFromCart: (cartKey) => {
        set({
          cart: get().cart.filter((item) => item.cartKey !== cartKey),
        });
      },

      updateCartQuantity: (cartKey, quantity) => {
        if (quantity <= 0) {
          get().removeFromCart(cartKey);
        } else {
          set({
            cart: get().cart.map((item) => (item.cartKey === cartKey ? { ...item, quantity: Math.min(quantity, item.stockQuantity || quantity) } : item)),
          });
        }
      },

      clearCart: () => set({ cart: [] }),

      get cartTotal() {
        return get().cart.reduce((total, item) => total + item.price * item.quantity, 0);
      },

      get cartCount() {
        return get().cart.reduce((count, item) => count + item.quantity, 0);
      },
    }),
    {
      name: "cart-storage",
      partialize: (state) => ({ cart: state.cart }),
    }
  )
);
