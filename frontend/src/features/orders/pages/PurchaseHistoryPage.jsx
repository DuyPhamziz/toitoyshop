import { Package, Truck, CheckCircle, Clock, XCircle, Search } from "lucide-react";
import React, { useMemo, useState } from "react";
import { useApp } from "../../../app/providers/useApp";
import { useNavigate } from "react-router-dom";
import { useOrders } from "../hooks/useOrders";
import OrderDetailModal from "../components/OrderDetailModal";
import { cancelOrder, confirmOrderReceived, createOrder, requestReturn } from "../../../api/orderApi";
import { notificationService } from "../../../services/notificationService";

export default function PurchaseHistoryPage() {
  const { isLoggedIn, user } = useApp();
  const navigate = useNavigate();
  const [page, setPage] = useState(0);
  const pageSize = 5;

  const [status, setStatus] = useState("all");
  const [keyword, setKeyword] = useState("");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [appliedFilters, setAppliedFilters] = useState({
    status: "all",
    keyword: "",
    fromDate: "",
    toDate: "",
  });
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [refreshKey, setRefreshKey] = useState(0);
  const [actionLoading, setActionLoading] = useState({
    cancel: false,
    reorder: false,
    received: false,
  });

  const userId = user?.id || user?.userId || user?.u_id;

  const { orders, loading, error, totalPages } = useOrders({
    isLoggedIn,
    userId,
    page,
    pageSize,
    filters: appliedFilters,
    refreshKey,
  });

  const statusbar = {
    PENDING: { label: "Chờ xử lý", icon: Clock },
    PAID: { label: "Đã thanh toán", icon: CheckCircle },
    PROCESSING: { label: "Đang xử lý", icon: Clock },
    SHIPPED: { label: "Đang giao", icon: Truck },
    DELIVERED: { label: "Hoàn thành", icon: CheckCircle },
    CANCELLED: { label: "Đã hủy", icon: XCircle },
    RETURN_REQUESTED: { label: "Yêu cầu trả hàng", icon: Clock },
    RETURN_APPROVED: { label: "Đã duyệt trả hàng", icon: CheckCircle },
    RETURN_REJECTED: { label: "Từ chối trả hàng", icon: XCircle },
    REFUNDED: { label: "Đã hoàn tiền ví", icon: CheckCircle },
  };

  const statusOptions = useMemo(
    () => [
      { value: "all", label: "Tất cả trạng thái" },
      { value: "PENDING", label: "Chờ xử lý" },
      { value: "PAID", label: "Đã thanh toán" },
      { value: "PROCESSING", label: "Đang xử lý" },
      { value: "SHIPPED", label: "Đang giao" },
      { value: "DELIVERED", label: "Hoàn thành" },
      { value: "CANCELLED", label: "Đã hủy" },
      { value: "RETURN_REQUESTED", label: "Yêu cầu trả hàng" },
      { value: "REFUNDED", label: "Đã hoàn tiền" },
    ],
    []
  );

  const handleApplyFilters = () => {
    setPage(0);
    setAppliedFilters({
      status,
      keyword,
      fromDate,
      toDate,
    });
  };

  const handleResetFilters = () => {
    setStatus("all");
    setKeyword("");
    setFromDate("");
    setToDate("");
    setPage(0);
    setAppliedFilters({
      status: "all",
      keyword: "",
      fromDate: "",
      toDate: "",
    });
  };

  const handleCancelOrder = async (order) => {
    if (!order?.id) return;

    const confirmed = window.confirm("Bạn có chắc muốn hủy đơn hàng này?");
    if (!confirmed) {
      return;
    }

    try {
      setActionLoading((prev) => ({ ...prev, cancel: true }));
      await cancelOrder(order.id);

      setSelectedOrder((prev) => (prev ? { ...prev, status: "CANCELLED" } : null));
      setRefreshKey((prev) => prev + 1);
      notificationService.success("Hủy đơn hàng thành công.");
    } catch (err) {
      notificationService.error(err?.response?.data?.message || "Không thể hủy đơn. Vui lòng thử lại");
    } finally {
      setActionLoading((prev) => ({ ...prev, cancel: false }));
    }
  };

  const handleReorder = async (order) => {
    if (!userId) {
      notificationService.warning("Không tìm thấy thông tin người dùng. Vui lòng đăng nhập lại");
      return;
    }

    if (!Array.isArray(order?.items) || order.items.length === 0) {
      notificationService.warning("Đơn hàng không có sẵn để đặt lại.");
      return;
    }

    if (!order.shippingAddress) {
      notificationService.warning("Đơn hàng cũ còn thiếu địa chỉ. Không thể tự động đặt lại.");
      return;
    }

    const totalFromItems = order.items.reduce(
      (sum, item) => sum + Number(item?.price || item?.pricePerUnit || 0) * Number(item?.quantity || 0),
      0
    );
    const shippingFee = Number(order.shippingFee || 0);

    const payload = {
      items: order.items.map((item) => ({
        variantId: item.variantId,
        productId: item.productId,
        productName: item.productName || "Sản pham",
        pricePerUnit: Number(item?.price || item?.pricePerUnit || 0),
        quantity: Number(item?.quantity || 1),
      })),
      shippingAddress: order.shippingAddress,
      shippingPhone: order.shippingPhone || "",
      paymentMethod: order.paymentMethod || "Cash on Delivery",
      notes: order.notes || "Đặt lại lịch sử đơn hàng",
      shippingFee,
      totalAmount: totalFromItems > 0 ? totalFromItems + shippingFee : Number(order.totalAmount || 0),
    };

    try {
      setActionLoading((prev) => ({ ...prev, reorder: true }));
      await createOrder(payload);
      setRefreshKey((prev) => prev + 1);
      setSelectedOrder(null);
      notificationService.success("Đặt lại đơn hàng thành công.");
    } catch (err) {
      notificationService.error(err?.response?.data?.message || "Không thể đặt lại đơn hàng. Vui lòng thử lại");
    } finally {
      setActionLoading((prev) => ({ ...prev, reorder: false }));
    }
  };

  const handleConfirmReceived = async (order) => {
    if (!order?.id) return;

    const confirmed = window.confirm("Bạn đã nhận được đơn hàng này?");
    if (!confirmed) {
      return;
    }

    try {
      setActionLoading((prev) => ({ ...prev, received: true }));
      await confirmOrderReceived(order.id);
      setSelectedOrder((prev) => (prev ? { ...prev, status: "DELIVERED" } : null));
      setRefreshKey((prev) => prev + 1);
      notificationService.success("Xác nhận nhận hàng thành công.");
    } catch (err) {
      notificationService.error(err?.response?.data?.message || "Không thể xác nhận nhận hàng. Vui lòng thử lại.");
    } finally {
      setActionLoading((prev) => ({ ...prev, received: false }));
    }
  };

  const handleRequestReturn = async (order, reason) => {
    if (!order?.id) return;
    try {
      setActionLoading((prev) => ({ ...prev, return: true }));
      await requestReturn(order.id, { reason });
      setSelectedOrder((prev) => (prev ? { ...prev, status: "RETURN_REQUESTED" } : null));
      setRefreshKey((prev) => prev + 1);
      notificationService.success("Yêu cầu trả hàng đã được gửi.");
    } catch (err) {
      notificationService.error(err?.response?.data?.message || "Không thể gửi yêu cầu trả hàng.");
    } finally {
      setActionLoading((prev) => ({ ...prev, return: false }));
    }
  };

  if (!isLoggedIn) {
    return (
      <div className="min-h-screen flex items-center justify-center py-12">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <div className="neo-panel rounded-2xl p-12 shadow">
            <Package size={64} className="mx-auto mb-6 text-[#5F7A4C]" />
            <h2 className="mb-4 text-2xl font-bold text-[#2F251C]">Vui lòng đăng nhập</h2>
            <p className="mb-8 text-[#5C4C3E]">Bạn cần đăng nhập để xem lịch sử mua hàng</p>

            <button
              onClick={() => navigate("/login")}
              className="neo-btn px-8 py-3 font-bold transition"
            >
              Đăng nhập
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen py-12">
      <div className="max-w-7xl mx-auto px-4">
        <h1 className="mb-6 text-3xl font-bold text-[#2F251C]">Lịch sử mua hàng</h1>

        <div className="neo-panel mb-6 rounded-2xl p-4 md:p-5">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-3">
            <div className="lg:col-span-2">
              <label className="mb-1 block text-sm text-[#5C4C3E]">Tim theo mã don / sản phẩm</label>
              <div className="relative">
                <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#87776A]" />
                <input
                  type="text"
                  value={keyword}
                  onChange={(e) => setKeyword(e.target.value)}
                  placeholder="Nhap ma don hoac ten san pham"
                  className="w-full rounded-lg border border-[#E6D8C9] bg-white pl-9 pr-3 py-2 text-[#2F251C] outline-none focus:border-[#C8743A]"
                />
              </div>
            </div>
            <div>
              <label className="mb-1 block text-sm text-[#5C4C3E]">Trạng thái</label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className="w-full rounded-lg border border-[#E6D8C9] bg-white px-3 py-2 text-[#2F251C] outline-none focus:border-[#C8743A]"
              >
                {statusOptions.map((item) => (
                  <option key={item.value} value={item.value}>
                    {item.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-sm text-[#5C4C3E]">Từ ngày</label>
              <input
                type="date"
                value={fromDate}
                onChange={(e) => setFromDate(e.target.value)}
                className="w-full rounded-lg border border-[#E6D8C9] bg-white px-3 py-2 text-[#2F251C] outline-none focus:border-[#C8743A]"
              />
            </div>
            <div>
              <label className="mb-1 block text-sm text-[#5C4C3E]">Đến ngày</label>
              <input
                type="date"
                value={toDate}
                onChange={(e) => setToDate(e.target.value)}
                className="w-full rounded-lg border border-[#E6D8C9] bg-white px-3 py-2 text-[#2F251C] outline-none focus:border-[#C8743A]"
              />
            </div>
          </div>
          <div className="flex flex-wrap gap-2 mt-4">
            <button
              onClick={handleApplyFilters}
              className="neo-btn rounded-lg px-4 py-2 transition"
            >
              Áp dụng lọc
            </button>
            <button
              onClick={handleResetFilters}
              className="rounded-lg border border-[#E6D8C9] bg-white px-4 py-2 text-[#2F251C] transition hover:bg-[#F6E6D8]"
            >
              Xóa lọc
            </button>
          </div>
        </div>

        {loading ? (
          <div className="neo-panel rounded-2xl py-12 text-center shadow">
            <Package size={64} className="mx-auto mb-6 text-[#5F7A4C]" />
            <h2 className="mb-2 text-xl font-semibold text-[#2F251C]">Đang tải lịch sử mua hàng...</h2>
          </div>
        ) : error ? (
          <div className="neo-panel rounded-2xl py-12 text-center shadow">
            <Package size={64} className="mx-auto mb-6 text-[#5F7A4C]" />
            <h2 className="mb-2 text-xl font-semibold text-[#2F251C]">Có lỗi xảy ra</h2>
            <p className="text-[#5C4C3E]">{error}</p>
          </div>
        ) : orders.length === 0 ? (
          <div className="neo-panel rounded-2xl py-12 text-center shadow">
            <Package size={64} className="mx-auto mb-6 text-[#5F7A4C]" />
            <h2 className="mb-2 text-xl font-semibold text-[#2F251C]">Bạn chưa có lịch sử mua hàng</h2>
            <p className="text-[#5C4C3E]">Hãy mua sản phẩm ngay bây giờ</p>
            <button
              onClick={() => navigate("/products")}
              className="neo-btn mt-4 rounded-lg px-6 py-2 font-bold transition"
            >
              Mua ngay
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {orders.map((order) => {
              const statusInfor = statusbar[order.status] || statusbar.PENDING;
              const StatusIcon = statusInfor.icon;

              return (
                <div key={order.id} className="neo-panel rounded-2xl p-6 transition hover:shadow-md">
                  <div className="flex flex-col gap-4">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <h3 className="text-lg font-semibold text-[#2F251C]">Mã đơn #{order.orderCode || order.id}</h3>
                        <p className="text-sm text-[#87776A]">
                          Ngày dat: {order.createdAt ? new Date(order.createdAt).toLocaleDateString() : "-"}
                        </p>
                      </div>
                      <span className="inline-flex items-center gap-2 rounded-full border border-[#E6D8C9] bg-[#F7F3EC] px-3 py-1 text-sm font-medium text-[#5C4C3E]">
                        <StatusIcon size={16} /> {statusInfor.label}
                      </span>
                    </div>

                    <div className="border-t border-[#E6D8C9] pt-4">
                      <p className="mb-2 text-sm text-[#87776A]">Sản phẩm ({order.totalItems || 0})</p>
                      <p className="font-semibold text-[#2F251C]">{(order.productNames || []).join(", ") || "-"}</p>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#E6D8C9] pt-4">
                      <div>
                        <p className="text-sm text-[#5C4C3E]">
                          Phí ship: <span className="font-semibold text-[#2F251C]">{Number(order.shippingFee || 0).toLocaleString("vi-VN")} đ</span>
                        </p>
                        <p className="text-sm text-[#5C4C3E]">
                          Tổng tiền (đã gồm ship): <span className="font-bold text-[#C8743A]">{Number(order.totalAmount || 0).toLocaleString("vi-VN")} đ</span>
                        </p>
                      </div>
                      <button
                        onClick={() => setSelectedOrder(order)}
                        className="rounded-lg border border-[#E6D8C9] bg-white px-4 py-2 text-[#2F251C] transition hover:bg-[#F6E6D8]"
                      >
                        Xem chi tiết
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {totalPages > 1 && (
          <div className="flex items-center justify-center gap-3 mt-6">
            <button
              onClick={() => setPage((prev) => Math.max(prev - 1, 0))}
              disabled={page === 0}
              className="rounded-lg border border-[#E6D8C9] bg-white px-4 py-2 text-[#2F251C] transition hover:bg-[#F6E6D8] disabled:opacity-50"
            >
              Trang trước
            </button>
            <span className="text-sm text-[#5C4C3E]">
              Trang {page + 1} / {totalPages}
            </span>
            <button
              onClick={() => setPage((prev) => Math.min(prev + 1, totalPages - 1))}
              disabled={page >= totalPages - 1}
              className="rounded-lg border border-[#E6D8C9] bg-white px-4 py-2 text-[#2F251C] transition hover:bg-[#F6E6D8] disabled:opacity-50"
            >
              Trang sau
            </button>
          </div>
        )}

        {selectedOrder && (
          <OrderDetailModal
            order={selectedOrder}
            statusInfo={statusbar[selectedOrder.status] || statusbar.PENDING}
            actionLoading={actionLoading}
            onCancel={handleCancelOrder}
            onReorder={handleReorder}
            onConfirmReceived={handleConfirmReceived}
            onRequestReturn={handleRequestReturn}
            onClose={() => setSelectedOrder(null)}
          />
        )}
      </div>
    </div>
  );
}
