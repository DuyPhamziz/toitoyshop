import { useState, useEffect, useCallback } from "react";
import {
  Search,
  Eye,
  Check,
  X,
  Package,
  Clock,
  Truck,
  CheckCircle,
  RefreshCw,
  AlertCircle,
  ChevronLeft,
  ChevronRight,
  ShoppingBag,
  CreditCard,
  MapPin,
  Phone,
  CalendarDays,
  Plus,
  Minus,
} from "lucide-react";
import { getAllOrders, updateOrderStatus, approveReturn, rejectReturn } from "../../../api/orderApi";
import { formatCurrency } from "../../../shared/utils/formatters";

// ─── Status config ──────────────────────────────────────────────────────────────

const STATUS_MAP = {
  PENDING: "pending",
  PAID: "paid",
  PROCESSING: "processing",
  SHIPPED: "shipping",
  DELIVERED: "completed",
  CANCELLED: "cancelled",
  RETURN_REQUESTED: "return_requested",
  RETURN_APPROVED: "return_approved",
  RETURN_REJECTED: "return_rejected",
  REFUNDED: "refunded",
};

const BACKEND_STATUS = {
  pending: "PENDING",
  paid: "PAID",
  processing: "PROCESSING",
  shipping: "SHIPPED",
  completed: "DELIVERED",
  cancelled: "CANCELLED",
  return_requested: "RETURN_REQUESTED",
  return_approved: "RETURN_APPROVED",
  return_rejected: "RETURN_REJECTED",
  refunded: "REFUNDED",
};

const STATUSES = ["pending", "paid", "processing", "shipping", "completed", "cancelled", "return_requested", "refunded"];

const statusConfig = {
  pending: {
    label: "Chờ xử lý",
    color: "bg-yellow-50 border-yellow-200 text-yellow-700",
    icon: <Clock size={14} />,
    dot: "bg-yellow-400",
    accent: "border-yellow-400",
  },
  paid: {
    label: "Đã thanh toán",
    color: "bg-teal-50 border-teal-200 text-teal-700",
    icon: <CheckCircle size={14} />,
    dot: "bg-teal-500",
    accent: "border-teal-400",
  },
  processing: {
    label: "Đang xử lý",
    color: "bg-blue-50 border-blue-200 text-blue-700",
    icon: <Package size={14} />,
    dot: "bg-blue-500",
    accent: "border-blue-400",
  },
  shipping: {
    label: "Đang giao",
    color: "bg-purple-50 border-purple-200 text-purple-700",
    icon: <Truck size={14} />,
    dot: "bg-purple-500",
    accent: "border-purple-400",
  },
  completed: {
    label: "Hoàn thành",
    color: "bg-green-50 border-green-200 text-green-700",
    icon: <CheckCircle size={14} />,
    dot: "bg-green-500",
    accent: "border-green-400",
  },
  cancelled: {
    label: "Đã hủy",
    color: "bg-red-50 border-red-200 text-red-600",
    icon: <X size={14} />,
    dot: "bg-red-400",
    accent: "border-red-400",
  },
  return_requested: {
    label: "Yêu cầu trả hàng",
    color: "bg-amber-100 border-amber-300 text-amber-800",
    icon: <AlertCircle size={14} />,
    dot: "bg-amber-500",
    accent: "border-amber-400",
  },
  return_approved: {
    label: "Đã duyệt trả hàng",
    color: "bg-cyan-100 border-cyan-300 text-cyan-800",
    icon: <CheckCircle size={14} />,
    dot: "bg-cyan-500",
    accent: "border-cyan-400",
  },
  return_rejected: {
    label: "Từ chối trả hàng",
    color: "bg-rose-100 border-rose-300 text-rose-800",
    icon: <X size={14} />,
    dot: "bg-rose-500",
    accent: "border-rose-400",
  },
  refunded: {
    label: "Đã hoàn tiền",
    color: "bg-emerald-100 border-emerald-300 text-emerald-800",
    icon: <CheckCircle size={14} />,
    dot: "bg-emerald-500",
    accent: "border-emerald-400",
  },
};

