import React, { useEffect } from "react";
import { CheckCircle2, Loader2, RotateCcw, X, XCircle } from "lucide-react";
import "./OrderDetailModal.css";

const getStatusBadgeClass = (status) => {
  switch ((status || "").toLowerCase()) {
    case "completed":
      return "border-emerald-300/55 bg-emerald-300/20 text-emerald-100";
    case "cancelled":
      return "border-rose-300/55 bg-rose-300/20 text-rose-100";
    case "shipping":
      return "border-sky-300/55 bg-sky-300/20 text-sky-100";
    case "paid":
      return "border-violet-300/55 bg-violet-300/20 text-violet-100";
    default:
      return "border-amber-300/55 bg-amber-300/20 text-amber-100";
  }
};

export default function OrderDetailModal({
  order,
  statusInfo,
  onClose,
  onCancel,
  onReorder,
  onConfirmReceived,
  actionLoading = { cancel: false, reorder: false },
}) {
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
  const canCancel = status !== "cancelled" && status !== "completed";
  const canReorder = Array.isArray(order.items) && order.items.length > 0;
  const canConfirmReceived = status === "shipped" || status === "shipping";

  return (
    <div
      className="order-modal-backdrop fixed inset-0 z-50 flex items-center justify-center bg-slate-900/70 p-4"
      onClick={onClose}
      role="presentation"
    >
      <div
        className="order-modal-panel neo-panel flex w-full max-w-3xl flex-col rounded-2xl shadow-2xl"
        style={{ maxHeight: "min(92vh, 900px)" }}
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label="Chi tiet don hang"
      >
        {/* Header */}
        <div className="flex-shrink-0 flex items-start justify-between gap-4 border-b border-[#E6D8C9] p-5 pr-4">
          <div>
            <h2 className="text-xl font-bold text-[#2F251C]">Chi tiet don #{order.orderCode || order.id}</h2>
            <p className="mt-1 text-sm text-[#87776A]">
              Ngay dat: {order.createdAt ? new Date(order.createdAt).toLocaleString("vi-VN") : "-"}
            </p>
            <span className={`mt-3 inline-flex items-center rounded-full border px-3 py-1 text-xs font-semibold ${getStatusBadgeClass(status)}`}>
              {statusInfo?.label || order.status || "pending"}
            </span>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg border border-[#E6D8C9] bg-white p-2 text-[#2F251C] transition hover:bg-[#F6E6D8]"
            aria-label="Dong"
          >
            <X size={18} />
          </button>
        </div>

        <div className="order-modal-body flex-1 overflow-y-auto px-6 py-4">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="rounded-xl border border-[#E6D8C9] bg-[#F7F3EC] p-4">
            <p className="mt-3 text-sm text-[#87776A]">Phuong thuc thanh toan</p>
            <p className="mt-1 font-semibold text-[#2F251C]">{order.paymentMethod || "-"}</p>

            <p className="mt-3 text-sm text-[#87776A]">Phi van chuyen</p>
            <p className="mt-1 font-semibold text-[#2F251C]">{Number(order.shippingFee || 0).toLocaleString("vi-VN")} đ</p>

            <p className="mt-3 text-sm text-[#87776A]">Tong tien</p>
            <p className="mt-1 font-bold text-[#C8743A]">{Number(order.totalAmount || 0).toLocaleString("vi-VN")} đ</p>
            </div>

            <div className="rounded-xl border border-[#E6D8C9] bg-[#F7F3EC] p-4">
              <p className="text-sm text-[#87776A]">Dia chi giao hang</p>
              <p className="mt-1 font-semibold text-[#2F251C]">{order.shippingAddress || "-"}</p>

              <p className="mt-3 text-sm text-[#87776A]">So dien thoai</p>
              <p className="mt-1 font-semibold text-[#2F251C]">{order.shippingPhone || "-"}</p>

              <p className="mt-3 text-sm text-[#87776A]">Ghi chu</p>
              <p className="mt-1 font-semibold text-[#2F251C]">{order.notes || "Khong co"}</p>
            </div>
          </div>

          <div className="mt-4 rounded-xl border border-[#E6D8C9] bg-[#F7F3EC] p-4">
            <h3 className="mb-3 text-lg font-semibold text-[#2F251C]">San pham trong don</h3>

            {Array.isArray(order.items) && order.items.length > 0 ? (
              <div className="space-y-2">
                {order.items.map((item) => (
                  <div
                    key={item.id || `${item.productId}-${item.variantId}`}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[#E6D8C9] bg-white px-3 py-2"
                  >
                    <div>
                      <p className="font-medium text-[#2F251C]">{item.productName || "San pham"}</p>
                      <p className="text-xs text-[#87776A]">SL: {item.quantity || 0}</p>
                    </div>
                    <p className="font-semibold text-[#C8743A]">
                      {Number((item.price || 0) * (item.quantity || 0)).toLocaleString("vi-VN")} đ
                    </p>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-[#5C4C3E]">Khong co du lieu chi tiet san pham.</p>
            )}
          </div>
        </div>

        <div className="flex-shrink-0 flex flex-wrap items-center justify-end gap-3 border-t border-[#E6D8C9] bg-[#FCF7EF] px-6 py-4">
          <button
            onClick={() => onReorder?.(order)}
            disabled={!canReorder || actionLoading.reorder}
            className="inline-flex items-center gap-2 rounded-lg border border-cyan-500 bg-cyan-50 px-4 py-2 text-cyan-700 transition hover:bg-cyan-100 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-cyan-50"
          >
            {actionLoading.reorder ? <Loader2 size={16} className="animate-spin" /> : <RotateCcw size={16} />}
            Dat lai
          </button>
          <button
            onClick={() => onConfirmReceived?.(order)}
            disabled={!canConfirmReceived || actionLoading.received}
            className="inline-flex items-center gap-2 rounded-lg border border-emerald-500 bg-emerald-50 px-4 py-2 text-emerald-700 transition hover:bg-emerald-100 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-emerald-50"
          >
            {actionLoading.received ? <Loader2 size={16} className="animate-spin" /> : <CheckCircle2 size={16} />}
            Da nhan duoc hang
          </button>
          <button
            onClick={() => onCancel?.(order)}
            disabled={!canCancel || actionLoading.cancel}
            className="inline-flex items-center gap-2 rounded-lg border border-rose-500 bg-rose-50 px-4 py-2 text-rose-700 transition hover:bg-rose-100 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-rose-50"
          >
            {actionLoading.cancel ? <Loader2 size={16} className="animate-spin" /> : <XCircle size={16} />}
            Huy don
          </button>
          <button
            onClick={onClose}
            className="rounded-lg border border-[#E6D8C9] bg-white px-4 py-2 text-[#2F251C] transition hover:bg-[#F6E6D8]"
          >
            Dong
          </button>
        </div>
      </div>
    </div>
  );
}
