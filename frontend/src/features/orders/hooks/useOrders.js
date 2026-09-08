import { useEffect, useState } from "react";
import { getPurchaseHistory } from "../../../api/purchaseHistoryApi";

const normalizeOrder = (order = {}) => {
  const items = Array.isArray(order.items) ? order.items : [];

  return {
    ...order,
    orderCode: order.orderCode || order.id,
    productNames: order.productNames || items.map((item) => item?.productName).filter(Boolean),
    totalItems: order.totalItems || items.reduce((sum, item) => sum + Number(item?.quantity || 0), 0),
  };
};

export function useOrders({ isLoggedIn, userId, page, pageSize, filters, refreshKey = 0 }) {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [totalPages, setTotalPages] = useState(0);

  useEffect(() => {
    if (!isLoggedIn || !userId) {
      setLoading(false);
      setOrders([]);
      setTotalPages(0);
      setError(isLoggedIn ? "Khong tim thay thong tin nguoi dung." : "");
      return;
    }

    let isActive = true;
    setLoading(true);

    getPurchaseHistory(userId, {
      page,
      size: pageSize,
      ...filters,
    })
      .then((data) => {
        const payload = data?.data ?? data;
        const list = Array.isArray(payload?.content)
          ? payload.content
          : Array.isArray(payload)
            ? payload
            : [];

        if (!isActive) return;

        setError("");
        setOrders(list.map(normalizeOrder));
        setTotalPages(Number.isFinite(payload?.totalPages) ? payload.totalPages : 0);
      })
      .catch((err) => {
        if (!isActive) return;
        setError(err?.response?.data?.message || "Khong the tai lich su mua hang.");
        setOrders([]);
        setTotalPages(0);
      })
      .finally(() => {
        if (isActive) {
          setLoading(false);
        }
      });

    return () => {
      isActive = false;
    };
  }, [filters, isLoggedIn, page, pageSize, refreshKey, userId]);

  return {
    orders,
    loading,
    error,
    totalPages,
  };
}
