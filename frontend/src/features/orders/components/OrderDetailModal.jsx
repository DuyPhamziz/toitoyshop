import React, { useEffect, useState } from "react";
import { CheckCircle2, Loader2, RotateCcw, X, XCircle, Undo2, CornerDownLeft } from "lucide-react";
import "./OrderDetailModal.css";

const getStatusBadgeClass = (status) => {
  switch ((status || "").toLowerCase()) {
    case "completed":
    case "refunded":
      return "border-emerald-300/55 bg-emerald-300/20 text-emerald-800 font-bold";
    case "cancelled":
    case "return_rejected":
      return "border-rose-300/55 bg-rose-300/20 text-rose-800 font-bold";
    case "shipped":
    case "shipping":
      return "border-sky-300/55 bg-sky-300/20 text-sky-800 font-bold";
    case "return_requested":
    case "return_approved":
      return "border-amber-300/55 bg-amber-300/20 text-amber-800 font-bold";
    default:
      return "border-slate-300/55 bg-slate-300/20 text-slate-800 font-bold";
  }
};

export default function OrderDetailModal({
  order,
  statusInfo,
  onClose,
  onCancel,
  onReorder,
  onConfirmReceived,
  onRequestReturn,
  actionLoading = { cancel: false, reorder: false, return: false },
}) {
  const [showReturnForm, setShowReturnForm] = useState(false);
  const [returnReason, setReturnReason] = useState("");

  useEffect(() => {
    const onEsc = (event) => {
      if (event.key === "Escape") {
        onClose();
      }
    };

    document.addEventListener("keydown", onEsc);
    return () => document.removeEventListener("keydown", onEsc);
  }, [onClose]);

  if (!order) return null;

  const status = (order.status || "pending").toLowerCase();
  const canCancel = status !== "cancelled" && status !== "completed" && status !== "delivered" && status !== "refunded" && !status.includes("return");
  const canReorder = Array.isArray(order.items) && order.items.length > 0;
  const canConfirmReceived = status === "shipped" || status === "shipping";
  const canReturn = (status === "delivered" || status === "completed") && !status.includes("return");

  const handleSubmitReturn = () => {
    if (!returnReason.trim()) return;
    onRequestReturn?.(order, returnReason);
    setShowReturnForm(false);
  };

  return (
    <div
      className="order-modal-backdrop fixed inset-0 z-50 flex items-center justify-center bg-slate-900/70 p-4"
      onClick={onClose}
      role="presentation"
    >
      <div
        className="order-modal-panel neo-panel flex w-full max-w-3xl flex-col rounded-2xl shadow-2xl bg-white overflow-hidden"
        style={{ maxHeight: "min(92vh, 900px)" }}
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label="Chi tiết đơn hàng"
      >
        {/* Header */}
        <div className="flex-shrink-0 flex items-start justify-between gap-4 border-b border-[#E6D8C9] p-5 pr-4">
          <div>
            <h2 className="text-xl font-bold text-[#2F251C]">Chi tiết đơn #{order.orderCode || order.id?.substring?.(0, 8) || order.id}</h2>
            <p className="mt-1 text-sm text-[#87776A]">
              Ngày đặt: {order.createdAt ? new Date(order.createdAt).toLocaleString("vi-VN") : "-"}
            </p>
            <span className={`mt-3 inline-flex items-center rounded-full border px-3 py-1 text-xs font-semibold ${getStatusBadgeClass(status)}`}>
              {statusInfo?.label || order.status || "pending"}
            </span>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg border border-[#E6D8C9] bg-white p-2 text-[#2F251C] transition hover:bg-[#F6E6D8]"
            aria-label="Đóng"
          >
            <X size={18} />
          </button>
        </div>

        <div className="order-modal-body flex-1 overflow-y-auto px-6 py-4 space-y-4">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="rounded-xl border border-[#E6D8C9] bg-[#F7F3EC] p-4">
              <p className="text-sm text-[#87776A]">Phương thức thanh toán</p>
              <p className="mt-1 font-semibold text-[#2F251C]">{order.paymentMethod || "-"}</p>

              <p className="mt-3 text-sm text-[#87776A]">Phí vận chuyển</p>
              <p className="mt-1 font-semibold text-[#2F251C]">{Number(order.shippingFee || 0).toLocaleString("vi-VN")} đ</p>

              <p className="mt-3 text-sm text-[#87776A]">Tổng tiền</p>
              <p className="mt-1 font-bold text-[#C8743A]">{Number(order.totalAmount || 0).toLocaleString("vi-VN")} đ</p>
            </div>

            <div className="rounded-xl border border-[#E6D8C9] bg-[#F7F3EC] p-4">
              <p className="text-sm text-[#87776A]">Địa chỉ giao hàng</p>
              <p className="mt-1 font-semibold text-[#2F251C]">{order.shippingAddress || "-"}</p>

              <p className="mt-3 text-sm text-[#87776A]">Số điện thoại</p>
              <p className="mt-1 font-semibold text-[#2F251C]">{order.shippingPhone || "-"}</p>

              <p className="mt-3 text-sm text-[#87776A]">Ghi chú</p>
              <p className="mt-1 font-semibold text-[#2F251C]">{order.notes || "Không có"}</p>
            </div>
          </div>

          {/* Return Info Box if applicable */}
          {(order.returnReason || order.status?.includes("RETURN") || order.status === "REFUNDED") && (
            <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 space-y-2">
              <h4 className="font-bold text-amber-900 flex items-center gap-2 text-sm">
                <Undo2 size={16} /> Thông tin trả hàng & Hoàn tiền
              </h4>
              {order.returnReason && (
                <p className="text-xs text-amber-800">
                  <strong>Lý do trả hàng:</strong> {order.returnReason}
                </p>
              )}
              {order.returnStaffNote && (
                <p className="text-xs text-amber-800">
                  <strong>Ghi chú từ cửa hàng:</strong> {order.returnStaffNote}
                </p>
              )}
              {order.refundAmount > 0 && (
                <p className="text-xs font-bold text-emerald-700">
                  Đã hoàn tiền vào ví: {Number(order.refundAmount).toLocaleString("vi-VN")} đ
                </p>
              )}
            </div>
          )}

          {/* Return Form Input */}
          {showReturnForm && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 p-4 space-y-3">
              <h4 className="font-bold text-rose-900 text-sm flex items-center gap-2">
                <CornerDownLeft size={16} /> Nhập lý do yêu cầu trả hàng
              </h4>
              <textarea
                value={returnReason}
                onChange={(e) => setReturnReason(e.target.value)}
                placeholder="Mô tả chi tiết lý do bạn muốn trả hàng (VD: Sản phẩm lỗi, không đúng mô tả...)"
                rows={3}
                className="w-full rounded-lg border border-rose-300 bg-white p-3 text-sm outline-none focus:ring-2 focus:ring-rose-400"
              />
              <div className="flex justify-end gap-2">
                <button
                  onClick={() => setShowReturnForm(false)}
                  className="px-3 py-1.5 rounded-lg border border-gray-300 bg-white text-xs font-medium text-gray-700"
                >
                  Hủy
                </button>
                <button
                  onClick={handleSubmitReturn}
                  disabled={!returnReason.trim() || actionLoading.return}
                  className="px-4 py-1.5 rounded-lg bg-rose-600 text-white text-xs font-bold hover:bg-rose-700 disabled:opacity-50"
                >
                  {actionLoading.return ? "Đang gửi..." : "Gửi yêu cầu trả hàng"}
                </button>
              </div>
            </div>
          )}

          <div className="rounded-xl border border-[#E6D8C9] bg-[#F7F3EC] p-4">
            <h3 className="mb-3 text-lg font-semibold text-[#2F251C]">Sản phẩm trong đơn</h3>

            {Array.isArray(order.items) && order.items.length > 0 ? (
              <div className="space-y-2">
                {order.items.map((item) => (
                  <div
                    key={item.id || `${item.productId}-${item.variantId}`}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[#E6D8C9] bg-white px-3 py-2"
                  >
                    <div>
                      <p className="font-medium text-[#2F251C]">{item.productName || "Sản phẩm"}</p>
                      <p className="text-xs text-[#87776A]">SL: {item.quantity || 0}</p>
                    </div>
                    <p className="font-semibold text-[#C8743A]">
                      {Number((item.price || 0) * (item.quantity || 0)).toLocaleString("vi-VN")} đ
                    </p>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-[#5C4C3E]">Không có dữ liệu chi tiết sản phẩm.</p>
            )}
          </div>
        </div>

        <div className="flex-shrink-0 flex flex-wrap items-center justify-end gap-3 border-t border-[#E6D8C9] bg-[#FCF7EF] px-6 py-4">
          {canReturn && !showReturnForm && (
            <button
              onClick={() => setShowReturnForm(true)}
              className="inline-flex items-center gap-2 rounded-lg border border-amber-500 bg-amber-50 px-4 py-2 text-amber-800 text-sm font-semibold transition hover:bg-amber-100"
            >
              <Undo2 size={16} /> Yêu cầu trả hàng
            </button>
          )}

          <button
            onClick={() => onReorder?.(order)}
            disabled={!canReorder || actionLoading.reorder}
            className="inline-flex items-center gap-2 rounded-lg border border-cyan-500 bg-cyan-50 px-4 py-2 text-cyan-700 text-sm font-semibold transition hover:bg-cyan-100 disabled:cursor-not-allowed disabled:opacity-40"
          >
            {actionLoading.reorder ? <Loader2 size={16} className="animate-spin" /> : <RotateCcw size={16} />}
            Đặt lại
          </button>

          {canConfirmReceived && (
            <button
              onClick={() => onConfirmReceived?.(order)}
              disabled={actionLoading.received}
              className="inline-flex items-center gap-2 rounded-lg border border-emerald-500 bg-emerald-50 px-4 py-2 text-emerald-700 text-sm font-semibold transition hover:bg-emerald-100 disabled:cursor-not-allowed disabled:opacity-40"
            >
              {actionLoading.received ? <Loader2 size={16} className="animate-spin" /> : <CheckCircle2 size={16} />}
              Đã nhận được hàng
            </button>
          )}

          {canCancel && (
            <button
              onClick={() => onCancel?.(order)}
              disabled={actionLoading.cancel}
              className="inline-flex items-center gap-2 rounded-lg border border-rose-500 bg-rose-50 px-4 py-2 text-rose-700 text-sm font-semibold transition hover:bg-rose-100 disabled:cursor-not-allowed disabled:opacity-40"
            >
              {actionLoading.cancel ? <Loader2 size={16} className="animate-spin" /> : <XCircle size={16} />}
              Hủy đơn
            </button>
          )}

          <button
            onClick={onClose}
            className="rounded-lg border border-[#E6D8C9] bg-white px-4 py-2 text-sm font-semibold text-[#2F251C] transition hover:bg-[#F6E6D8]"
          >
            Đóng
          </button>
        </div>
      </div>
    </div>
  );
}

