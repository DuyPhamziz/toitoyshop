import { useEffect, useState } from "react";
import {
  getRecommendationProductViews,
  getRecommendationTransactions,
  getSystemCategories,
  getSystemOrders,
  getSystemOverview,
  getSystemProducts,
  retrainRecommendation,
} from "../../../features/admin/api/adminApi";

export default function SystemMonitor() {
  const [overview, setOverview] = useState({});
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [orders, setOrders] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [views, setViews] = useState([]);
  const [retrainState, setRetrainState] = useState("idle");

  useEffect(() => {
    const load = async () => {
      try {
        const [overviewData, productData, categoryData, orderData, transactionData, viewData] = await Promise.all([
          getSystemOverview(),
          getSystemProducts(),
          getSystemCategories(),
          getSystemOrders(),
          getRecommendationTransactions(),
          getRecommendationProductViews(),
        ]);
        setOverview(overviewData || {});
        setProducts(Array.isArray(productData) ? productData.slice(0, 8) : []);
        setCategories(Array.isArray(categoryData) ? categoryData.slice(0, 8) : []);
        setOrders(Array.isArray(orderData) ? orderData.slice(0, 8) : []);
        setTransactions(Array.isArray(transactionData) ? transactionData.slice(0, 8) : []);
        setViews(Array.isArray(viewData) ? viewData.slice(0, 8) : []);
      } catch {
        setOverview({});
      }
    };

    load();
  }, []);

  const cards = [
    { label: "Người dùng", value: overview.totalUsers || 0 },
    { label: "Sản phẩm", value: overview.totalProducts || 0 },
    { label: "Danh mục", value: overview.totalCategories || 0 },
    { label: "Đơn hàng", value: overview.totalOrders || 0 },
    { label: "Thanh toán", value: overview.totalPayments || 0 },
  ];

  const handleRetrain = async () => {
    setRetrainState("loading");
    try {
      await retrainRecommendation();
      setRetrainState("success");
    } catch {
      setRetrainState("failed");
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-800">Giám sát hệ thống</h1>
        <p className="text-gray-500 mt-1">Theo dõi read-only sản phẩm, danh mục và đơn hàng</p>
      </div>

      <div className="flex justify-end">
        <button
          onClick={handleRetrain}
          className="px-4 py-2 rounded-lg bg-gradient-to-r from-amber-500 to-blue-600 text-white font-medium"
          disabled={retrainState === "loading"}
        >
          {retrainState === "loading" ? "Đang huấn luyện lại..." : "Kích hoạt huấn luyện lại gợi ý"}
        </button>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        {cards.map((card) => (
          <div key={card.label} className="bg-white border border-gray-200 rounded-lg p-4">
            <p className="text-xs text-gray-500 uppercase">{card.label}</p>
            <p className="text-xl font-bold text-gray-800 mt-1">{Number(card.value).toLocaleString("vi-VN")}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <section className="bg-white rounded-lg border border-gray-200 p-4">
          <h2 className="font-bold text-gray-800 mb-3">Sản phẩm</h2>
          <div className="space-y-2 text-sm">
            {products.map((item) => (
              <div key={item.product_id} className="flex justify-between border-b border-gray-100 pb-2">
                <span className="text-gray-700 truncate pr-2">{item.product_name}</span>
                <span className={item.active ? "text-green-600" : "text-red-600"}>{item.active ? "HOẠT ĐỘNG" : "NGỪNG"}</span>
              </div>
            ))}
            {products.length === 0 && <p className="text-gray-500">Chưa có dữ liệu.</p>}
          </div>
        </section>

        <section className="bg-white rounded-lg border border-gray-200 p-4">
          <h2 className="font-bold text-gray-800 mb-3">Danh mục</h2>
          <div className="space-y-2 text-sm">
            {categories.map((item) => (
              <div key={item.category_id} className="flex justify-between border-b border-gray-100 pb-2">
                <span className="text-gray-700 truncate pr-2">{item.category_name}</span>
                <span className={item.active ? "text-green-600" : "text-red-600"}>{item.active ? "HOẠT ĐỘNG" : "NGỪNG"}</span>
              </div>
            ))}
            {categories.length === 0 && <p className="text-gray-500">Chưa có dữ liệu.</p>}
          </div>
        </section>

        <section className="bg-white rounded-lg border border-gray-200 p-4">
          <h2 className="font-bold text-gray-800 mb-3">Đơn hàng</h2>
          <div className="space-y-2 text-sm">
            {orders.map((item) => (
              <div key={item.order_id} className="border-b border-gray-100 pb-2">
                <p className="font-mono text-xs text-gray-500 truncate">{item.order_id}</p>
                <p className="text-gray-700">{Number(item.total_amount || 0).toLocaleString("vi-VN")} đ</p>
                <p className="text-blue-600 font-medium">{item.status}</p>
              </div>
            ))}
            {orders.length === 0 && <p className="text-gray-500">Chưa có dữ liệu.</p>}
          </div>
        </section>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="bg-white rounded-lg border border-gray-200 p-4">
          <h2 className="font-bold text-gray-800 mb-3">Giao dịch gợi ý</h2>
          <div className="space-y-2 text-sm">
            {transactions.map((item, index) => (
              <div key={`${item.order_id}-${index}`} className="border-b border-gray-100 pb-2">
                <p className="font-medium text-gray-800 truncate">{item.product_name}</p>
                <p className="text-gray-500">SL: {item.quantity} | Trạng thái: {item.order_status}</p>
              </div>
            ))}
            {transactions.length === 0 && <p className="text-gray-500">Chưa có dữ liệu.</p>}
          </div>
        </section>

        <section className="bg-white rounded-lg border border-gray-200 p-4">
          <h2 className="font-bold text-gray-800 mb-3">Lượt xem sản phẩm gợi ý</h2>
          <div className="space-y-2 text-sm">
            {views.map((item, index) => (
              <div key={`${item.user_id}-${item.product_id}-${index}`} className="border-b border-gray-100 pb-2">
                <p className="font-medium text-gray-800 truncate">{item.product_name}</p>
                <p className="text-gray-500">Người dùng: {item.user_id ? String(item.user_id).slice(0, 8) : "-"}...</p>
              </div>
            ))}
            {views.length === 0 && <p className="text-gray-500">Chưa có dữ liệu.</p>}
          </div>
        </section>
      </div>
    </div>
  );
}