const NEXT_ACTIONS = {
  pending: { next: "processing", label: "Nhận đơn", color: "bg-blue-600 hover:bg-blue-700" },
  processing: { next: "shipping", label: "Giao hàng", color: "bg-purple-600 hover:bg-purple-700" },
  shipping: { next: "completed", label: "Hoàn thành", color: "bg-green-600 hover:bg-green-700" },
};

const PAGE_SIZE = 20;

// ─── Sub-components ──────────────────────────────────────────────────────────────

function Toast({ toast }) {
  if (!toast) return null;
  return (
    <div
      className={`fixed top-4 right-4 z-[60] flex items-center gap-2.5 rounded-xl px-4 py-3 text-sm font-semibold text-white shadow-xl transition-all ${
        toast.type === "success" ? "bg-emerald-600" : "bg-red-600"
      }`}
    >
      {toast.type === "success" ? <CheckCircle size={16} /> : <AlertCircle size={16} />}
      {toast.message}
    </div>
  );
}

function StatCard({ label, value, icon, accent, delay = 0 }) {
  return (
    <div
      className={`relative overflow-hidden rounded-2xl border bg-gradient-to-br p-4 shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md ${accent}`}
      style={{ animationDelay: `${delay}ms` }}
    >
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs font-semibold text-slate-500">{label}</p>
          <p className="mt-1 text-2xl font-black text-slate-900">{value ?? "…"}</p>
        </div>
        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/60 shadow-sm">{icon}</div>
      </div>
    </div>
  );
}

