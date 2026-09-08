import React from "react";
import { Tag, X, Loader2, Lock } from "lucide-react";
import { formatCurrency } from "../../../../shared/utils/formatters";
import Button from "../../../../shared/components/UI/Button";

export default function CheckoutOrderSummary({
  cart,
  subtotal,
  freeShipping,
  shipping,
  discount,
  total,
  voucherInput,
  onVoucherInputChange,
  appliedVoucher,
  voucherLoading,
  voucherError,
  onApplyVoucher,
  onRemoveVoucher,
  agreeTerm,
  onAgreeTermChange,
  loading,
  errors,
}) {
  return (
    <div className="lg:sticky lg:top-24 h-fit">
      <div className="rounded-2xl border border-border bg-white p-6 shadow-card">
        <h2 className="mb-5 text-lg font-semibold text-content-primary">
          Tóm tắt đơn hàng
        </h2>

        {/* Cart Items */}
        <div className="mb-4 max-h-64 space-y-3 overflow-y-auto">
          {cart.map((item) => (
            <div key={item.cartKey || item.variantId || item.id} className="flex gap-3">
              <div className="h-16 w-16 flex-shrink-0 overflow-hidden rounded-lg bg-surface-secondary">
                {item.imageUrl && (
                  <img src={item.imageUrl} alt={item.name} className="h-full w-full object-cover" />
                )}
              </div>
              <div className="flex-1 min-w-0">
                <p className="truncate text-sm font-medium text-content-primary">{item.name}</p>
                <p className="text-sm text-content-tertiary">SL: {item.quantity}</p>
              </div>
              <p className="text-sm font-semibold text-content-primary">
                {formatCurrency(item.price * item.quantity)}
              </p>
            </div>
          ))}
        </div>

        {/* Voucher Form */}
        <div className="mb-4 border-t border-border pt-4">
          <label className="mb-2 flex items-center gap-1.5 text-sm font-medium text-content-primary">
            <Tag size={15} className="text-primary" />
            Mã giảm giá
          </label>

          {appliedVoucher ? (
            <div className="flex items-center justify-between rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2.5">
              <div>
                <span className="font-mono text-sm font-bold text-emerald-800">
                  {appliedVoucher.code}
                </span>
                <p className="text-xs text-emerald-600">
                  {appliedVoucher.formattedDiscount || "Đã áp dụng mã"}
                </p>
              </div>
              <button
                type="button"
                onClick={onRemoveVoucher}
                className="rounded-lg p-1 text-slate-400 hover:text-slate-600 transition"
              >
                <X size={16} />
              </button>
            </div>
          ) : (
            <div className="space-y-2">
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="Nhập mã voucher..."
                  value={voucherInput}
                  onChange={(e) => onVoucherInputChange(e.target.value.toUpperCase())}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      onApplyVoucher();
                    }
                  }}
                  className="flex-1 rounded-xl border-2 border-border bg-white px-3 py-2 text-sm font-mono uppercase text-content-primary placeholder:font-sans placeholder:normal-case focus:border-primary focus:outline-none"
                />
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={onApplyVoucher}
                  disabled={voucherLoading || !voucherInput.trim()}
                  className="px-4"
                >
                  {voucherLoading ? <Loader2 size={16} className="animate-spin" /> : "Áp dụng"}
                </Button>
              </div>
              {voucherError && <p className="text-xs text-brand-error">{voucherError}</p>}
            </div>
          )}
        </div>

        {/* Totals Calculation */}
        <div className="space-y-3 border-t border-border pt-4">
          <div className="flex justify-between text-sm">
            <span className="text-content-secondary">Tạm tính:</span>
            <span className="font-medium text-content-primary">{formatCurrency(subtotal)}</span>
          </div>

          <div className="flex justify-between text-sm">
            <span className="text-content-secondary">Phí vận chuyển:</span>
            <span className={`font-medium ${freeShipping ? "text-emerald-600" : "text-content-primary"}`}>
              {freeShipping ? "Miễn phí" : formatCurrency(shipping)}
            </span>
          </div>

          {discount > 0 && (
            <div className="flex justify-between text-sm text-emerald-600">
              <span>Giảm giá voucher:</span>
              <span className="font-medium">-{formatCurrency(discount)}</span>
            </div>
          )}

          <div className="flex justify-between border-t border-border pt-3 text-base font-bold">
            <span className="text-content-primary">Tổng cộng:</span>
            <span className="text-xl text-primary">{formatCurrency(total)}</span>
          </div>
        </div>

        {/* Terms Agreement */}
        <div className="mt-4 pt-4 border-t border-border">
          <label className="flex cursor-pointer items-start gap-3">
            <input
              type="checkbox"
              checked={agreeTerm}
              onChange={(e) => onAgreeTermChange(e.target.checked)}
              className="mt-1 h-5 w-5 rounded text-primary"
            />
            <span className="text-xs text-content-secondary leading-relaxed">
              Tôi đồng ý với{" "}
              <a href="/terms" className="font-medium text-primary hover:underline">
                Điều khoản dịch vụ
              </a>{" "}
              và{" "}
              <a href="/privacy" className="font-medium text-primary hover:underline">
                Chính sách bảo mật
              </a>
            </span>
          </label>
          {errors.terms && <p className="mt-1 text-xs text-brand-error">{errors.terms}</p>}
          {errors.form && <p className="mt-2 text-xs text-brand-error">{errors.form}</p>}
        </div>

        {/* Submit Button */}
        <Button
          type="submit"
          className="mt-6 w-full"
          size="lg"
          disabled={loading || !agreeTerm}
        >
          {loading ? (
            <span className="flex items-center gap-2">
              <Loader2 className="animate-spin" size={18} /> Đang xử lý...
            </span>
          ) : (
            <span className="flex items-center gap-2">
              <Lock size={16} /> Đặt hàng ngay ({formatCurrency(total)})
            </span>
          )}
        </Button>
      </div>
    </div>
  );
}
