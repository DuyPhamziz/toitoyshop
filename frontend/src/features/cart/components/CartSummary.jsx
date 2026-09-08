import { ArrowRight, Tag, Loader2, AlertCircle, Percent, Zap, X } from "lucide-react";
import { formatCurrency } from "../../../shared/utils/formatters";

export default function CartSummary({
  subtotal,
  shippingCost,
  appliedVoucher,
  savingsAmount,
  total,
  promoCode,
  onPromoChange,
  onApplyPromo,
  promoLoading,
  promoError,
  onRemoveVoucher,
  onCheckout,
}) {
  // finalPrice from backend = subtotal after discount (shipping NOT included)
  // FREESHIP: finalPrice = subtotal; shipping is waived separately
  // PERCENT/FIXED: finalPrice = subtotal - discount; add shipping back in
  const finalTotal = appliedVoucher?.type === "FREESHIP"
    ? (appliedVoucher?.finalPrice ?? total)
    : (appliedVoucher?.finalPrice != null ? appliedVoucher.finalPrice + shippingCost : total);

  return (
    <aside className="h-fit rounded-2xl border border-gray-200 bg-white p-6 shadow-lg">
      <h2 className="mb-4 text-lg font-bold text-gray-900">Tóm tắt đơn hàng</h2>

      {/* Totals */}
      <div className="mb-4 space-y-3 text-sm">
        <div className="flex justify-between text-gray-600">
          <span>Tạm tính</span>
          <span className="font-semibold text-gray-900">{formatCurrency(subtotal)}</span>
        </div>

        {appliedVoucher ? (
          <div className="rounded-xl border border-emerald-200/60 bg-gradient-to-r from-emerald-50/80 to-teal-50/80 p-3">
            <div className="flex items-center justify-between mb-1.5">
              <div className="flex items-center gap-1.5">
                <Tag size={11} className="text-emerald-600" />
                <span className="text-xs font-bold uppercase tracking-widest text-emerald-700">
                  {appliedVoucher.code}
                </span>
                {appliedVoucher.discountPercent > 0 && (
                  <span className="inline-flex items-center gap-0.5 rounded-full bg-rose-100 px-1.5 py-0.5 text-[10px] font-bold text-rose-600">
                    <Percent size={8} /> {appliedVoucher.discountPercent}%
                  </span>
                )}
              </div>
              <button
                type="button"
                onClick={onRemoveVoucher}
                className="flex h-5 w-5 items-center justify-center rounded-full bg-emerald-100 text-emerald-600 hover:bg-red-50 hover:text-red-500 transition"
                aria-label="Gỡ voucher"
              >
                <X size={10} />
              </button>
            </div>
            <p className="text-[11px] text-emerald-600/80 leading-tight mb-1.5">
              {appliedVoucher.description}
            </p>
            {appliedVoucher.type === "FREESHIP" ? (
              <div className="flex items-center gap-1.5 text-sm text-teal-700">
                <Zap size={12} className="text-teal-500" />
                <span className="font-medium">Miễn phí vận chuyển</span>
              </div>
            ) : (
              <div className="flex justify-between text-sm text-emerald-700">
                <span>Tiết kiệm:</span>
                <span className="font-bold">−{formatCurrency(savingsAmount)}</span>
              </div>
            )}
          </div>
        ) : (
          <div>
            <div className="flex gap-2">
              <input
                type="text"
                value={promoCode}
                onChange={(e) => onPromoChange(e.target.value.toUpperCase())}
                onKeyDown={(e) => e.key === "Enter" && onApplyPromo()}
                placeholder="Nhập mã voucher"
                className="flex-1 rounded-xl border-2 border-gray-200 px-3 py-2 text-xs font-mono font-bold uppercase tracking-wider placeholder:font-normal placeholder:tracking-normal placeholder:text-gray-400 transition focus:border-primary focus:outline-none"
              />
              <button
                type="button"
                onClick={onApplyPromo}
                disabled={promoLoading || !promoCode.trim()}
                className="flex items-center gap-1 rounded-xl border-2 border-primary bg-primary px-3 py-2 text-xs font-semibold transition hover:bg-primary-dark hover:text-white disabled:opacity-50"
              >
                {promoLoading ? (
                  <Loader2 size={12} className="animate-spin" />
                ) : "Áp dụng"}
              </button>
            </div>
            {promoError && (
              <p className="mt-1.5 flex items-center gap-1.5 text-xs text-red-500 font-medium">
                <AlertCircle size={12} /> {promoError}
              </p>
            )}
          </div>
        )}

        <div className="flex justify-between text-gray-600">
          <span>Vận chuyển</span>
          <span className="font-semibold text-gray-900">
            {shippingCost === 0 ? "Miễn phí" : formatCurrency(shippingCost)}
          </span>
        </div>
      </div>

      <div className="mb-5 border-t border-gray-100 pt-4">
        <div className="flex justify-between text-lg font-bold">
          <span className="text-gray-900">Tổng cộng</span>
          <span className="text-blue-600">{formatCurrency(finalTotal)}</span>
        </div>
      </div>

      <button
        onClick={() => {
          window.dispatchEvent(new CustomEvent("toytoi-mascot-action", { detail: { type: "checkout" } }));
          onCheckout();
        }}
        className="btn-primary w-full flex items-center justify-center gap-2 py-3"
      >
        Thanh toán <ArrowRight size={18} />
      </button>
    </aside>
  );
}