function StatusFilterBar({ current, counts, onChange }) {
  return (
    <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
      <button
        onClick={() => onChange("all")}
        className={`flex-shrink-0 rounded-xl border px-4 py-2 text-sm font-semibold transition-all ${
          current === "all"
            ? "border-slate-800 bg-slate-900 text-white shadow-sm"
            : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
        }`}
      >
        Tất cả
        {counts?.all > 0 && (
          <span className="ml-1.5 inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-slate-200 px-1.5 text-xs font-bold text-slate-600">
            {counts.all}
          </span>
        )}
      </button>
      {STATUSES.map((s) => {
        const cfg = statusConfig[s];
        const isActive = current === s;
        return (
          <button
            key={s}
            onClick={() => onChange(s)}
            className={`flex-shrink-0 inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-sm font-semibold transition-all ${
              isActive ? `${cfg.color} border-current font-bold shadow-sm` : "border-slate-200 bg-white text-slate-500 hover:bg-slate-50"
            }`}
          >
            {cfg.icon}
            {cfg.label}
            {counts?.[s] > 0 && (
              <span
                className={`inline-flex h-5 min-w-5 items-center justify-center rounded-full px-1.5 text-xs font-bold ${
                  isActive ? "bg-white/40" : "bg-slate-100"
                }`}
              >
                {counts[s]}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}

function OrderDetailModal({ order, onClose, onStatusChange, actionLoading }) {
  if (!order) return null;
  const cfg = statusConfig[order.status] || statusConfig.pending;
  const nextAction = NEXT_ACTIONS[order.status];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" onClick={onClose}>
      <div
        className="bg-white rounded-2xl w-full max-w-xl max-h-[85vh] overflow-hidden shadow-2xl flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className={`flex items-center justify-between border-b px-6 py-4 ${cfg.color}`}>
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/50 shadow-sm">
              <Package size={20} />
            </div>
            <div>
              <h2 className="text-base font-black">Chi tiết đơn hàng</h2>
              <p className="text-xs opacity-70 font-mono">{order.id}</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <span className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-sm font-bold ${cfg.color}`}>
              {cfg.icon}
              {cfg.label}
            </span>
            <button onClick={onClose} className="rounded-lg p-1.5 hover:bg-white/30 transition">
              <X size={18} />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-5">
          {/* Customer info */}
          <div className="rounded-xl border border-slate-100 bg-slate-50 p-4">
            <h3 className="mb-3 text-xs font-bold uppercase tracking-wider text-slate-400">Khách hàng</h3>
            <div className="grid grid-cols-2 gap-3">
              {order.shippingPhone && (
                <div className="flex items-center gap-2">
                  <Phone size={13} className="text-slate-400 flex-shrink-0" />
                  <span className="text-sm font-semibold text-slate-700">{order.shippingPhone}</span>
                </div>
              )}
              {order.paymentMethod && (
                <div className="flex items-center gap-2">
                  <CreditCard size={13} className="text-slate-400 flex-shrink-0" />
                  <span className="text-sm text-slate-600">{order.paymentMethod}</span>
                </div>
              )}
              {order.shippingAddress && (
                <div className="col-span-2 flex items-start gap-2">
                  <MapPin size={13} className="mt-0.5 flex-shrink-0 text-slate-400" />
                  <span className="text-sm text-slate-600">{order.shippingAddress}</span>
                </div>
              )}
              {order.createdAt && (
                <div className="col-span-2 flex items-center gap-2">
                  <CalendarDays size={13} className="text-slate-400 flex-shrink-0" />
                  <span className="text-sm text-slate-600">
                    {new Date(order.createdAt).toLocaleString("vi-VN")}
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* Products */}
          {order.items?.length > 0 && (
            <div>
              <h3 className="mb-3 text-xs font-bold uppercase tracking-wider text-slate-400">
                Sản phẩm ({order.items.length})
              </h3>
              <div className="space-y-3">
                {order.items.map((item, idx) => (
                  <div key={idx} className="flex items-center gap-3 rounded-xl border border-slate-100 bg-white p-3 shadow-sm">
                    <div className="h-14 w-14 flex-shrink-0 overflow-hidden rounded-lg border border-slate-100 bg-slate-50">
                      {item.imageUrl ? (
                        <img src={item.imageUrl} alt={item.productName} className="h-full w-full object-cover" />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center">
                          <Package size={20} className="text-slate-300" />
                        </div>
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-bold text-slate-800 truncate">{item.productName || item.name || "—"}</p>
                      <p className="text-xs text-slate-400">
                        {item.variantInfo || item.sku ? (item.variantInfo || item.sku) : ""}
                      </p>
                    </div>
                    <div className="text-right flex-shrink-0">
                      <p className="text-sm font-bold text-slate-800">{formatCurrency(item.price)}</p>
                      <p className="text-xs text-slate-400">× {item.quantity}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Total */}
          <div className="space-y-2 rounded-xl border-2 border-slate-100 bg-slate-50 p-4">
            <div className="flex items-center justify-between">
              <span className="text-sm font-semibold text-slate-500">Tạm tính hàng</span>
              <span className="text-sm font-bold text-slate-700">
                {formatCurrency(Math.max(0, Number(order.totalAmount || 0) - Number(order.shippingFee || 0)))}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm font-semibold text-slate-500">Phí vận chuyển</span>
              <span className="text-sm font-bold text-slate-700">{formatCurrency(order.shippingFee || 0)}</span>
            </div>
            <div className="flex items-center justify-between border-t border-slate-200 pt-2">
              <span className="text-sm font-semibold text-slate-500">Tổng cộng (đã gồm ship)</span>
              <span className="text-xl font-black text-primary">{formatCurrency(order.totalAmount)}</span>
            </div>
          </div>

          {/* Return Info Box */}
          {(order.returnReason || order.status === "return_requested" || order.status === "refunded") && (
            <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 space-y-1">
              <p className="text-xs font-bold uppercase tracking-wider text-amber-700">Thông tin trả hàng</p>
              {order.returnReason && <p className="text-sm font-semibold text-amber-900">Lý do: {order.returnReason}</p>}
              {order.returnStaffNote && <p className="text-xs text-amber-800">Ghi chú: {order.returnStaffNote}</p>}
              {order.refundAmount > 0 && <p className="text-xs font-bold text-emerald-700">Số tiền đã hoàn: {formatCurrency(order.refundAmount)}</p>}
            </div>
          )}
        </div>

        {/* Footer actions */}
        {(nextAction || order.status === "pending" || order.status === "processing" || order.status === "return_requested") && (
          <div className="border-t border-slate-100 px-6 py-4">
            <div className="flex gap-3">
              {order.status === "return_requested" && (
                <>
                  <button
                    onClick={() => onApproveReturn?.(order.id)}
                    disabled={actionLoading === order.id}
                    className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-3 text-sm font-bold text-white shadow-sm hover:bg-emerald-700 disabled:opacity-50"
                  >
                    {actionLoading === order.id ? <RefreshCw size={14} className="animate-spin" /> : <CheckCircle size={14} />}
                    Duyệt trả hàng & Hoàn tiền ví
                  </button>
                  <button
                    onClick={() => onRejectReturn?.(order.id)}
                    disabled={actionLoading === order.id}
                    className="inline-flex items-center justify-center gap-2 rounded-xl border border-rose-300 bg-white px-4 py-3 text-sm font-bold text-rose-600 hover:bg-rose-50 disabled:opacity-50"
                  >
                    <X size={14} />
                    Từ chối
                  </button>
                </>
              )}
              {nextAction && (
                <button
                  onClick={() => onStatusChange(order.id, nextAction.next)}
                  disabled={actionLoading === order.id}
                  className={`flex-1 inline-flex items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-bold text-white shadow-sm transition disabled:opacity-50 ${nextAction.color}`}
                >
                  {actionLoading === order.id ? (
                    <RefreshCw size={14} className="animate-spin" />
                  ) : (
                    <Check size={14} />
                  )}
                  {nextAction.label}
                </button>
              )}
              {(order.status === "pending" || order.status === "processing") && (
                <button
                  onClick={() => onStatusChange(order.id, "cancelled")}
                  disabled={actionLoading === order.id}
                  className="inline-flex items-center justify-center gap-2 rounded-xl border border-red-200 px-4 py-3 text-sm font-bold text-red-600 transition hover:bg-red-50 disabled:opacity-50"
                >
                  <X size={14} />
                  Hủy đơn
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// ─── Main component ─────────────────────────────────────────────────────────────

export default function ManagerOrder() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [searchInput, setSearchInput] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [actionLoading, setActionLoading] = useState(null);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [toast, setToast] = useState(null);
  const [page, setPage] = useState(0);
  const [totalElements, setTotalElements] = useState(0);
  const totalPages = Math.max(1, Math.ceil(totalElements / PAGE_SIZE));

  const showToast = useCallback((type, message) => {
    setToast({ type, message });
    setTimeout(() => setToast(null), 3500);
  }, []);

  // Debounce search
  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(searchInput), 400);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const fetchOrders = useCallback(
    async (currentPage = 0, currentStatus = "all") => {
      setLoading(true);
      setError(null);
      try {
        const params = { page: currentPage, size: PAGE_SIZE };
        if (currentStatus && currentStatus !== "all") {
          params.status = BACKEND_STATUS[currentStatus] || currentStatus;
        }
        const res = await getAllOrders(params);
        const raw = res?.data;
        const pageData = Array.isArray(raw) ? raw : raw?.content || [];
        const total = Array.isArray(raw) ? pageData.length : raw?.totalElements || 0;
        setTotalElements(total);
        setOrders(
          pageData.map((order) => ({
            ...order,
            status: STATUS_MAP[order.status] || order.status?.toLowerCase(),
          }))
        );
      } catch (err) {
        setError(err?.response?.data?.message || "Không thể tải danh sách đơn hàng");
      } finally {
        setLoading(false);
      }
    },
    []
  );

  useEffect(() => {
    setPage(0);
    fetchOrders(0, statusFilter);
  }, [statusFilter, fetchOrders]);

  useEffect(() => {
    if (debouncedSearch || page > 0) {
      fetchOrders(page, statusFilter);
    }
  }, [page, debouncedSearch]); // eslint-disable-line

  const handlePageChange = (newPage) => {
    setPage(newPage);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleStatusChange = async (orderId, newStatus) => {
    setActionLoading(orderId);
    try {
      await updateOrderStatus(orderId, BACKEND_STATUS[newStatus]);
      setOrders((prev) => prev.map((o) => (o.id === orderId ? { ...o, status: newStatus } : o)));
      setSelectedOrder((o) => (o?.id === orderId ? { ...o, status: newStatus } : o));
      showToast("success", "Cập nhật trạng thái thành công");
    } catch (err) {
      showToast("error", err?.response?.data?.message || "Cập nhật thất bại");
    } finally {
      setActionLoading(null);
    }
  };

  const handleApproveReturn = async (orderId, staffNote = "Đã nhận hàng trả và hoàn tiền ví") => {
    setActionLoading(orderId);
    try {
      await approveReturn(orderId, staffNote);
      setOrders((prev) => prev.map((o) => (o.id === orderId ? { ...o, status: "refunded" } : o)));
      setSelectedOrder((o) => (o?.id === orderId ? { ...o, status: "refunded" } : o));
      showToast("success", "Đã duyệt trả hàng & hoàn tiền vào ví khách hàng thành công!");
    } catch (err) {
      showToast("error", err?.response?.data?.message || "Duyệt trả hàng thất bại");
    } finally {
      setActionLoading(null);
    }
  };

  const handleRejectReturn = async (orderId, staffNote = "Yêu cầu không đủ điều kiện trả hàng") => {
    setActionLoading(orderId);
    try {
      await rejectReturn(orderId, staffNote);
      setOrders((prev) => prev.map((o) => (o.id === orderId ? { ...o, status: "return_rejected" } : o)));
      setSelectedOrder((o) => (o?.id === orderId ? { ...o, status: "return_rejected" } : o));
      showToast("success", "Đã từ chối yêu cầu trả hàng");
    } catch (err) {
      showToast("error", err?.response?.data?.message || "Từ chối trả hàng thất bại");
    } finally {
      setActionLoading(null);
    }
  };

  // Stats
  const stats = {
    all: orders.length,
    pending: orders.filter((o) => o.status === "pending").length,
    paid: orders.filter((o) => o.status === "paid").length,
    processing: orders.filter((o) => o.status === "processing").length,
    shipping: orders.filter((o) => o.status === "shipping").length,
    completed: orders.filter((o) => o.status === "completed").length,
    cancelled: orders.filter((o) => o.status === "cancelled").length,
  };

  const displayedOrders = (debouncedSearch.trim()
    ? orders.filter(
        (o) =>
          o.id?.toLowerCase().includes(debouncedSearch.toLowerCase()) ||
          o.shippingPhone?.toLowerCase().includes(debouncedSearch.toLowerCase()) ||
          o.shippingAddress?.toLowerCase().includes(debouncedSearch.toLowerCase())
      )
    : orders
  );

  return (
    <div className="space-y-5">
      <Toast toast={toast} />

      {/* ── Header ─────────────────────────────────────────── */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="flex items-center gap-3 text-2xl font-black text-slate-800">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600 text-white shadow-sm">
              <ShoppingBag size={20} />
            </div>
            Quản lý đơn hàng
          </h1>
          <p className="text-sm text-slate-400 mt-1">Theo dõi, xử lý và cập nhật trạng thái đơn hàng</p>
        </div>
        <button
          onClick={() => fetchOrders(page, statusFilter)}
          className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-600 shadow-sm transition hover:bg-slate-50"
        >
          <RefreshCw size={14} className={loading ? "animate-spin" : ""} />
          Làm mới
        </button>
      </div>

      {/* ── Stats ─────────────────────────────────────────── */}
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <StatCard label="Tổng đơn" value={loading ? "…" : stats.all} icon={<ShoppingBag size={16} className="text-slate-600" />} accent="from-white to-slate-50" delay={0} />
        <StatCard label="Chờ xử lý" value={loading ? "…" : stats.pending} icon={<Clock size={16} className="text-yellow-600" />} accent="from-yellow-50 to-amber-50" delay={50} />
        <StatCard label="Đang xử lý" value={loading ? "…" : (stats.processing + stats.paid)} icon={<Package size={16} className="text-blue-600" />} accent="from-blue-50 to-indigo-50" delay={100} />
        <StatCard label="Hoàn thành" value={loading ? "…" : stats.completed} icon={<CheckCircle size={16} className="text-green-600" />} accent="from-green-50 to-emerald-50" delay={150} />
      </div>

      {/* ── Filter bar ─────────────────────────────────────── */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <StatusFilterBar current={statusFilter} counts={stats} onChange={(s) => { setStatusFilter(s); setPage(0); }} />
        <div className="mt-3 relative">
          <Search size={15} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Tìm theo mã đơn, SĐT, địa chỉ…"
            value={searchInput}
            onChange={(e) => { setSearchInput(e.target.value); setPage(0); }}
            className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-4 text-sm transition focus:border-blue-400 focus:bg-white focus:outline-none"
          />
        </div>
      </div>

      {/* ── Orders ─────────────────────────────────────────── */}
      <div className="rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center py-16 gap-3">
            <RefreshCw className="animate-spin text-blue-500" size={24} />
            <span className="text-slate-500">Đang tải đơn hàng…</span>
          </div>
        ) : error ? (
          <div className="flex flex-col items-center py-16 gap-3">
            <AlertCircle className="text-red-400" size={32} />
            <p className="text-red-600 font-semibold">{error}</p>
            <button onClick={() => fetchOrders(page, statusFilter)} className="px-5 py-2 bg-blue-600 text-white rounded-xl font-semibold hover:bg-blue-700">
              Thử lại
            </button>
          </div>
        ) : displayedOrders.length === 0 ? (
          <div className="flex flex-col items-center py-16 gap-3">
            <Package size={40} className="text-slate-300" />
            <p className="text-slate-500 font-semibold">
              {debouncedSearch ? "Không tìm thấy đơn hàng phù hợp" : "Không có đơn hàng nào"}
            </p>
          </div>
        ) : (
          <>
            <table className="w-full">
              <thead>
                <tr className="bg-gradient-to-r from-slate-800 to-slate-700 text-white text-sm">
                  <th className="px-5 py-3.5 text-left font-semibold">Mã đơn</th>
                  <th className="px-5 py-3.5 text-left font-semibold">Khách hàng</th>
                  <th className="px-5 py-3.5 text-left font-semibold">Ngày đặt</th>
                  <th className="px-5 py-3.5 text-right font-semibold">Tổng tiền</th>
                  <th className="px-5 py-3.5 text-center font-semibold">Trạng thái</th>
                  <th className="px-5 py-3.5 text-center font-semibold">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {displayedOrders.map((order) => {
                  const cfg = statusConfig[order.status] || statusConfig.pending;
                  const nextAction = NEXT_ACTIONS[order.status];
                  return (
                    <tr key={order.id} className="hover:bg-slate-50/60 transition">
                      <td className="px-5 py-4">
                        <p className="font-mono text-sm font-bold text-slate-800">{order.id?.slice(0, 8)}…</p>
                        <p className="text-xs text-slate-400 mt-0.5">{order.items?.length || 0} sản phẩm</p>
                      </td>
                      <td className="px-5 py-4">
                        <p className="text-sm font-semibold text-slate-700">{order.shippingPhone || "—"}</p>
                        <p className="text-xs text-slate-400 truncate max-w-[180px]">{order.shippingAddress || "—"}</p>
                      </td>
                      <td className="px-5 py-4 text-sm text-slate-500 whitespace-nowrap">
                        {order.createdAt ? new Date(order.createdAt).toLocaleString("vi-VN", { day: "2-digit", month: "2-digit", year: "2-digit", hour: "2-digit", minute: "2-digit" }) : "—"}
                      </td>
                      <td className="px-5 py-4 text-right">
                        <p className="font-bold text-slate-900">{formatCurrency(order.totalAmount)}</p>
                        <p className="text-xs text-slate-500">Ship: {formatCurrency(order.shippingFee || 0)}</p>
                        <p className="text-xs text-slate-400">{order.paymentMethod || "—"}</p>
                      </td>
                      <td className="px-5 py-4 text-center">
                        <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-bold ${cfg.color}`}>
                          {cfg.icon}
                          {cfg.label}
                        </span>
                      </td>
                      <td className="px-5 py-4">
                        <div className="flex items-center justify-center gap-1.5">
                          <button
                            onClick={() => setSelectedOrder(order)}
                            className="flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-600 transition hover:bg-slate-50 hover:border-slate-300"
                          >
                            <Eye size={12} />
                            Chi tiết
                          </button>
                          {order.status === "return_requested" && (
                            <>
                              <button
                                onClick={() => handleApproveReturn(order.id)}
                                disabled={actionLoading === order.id}
                                className="flex items-center gap-1 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white shadow-sm hover:bg-emerald-700 disabled:opacity-50"
                              >
                                {actionLoading === order.id ? <RefreshCw size={11} className="animate-spin" /> : <CheckCircle size={11} />}
                                Duyệt trả hàng
                              </button>
                              <button
                                onClick={() => handleRejectReturn(order.id)}
                                disabled={actionLoading === order.id}
                                className="flex items-center gap-1 rounded-lg border border-rose-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-rose-600 hover:bg-rose-50 disabled:opacity-50"
                              >
                                <X size={11} />
                              </button>
                            </>
                          )}
                          {nextAction && (
                            <button
                              onClick={() => handleStatusChange(order.id, nextAction.next)}
                              disabled={actionLoading === order.id}
                              className={`flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-bold text-white shadow-sm transition disabled:opacity-50 ${nextAction.color}`}
                            >
                              {actionLoading === order.id ? (
                                <RefreshCw size={11} className="animate-spin" />
                              ) : nextAction.next === "completed" ? (
                                <CheckCircle size={11} />
                              ) : nextAction.next === "shipping" ? (
                                <Truck size={11} />
                              ) : (
                                <Check size={11} />
                              )}
                              {nextAction.label}
                            </button>
                          )}
                          {(order.status === "pending" || order.status === "processing") && (
                            <button
                              onClick={() => handleStatusChange(order.id, "cancelled")}
                              disabled={actionLoading === order.id}
                              className="flex items-center gap-1 rounded-lg border border-red-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-red-600 transition hover:bg-red-50 disabled:opacity-50"
                            >
                              <X size={11} />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="flex items-center justify-between border-t border-slate-100 px-5 py-3.5">
                <p className="text-sm text-slate-500">
                  Trang {page + 1} / {totalPages} — {totalElements} đơn hàng
                </p>
                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => handlePageChange(Math.max(0, page - 1))}
                    disabled={page === 0}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-sm transition hover:bg-slate-50 disabled:opacity-40"
                  >
                    <ChevronLeft size={14} /> Trước
                  </button>
                  {Array.from({ length: Math.min(totalPages, 5) }, (_, i) => (
                    <button
                      key={i}
                      onClick={() => handlePageChange(i)}
                      className={`h-8 w-8 rounded-lg text-sm font-medium transition ${
                        page === i ? "bg-slate-900 text-white" : "border border-slate-200 hover:bg-slate-50"
                      }`}
                    >
                      {i + 1}
                    </button>
                  ))}
                  <button
                    onClick={() => handlePageChange(Math.min(totalPages - 1, page + 1))}
                    disabled={page >= totalPages - 1}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-sm transition hover:bg-slate-50 disabled:opacity-40"
                  >
                    Sau <ChevronRight size={14} />
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </div>

      {/* ── Order detail modal ─────────────────────────────── */}
      <OrderDetailModal
        order={selectedOrder}
        onClose={() => setSelectedOrder(null)}
        onStatusChange={handleStatusChange}
        onApproveReturn={handleApproveReturn}
        onRejectReturn={handleRejectReturn}
        actionLoading={actionLoading}
      />
    </div>
  );
}
