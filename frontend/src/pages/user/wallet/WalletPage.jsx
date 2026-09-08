import { useEffect, useState } from "react";
import { Wallet, ArrowDownRight, RefreshCw, Clock, Tag } from "lucide-react";
import { getMyWallet, getMyWalletTransactions } from "../../../features/wallet/api/walletApi";
import { useApp } from "../../../app/providers/useApp";
import { Navigate } from "react-router-dom";

export default function WalletPage() {
  const { isLoggedIn } = useApp();
  const [wallet, setWallet] = useState(null);
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);

  const loadWalletData = async () => {
    setLoading(true);
    try {
      const [wRes, txRes] = await Promise.all([
        getMyWallet().catch(() => null),
        getMyWalletTransactions(page, 15).catch(() => null),
      ]);
      setWallet(wRes);
      if (txRes) {
        setTransactions(txRes.content || []);
        setTotalPages(txRes.totalPages || 0);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isLoggedIn) {
      loadWalletData();
    }
  }, [isLoggedIn, page]); // eslint-disable-line

  if (!isLoggedIn) {
    return <Navigate to="/login" replace />;
  }

  const getTxTypeBadge = (type) => {
    switch (type) {
      case "REFUND_ORDER":
        return { label: "Hoàn tiền hủy đơn", bg: "bg-emerald-100 text-emerald-700" };
      case "REFUND_RETURN":
        return { label: "Hoàn tiền trả hàng", bg: "bg-blue-100 text-blue-700" };
      case "TOPUP":
        return { label: "Nạp tiền", bg: "bg-purple-100 text-purple-700" };
      default:
        return { label: type || "Giao dịch", bg: "bg-gray-100 text-gray-700" };
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 space-y-6">
      {/* Title & Refresh */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-extrabold text-gray-900 flex items-center gap-2">
            <Wallet className="text-rose-500" size={28} />
            Ví ToyToiShop của tôi
          </h1>
          <p className="text-sm text-gray-500 mt-1">
            Số dư dùng để hoàn tiền khi hủy đơn hoặc trả hàng thành công
          </p>
        </div>
        <button
          onClick={loadWalletData}
          disabled={loading}
          className="flex items-center gap-1.5 px-4 py-2 rounded-xl border border-gray-200 bg-white text-sm font-medium text-gray-700 hover:bg-gray-50 transition shadow-sm"
        >
          <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
          Cập nhật
        </button>
      </div>

      {/* Wallet Balance Card */}
      <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-rose-950 text-white rounded-2xl p-6 shadow-xl relative overflow-hidden">
        <div className="absolute right-0 top-0 translate-x-4 -translate-y-4 opacity-10 pointer-events-none">
          <Wallet size={200} />
        </div>
        <div className="relative z-10 space-y-4">
          <span className="inline-block px-3 py-1 bg-white/10 backdrop-blur-md rounded-full text-xs font-semibold tracking-wide text-rose-300">
            Số dư khả dụng
          </span>
          <div className="flex items-baseline gap-2">
            <span className="text-4xl sm:text-5xl font-black tracking-tight">
              {wallet?.balanceFormatted || "0 ₫"}
            </span>
          </div>
          {wallet?.frozenBalance > 0 && (
            <p className="text-xs text-gray-400">
              Số dư đóng băng: {wallet.frozenBalance.toLocaleString("vi-VN")} ₫
            </p>
          )}
        </div>
      </div>

      {/* Transaction History */}
      <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm space-y-4">
        <h2 className="text-lg font-bold text-gray-800 flex items-center gap-2">
          <Clock size={20} className="text-gray-500" />
          Lịch sử giao dịch ví
        </h2>

        {loading ? (
          <div className="space-y-3 py-4">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="animate-pulse h-16 bg-gray-100 rounded-xl" />
            ))}
          </div>
        ) : transactions.length > 0 ? (
          <div className="divide-y divide-gray-100">
            {transactions.map((tx) => {
              const badge = getTxTypeBadge(tx.type);
              return (
                <div key={tx.id} className="py-4 flex items-center justify-between gap-4">
                  <div className="flex items-start gap-3">
                    <div className="p-2.5 rounded-xl bg-emerald-50 text-emerald-600 mt-0.5">
                      <ArrowDownRight size={20} />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className={`text-xs font-bold px-2.5 py-0.5 rounded-full ${badge.bg}`}>
                          {badge.label}
                        </span>
                        {tx.referenceId && (
                          <span className="text-xs text-gray-400 flex items-center gap-1">
                            <Tag size={10} /> #{tx.referenceId.toString().substring(0, 8)}
                          </span>
                        )}
                      </div>
                      <p className="text-sm font-semibold text-gray-800 mt-1">
                        {tx.description || "Giao dịch hoàn tiền"}
                      </p>
                      <p className="text-xs text-gray-400 mt-0.5">
                        {tx.createdAt ? new Date(tx.createdAt).toLocaleString("vi-VN") : ""}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <span className="text-base font-extrabold text-emerald-600">
                      +{tx.amountFormatted || "+0 ₫"}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="text-center py-12 text-gray-400 space-y-2">
            <Wallet size={40} className="mx-auto opacity-30" />
            <p className="text-sm font-medium">Chưa có giao dịch ví nào</p>
            <p className="text-xs text-gray-400">
              Các khoản hoàn tiền khi hủy hoặc trả hàng sẽ xuất hiện ở đây
            </p>
          </div>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-center gap-2 pt-4 border-t border-gray-100">
            <button
              disabled={page === 0}
              onClick={() => setPage((p) => Math.max(0, p - 1))}
              className="px-3 py-1.5 rounded-lg border text-sm font-medium disabled:opacity-40"
            >
              Trang trước
            </button>
            <span className="text-xs text-gray-500">
              Trang {page + 1} / {totalPages}
            </span>
            <button
              disabled={page >= totalPages - 1}
              onClick={() => setPage((p) => p + 1)}
              className="px-3 py-1.5 rounded-lg border text-sm font-medium disabled:opacity-40"
            >
              Trang sau
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
