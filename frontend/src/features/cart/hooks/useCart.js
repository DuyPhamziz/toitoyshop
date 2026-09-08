import { useMemo } from "react";
import { useApp } from "../../../app/providers/useApp";

export function useCart() {
  const { cart, removeFromCart, updateCartQuantity, isLoggedIn } = useApp();

  const subtotal = useMemo(
    () => cart.reduce((total, item) => total + item.price * item.quantity, 0),
    [cart]
  );

  const shippingCost = subtotal > 500000 ? 0 : 25000;

  return {
    cart,
    isLoggedIn,
    removeFromCart,
    updateCartQuantity,
    subtotal,
    shippingCost,
  };
}
