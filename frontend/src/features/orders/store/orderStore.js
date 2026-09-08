import { create } from "zustand";
import { persist } from "zustand/middleware";

export const useOrdersStore = create(
  persist(
    (set, get) => ({
      orders: [],

      createOrder: (orderData) => {
        const newOrder = {
          id: Date.now(),
          ...orderData,
          createdAt: new Date().toISOString(),
          status: "pending",
        };
        set({ orders: [newOrder, ...get().orders] });
        return newOrder;
      },

      updateOrderStatus: (orderId, status) => {
        set({
          orders: get().orders.map((order) => (order.id === orderId ? { ...order, status } : order)),
        });
      },

      getOrderById: (orderId) => {
        return get().orders.find((order) => order.id === orderId);
      },

      get ordersCount() {
        return get().orders.length;
      },
    }),
    {
      name: "orders-storage",
      partialize: (state) => ({ orders: state.orders }),
    }
  )
);
