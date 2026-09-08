import { useEffect, useState } from "react";
import { Check, Clock, Copy, Gift, Tag, Loader2 } from "lucide-react";
import { getPublicPromotions } from "../../../features/admin/api/promotionApi";

const TYPE_COLORS = {
  PERCENT: "from-blue-500 to-indigo-600",
  FREESHIP: "from-teal-500 to-emerald-600",
  FIXED_AMOUNT: "from-purple-500 to-pink-600",
};

const TYPE_ACCENT = {
  PERCENT: "border-blue-300/25 bg-blue-50 text-blue-700",
  FREESHIP: "border-teal-300/25 bg-teal-50 text-teal-700",
  FIXED_AMOUNT: "border-purple-300/25 bg-purple-50 text-purple-700",
};

const TYPE_ACCENT_SELECTED = {
  PERCENT: "border-blue-400/60 bg-blue-100/50 text-blue-800",
  FREESHIP: "border-teal-400/60 bg-teal-100/50 text-teal-800",
  FIXED_AMOUNT: "border-purple-400/60 bg-purple-100/50 text-purple-800",
};

export default function Promotions() {
  const [promotions, setPromotions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [copiedCode, setCopiedCode] = useState(null);

  useEffect(() => {
    getPublicPromotions()
      .then((res) => {
        // Interceptor unwraps axios → res = ApiResponse → res.data = promotions list
        const items = res?.data || res || [];
        setPromotions(Array.isArray(items) ? items : []);
      })
      .catch(() => setPromotions([]))
      .finally(() => setLoading(false));
  }, []);

  const copyToClipboard = (code) => {
    navigator.clipboard.writeText(code || "").catch(() => {});
    setCopiedCode(code);
    setTimeout(() => setCopiedCode(null), 2500);
  };

  const formatDate = (dateString) => {
    if (!dateString) return "Không giới hạn";
    const options = { day: "2-digit", month: "2-digit", year: "numeric" };
    return new Date(dateString).toLocaleDateString("vi-VN", options);
  };

  const formatDiscount = (promo) => {
    if (promo.type === "FREESHIP") return "Miễn phí ship";
    if (promo.type === "FIXED_AMOUNT") {
      return `${Number(promo.percent || 0).toLocaleString("vi-VN")} đ`;
    }
    return `${promo.percent}%`;
  };

  if (loading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="animate-spin text-primary" size={36} />
          <span className="text-content-tertiary">Đang tải khuyến mãi...</span>
        </div>
      </div>
    );
  }

  if (promotions.length === 0) {
    return (
      <div className="min-h-[50vh] flex flex-col items-center justify-center py-20">
        <Gift size={56} className="text-gray-200 mb-4" />
        <h2 className="text-xl font-bold text-gray-700">Chưa có khuyến mãi nào</h2>
        <p className="mt-2 text-content-tertiary">Hãy quay lại sau để xem các ưu đãi hấp dẫn!</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen py-12">
      <div className="mx-auto max-w-6xl px-4">
        {/* Header */}
        <div className="mb-12 text-center">
          <div className="mx-auto mb-4 inline-flex rounded-full border border-primary/15 bg-primary/10 p-3">
            <Gift className="text-primary" size={30} />
          </div>
          <h1 className="text-3xl font-extrabold uppercase text-slate-900">Kho ma giam gia</h1>
          <p className="mt-2 text-slate-600">Sao chép mã và dán vào bước thanh toán để được giảm giá</p>
        </div>

        {/* Promotion cards */}
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {promotions.map((promo) => {
            const colorClass = TYPE_COLORS[promo.type] || TYPE_COLORS.PERCENT;
            const accentClass = copiedCode === promo.code
              ? TYPE_ACCENT_SELECTED[promo.type] || TYPE_ACCENT_SELECTED.PERCENT
              : TYPE_ACCENT[promo.type] || TYPE_ACCENT.PERCENT;
            const discountText = formatDiscount(promo);

            return (
              <div key={promo.id} className="neo-panel flex flex-col overflow-hidden rounded-2xl">
                {/* Gradient header */}
                <div className={`relative flex h-24 items-center justify-center bg-gradient-to-r ${colorClass}`}>
                  <div className="text-center text-white">
                    <div className="flex items-center justify-center gap-2 text-3xl font-black">
                      <Tag size={26} />
                      <span>{discountText}</span>
                    </div>
                    <span className="text-xs uppercase tracking-wider opacity-90">
                      {promo.type === "FREESHIP" ? "Miễn phí vận chuyển" : promo.type === "FIXED_AMOUNT" ? "Voucher" : "Giảm giá"}
                    </span>
                  </div>
                  {/* Decorative circles */}
                  <div className="absolute -bottom-3 -left-3 h-6 w-6 rounded-full bg-[#08142b]" />
                  <div className="absolute -bottom-3 -right-3 h-6 w-6 rounded-full bg-[#08142b]" />
                </div>

                {/* Card body */}
                <div className="flex flex-1 flex-col justify-between p-6">
                  <div>
                    <h3 className="mb-2 text-base font-bold text-slate-900">{promo.name}</h3>
                    {promo.description && (
                      <p className="mb-4 text-sm text-slate-600 line-clamp-2">{promo.description}</p>
                    )}
                    {promo.minOrderAmount && (
                      <p className="mb-3 text-xs text-slate-500">
                        Đơn tối thiểu: {Number(promo.minOrderAmount).toLocaleString("vi-VN")} đ
                      </p>
                    )}
                    <div className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 text-sm ${accentClass}`}>
                      <Clock size={13} />
                      <span>Hết hạn: {formatDate(promo.endTime)}</span>
                    </div>
                  </div>

                  {/* Copy button */}
                  {promo.code && (
                    <div className="relative mt-5">
                      <div className="mb-3 border-t border-dashed border-slate-200" />
                      <button
                        onClick={() => copyToClipboard(promo.code)}
                        className={`w-full rounded-xl border-2 py-3 px-4 font-bold text-base transition-all ${
                          copiedCode === promo.code
                            ? "border-emerald-400/60 bg-emerald-50 text-emerald-800 shadow-md"
                            : "border-slate-300 bg-white text-slate-800 hover:border-primary hover:bg-primary/5 hover:text-primary hover:shadow-md"
                        }`}
                      >
                        {copiedCode === promo.code ? (
                          <span className="inline-flex items-center gap-2">
                            <Check size={18} /> Đã sao chép!
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-2 uppercase tracking-widest font-black">
                            <Copy size={18} /> {promo.code}
                          </span>
                        )}
                      </button>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Empty state fallback for no promotions */}
        {promotions.length === 0 && (
          <div className="text-center py-20">
            <Gift size={56} className="mx-auto text-gray-200 mb-4" />
            <p className="text-lg font-semibold text-gray-500">Không có khuyến mãi nào đang hoạt động</p>
          </div>
        )}
      </div>
    </div>
  );
}
