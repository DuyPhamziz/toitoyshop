import { useEffect, useState, useMemo } from "react";
import {
  getAnalyticsDaily,
  getAnalyticsProductSales,
  getAnalyticsRevenue,
  getAnalyticsTopProducts,
  getAnalyticsSummary,
  getAnalyticsTopReviews,
} from "../../../features/admin/api/adminApi";
import { Star, TrendingUp, TrendingDown, DollarSign, ShoppingCart, Users, Package, Clock, RefreshCw } from "lucide-react";

const PERIODS = [
  { label: "7 ngày", value: 7 },
  { label: "30 ngày", value: 30 },
  { label: "90 ngày", value: 90 },
];

// Date range mode: custom from/to vs preset periods
const MODE = {
  PRESET: "preset",
  CUSTOM: "custom",
};

const STATUS_LABELS = {
  PENDING: { label: "Chờ xác nhận", color: "bg-amber-100 text-amber-700" },
  PENDING_PAYMENT: { label: "Chờ thanh toán", color: "bg-orange-100 text-orange-700" },
  PAID: { label: "Đã thanh toán", color: "bg-blue-100 text-blue-700" },
  CONFIRMED: { label: "Đã xác nhận", color: "bg-indigo-100 text-indigo-700" },
  PROCESSING: { label: "Đang xử lý", color: "bg-purple-100 text-purple-700" },
  SHIPPED: { label: "Đã giao", color: "bg-cyan-100 text-cyan-700" },
  DELIVERED: { label: "Đã nhận hàng", color: "bg-emerald-100 text-emerald-700" },
  COMPLETED: { label: "Hoàn thành", color: "bg-green-100 text-green-700" },
  CANCELLED: { label: "Đã hủy", color: "bg-red-100 text-red-700" },
};

function formatVnd(val) {
  const num = Number(val || 0);
  if (num >= 1_000_000) return (num / 1_000_000).toFixed(1) + "M";
  if (num >= 1_000) return (num / 1_000).toFixed(0) + "K";
  return num.toLocaleString("vi-VN");
}

function KpiCard({ icon: Icon, iconBg, label, value, sub, trend, trendUp }) {
  return (
    <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-sm hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between mb-3">
        <div className={`p-2.5 rounded-lg ${iconBg}`}>
          {Icon && <Icon className="text-white" size={20} />}
        </div>
        {trend != null && (
          <span className={`flex items-center gap-1 text-xs font-semibold px-2 py-1 rounded-full ${trendUp ? "bg-emerald-50 text-emerald-600" : "bg-red-50 text-red-500"}`}>
            {trendUp ? <TrendingUp size={12} /> : <TrendingDown size={12} />}
            {Math.abs(trend).toFixed(1)}%
          </span>
        )}
      </div>
      <p className="text-gray-500 text-sm mb-1">{label}</p>
      <p className="text-2xl font-extrabold text-gray-900">{value}</p>
      {sub && <p className="text-xs text-gray-400 mt-0.5">{sub}</p>}
    </div>
  );
}

function RevenueChart({ data }) {
  if (!data || data.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-48 text-gray-400">
        <DollarSign size={40} className="mb-2 opacity-30" />
        <p className="text-sm">Chưa có dữ liệu doanh thu</p>
      </div>
    );
  }
  const max = Math.max(1, ...data.map((d) => Number(d.revenue || 0)));
  const maxVal = Number(max);
  return (
    <div className="space-y-3">
      {data.map((item, i) => {
        const val = Number(item.revenue || 0);
        const pct = maxVal > 0 ? (val / maxVal) * 100 : 0;
        return (
          <div key={i}>
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-xs font-medium text-gray-600 min-w-[80px]">{item.period}</span>
              <span className="text-sm font-bold text-gray-800">
                {val >= 1_000_000
                  ? (val / 1_000_000).toFixed(1) + "M"
                  : val >= 1_000
                  ? (val / 1_000).toFixed(0) + "K"
                  : val.toLocaleString("vi-VN")}{" "}
                đ
              </span>
            </div>
            <div className="w-full bg-gray-100 rounded-full h-2.5 overflow-hidden">
              <div
                className="h-2.5 rounded-full bg-gradient-to-r from-blue-500 to-indigo-600 transition-all duration-500"
                style={{ width: `${Math.max(2, pct)}%` }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}

export default function Analytics() {
  const [period, setPeriod] = useState(30);
  const [mode, setMode] = useState(MODE.PRESET);
  const [customFrom, setCustomFrom] = useState("");
  const [customTo, setCustomTo] = useState("");
  const [groupBy, setGroupBy] = useState("day");
  const [summary, setSummary] = useState(null);
  const [revenueData, setRevenueData] = useState([]);
  const [topProducts, setTopProducts] = useState([]);
  const [productSales, setProductSales] = useState([]);
  const [topReviews, setTopReviews] = useState([]);
  const [daily, setDaily] = useState(null);
  const [loading, setLoading] = useState(true);

  // Compute date params for API
  const dateParams = useMemo(() => {
    if (mode === MODE.CUSTOM && customFrom && customTo) {
      return { start_date: customFrom, end_date: customTo };
    }
    // Default: last `period` days
    const from = new Date();
    from.setDate(from.getDate() - period);
    return {
      start_date: from.toISOString().split("T")[0],
      end_date: new Date().toISOString().split("T")[0],
    };
  }, [period, mode, customFrom, customTo]);

  // Auto-switch groupBy to month if date range is > 90 days
  useEffect(() => {
    if (mode === MODE.CUSTOM && customFrom && customTo) {
      const diffTime = Math.abs(new Date(customTo) - new Date(customFrom));
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      if (diffDays > 90 && groupBy === "day") {
        setGroupBy("month");
      }
    }
  }, [mode, customFrom, customTo, groupBy]);

  const loadData = async () => {
    setLoading(true);
    try {
      const summaryParams = mode === MODE.CUSTOM && customFrom && customTo ? dateParams : period;
      const [summaryData, revenue, top, sales, reviews, dailyData] = await Promise.all([
        getAnalyticsSummary(summaryParams).catch(() => null),
        getAnalyticsRevenue({ ...dateParams, group_by: groupBy }).catch(() => []),
        getAnalyticsTopProducts().catch(() => []),
        getAnalyticsProductSales().catch(() => []),
        getAnalyticsTopReviews(10).catch(() => []),
        getAnalyticsDaily().catch(() => ({})),
      ]);
      setSummary(summaryData);
      setRevenueData(Array.isArray(revenue) ? revenue : []);
      setTopProducts(Array.isArray(top) ? top : []);
      setProductSales(Array.isArray(sales) ? sales : []);
      setTopReviews(Array.isArray(reviews) ? reviews : []);
      setDaily(dailyData || {});
    } catch {
      setSummary(null);
      setRevenueData([]);
      setTopProducts([]);
      setTopReviews([]);
      setDaily({});
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [period, groupBy, mode, customFrom, customTo]);

  const revenueGrowth = summary?.revenue_growth_percent ?? 0;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Thống kê & Phân tích</h1>
          <p className="text-gray-500 mt-1 text-sm">
            Dữ liệu{" "}
            {summary?.from_date
              ? `từ ${new Date(summary.from_date).toLocaleDateString("vi-VN")} đến ${new Date(summary.to_date).toLocaleDateString("vi-VN")}`
              : "30 ngày gần nhất"}
          </p>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <select
            value={groupBy}
            onChange={(e) => setGroupBy(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-lg text-sm bg-white"
          >
            <option value="day">Theo ngày</option>
            <option value="month">Theo tháng</option>
          </select>

          {/* Preset period buttons */}
          <div className="flex rounded-lg border border-gray-300 overflow-hidden">
            {PERIODS.map((p) => (
              <button
                key={p.value}
                onClick={() => { setPeriod(p.value); setMode(MODE.PRESET); }}
                className={`px-3 py-2 text-sm font-medium transition-colors ${
                  period === p.value && mode === MODE.PRESET
                    ? "bg-primary text-white"
                    : "bg-white text-gray-600 hover:bg-gray-50"
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>

          {/* Custom date range toggle */}
          <button
            onClick={() => {
              if (mode === MODE.CUSTOM) {
                setMode(MODE.PRESET);
              } else {
                // Initialize custom dates to last 30 days
                const to = new Date();
                const from = new Date();
                from.setDate(from.getDate() - 30);
                setCustomFrom(from.toISOString().split("T")[0]);
                setCustomTo(to.toISOString().split("T")[0]);
                setMode(MODE.CUSTOM);
              }
            }}
            className={`px-3 py-2 text-sm font-medium rounded-lg border transition-colors ${
              mode === MODE.CUSTOM
                ? "bg-primary text-white border-primary"
                : "bg-white text-gray-600 border-gray-300 hover:bg-gray-50"
            }`}
          >
            Tùy chỉnh
          </button>

          {/* Custom date inputs */}
          {mode === MODE.CUSTOM && (
            <>
              <input
                type="date"
                value={customFrom}
                onChange={(e) => setCustomFrom(e.target.value)}
                className="px-3 py-2 border border-gray-300 rounded-lg text-sm bg-white"
                max={customTo || undefined}
              />
              <span className="text-gray-400 text-sm">→</span>
              <input
                type="date"
                value={customTo}
                onChange={(e) => setCustomTo(e.target.value)}
                className="px-3 py-2 border border-gray-300 rounded-lg text-sm bg-white"
                min={customFrom || undefined}
              />
            </>
          )}

          <button
            onClick={loadData}
            className="flex items-center gap-1.5 px-3 py-2 rounded-lg border border-gray-300 bg-white text-sm text-gray-600 hover:bg-gray-50 transition"
          >
            <RefreshCw size={14} className={loading ? "animate-spin" : ""} />
            Làm mới
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard
          icon={DollarSign}
          iconBg="bg-gradient-to-br from-emerald-500 to-teal-600"
          label="Doanh thu kỳ này"
          value={`${formatVnd(summary?.total_revenue)} đ`}
          sub={summary?.total_revenue_formatted}
          trend={revenueGrowth}
          trendUp={revenueGrowth >= 0}
        />
        <KpiCard
          icon={ShoppingCart}
          iconBg="bg-gradient-to-br from-blue-500 to-indigo-600"
          label="Đơn hàng kỳ này"
          value={summary?.period_orders?.toLocaleString("vi-VN") ?? "—"}
          sub={`${summary?.completed_orders ?? 0} hoàn thành · ${summary?.cancelled_orders ?? 0} hủy`}
        />
        <KpiCard
          icon={Users}
          iconBg="bg-gradient-to-br from-purple-500 to-pink-600"
          label="Khách hàng mới hôm nay"
          value={Number(daily?.new_users || 0).toLocaleString("vi-VN")}
          sub={`Tổng: ${summary?.total_users?.toLocaleString("vi-VN") ?? 0} users`}
        />
        <KpiCard
          icon={Package}
          iconBg="bg-gradient-to-br from-amber-500 to-orange-600"
          label="Giá trị TB / đơn"
          value={`${formatVnd(summary?.avg_order_value)} đ`}
          sub={`Tổng sản phẩm: ${summary?.total_products?.toLocaleString("vi-VN") ?? 0}`}
        />
      </div>

      {/* Two-column top section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Revenue Chart */}
        <div className="lg:col-span-2 bg-white rounded-xl border border-gray-200 p-6 shadow-sm">
          <h2 className="text-base font-bold text-gray-800 mb-5">Doanh thu theo thời gian</h2>
          {loading ? (
            <div className="space-y-3">
              {[...Array(6)].map((_, i) => (
                <div key={i} className="animate-pulse flex items-center gap-4">
                  <div className="h-4 w-20 bg-gray-200 rounded" />
                  <div className="flex-1 bg-gray-100 rounded-full h-2.5" />
                </div>
              ))}
            </div>
          ) : (
            <RevenueChart data={revenueData} />
          )}
        </div>

        {/* Order Status Breakdown */}
        <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm">
          <h2 className="text-base font-bold text-gray-800 mb-5">Trạng thái đơn hàng</h2>
          {summary?.order_status_breakdown && Object.keys(summary.order_status_breakdown).length > 0 ? (
            <div className="space-y-3">
              {Object.entries(summary.order_status_breakdown)
                .sort(([, a], [, b]) => b - a)
                .map(([status, count]) => {
                  const info = STATUS_LABELS[status] || { label: status, color: "bg-gray-100 text-gray-700" };
                  const total = summary.period_orders || 1;
                  const pct = Math.round((count / total) * 100);
                  return (
                    <div key={status}>
                      <div className="flex items-center justify-between mb-1">
                        <div className="flex items-center gap-2">
                          <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${info.color}`}>
                            {info.label}
                          </span>
                        </div>
                        <span className="text-sm font-bold text-gray-700">{count}</span>
                      </div>
                      <div className="w-full bg-gray-100 rounded-full h-1.5">
                        <div
                          className={`h-1.5 rounded-full ${info.color.replace("100", "500").replace("text-", "bg-")}`}
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
            </div>
          ) : (
            <p className="text-sm text-gray-400 text-center py-6">Chưa có đơn hàng nào.</p>
          )}
        </div>
      </div>

      {/* Top Products */}
      <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm">
        <h2 className="text-base font-bold text-gray-800 mb-5">Top sản phẩm bán chạy</h2>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-200">
                <th className="text-left pb-3 pr-4 text-xs font-semibold text-gray-500 uppercase tracking-wide">#</th>
                <th className="text-left pb-3 pr-4 text-xs font-semibold text-gray-500 uppercase tracking-wide">Sản phẩm</th>
                <th className="text-right pb-3 pr-4 text-xs font-semibold text-gray-500 uppercase tracking-wide">Đã bán</th>
                <th className="text-right pb-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">SL</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {topProducts.slice(0, 10).map((product, index) => (
                <tr key={product.product_id || index} className="hover:bg-gray-50 transition">
                  <td className="py-3 pr-4">
                    {index < 3 ? (
                      <span className={`inline-flex items-center justify-center w-7 h-7 rounded-full text-xs font-bold ${
                        index === 0 ? "bg-amber-100 text-amber-700" :
                        index === 1 ? "bg-slate-200 text-slate-600" :
                        index === 2 ? "bg-orange-100 text-orange-700" :
                        "bg-gray-100 text-gray-500"
                      }`}>
                        {index + 1}
                      </span>
                    ) : (
                      <span className="text-sm text-gray-400 pl-1">{index + 1}</span>
                    )}
                  </td>
                  <td className="py-3 pr-4">
                    <p className="font-semibold text-gray-800 text-sm">{product.product_name}</p>
                  </td>
                  <td className="py-3 pr-4 text-right">
                    <span className="text-sm font-bold text-gray-700">{product.total_sold}</span>
                  </td>
                  <td className="py-3 text-right">
                    <span className="text-sm font-semibold text-blue-600">{product.total_sold} sp</span>
                  </td>
                </tr>
              ))}
              {topProducts.length === 0 && (
                <tr>
                  <td colSpan={4} className="py-8 text-center text-gray-400 text-sm">
                    Chưa có dữ liệu sản phẩm bán chạy.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Top Reviews */}
      <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm">
        <div className="flex items-center gap-2 mb-5">
          <div className="p-2 rounded-lg bg-amber-50">
            <Star className="text-amber-500 fill-amber-500" size={18} />
          </div>
          <h2 className="text-base font-bold text-gray-800">Đánh giá nổi bật</h2>
        </div>
        {topReviews.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {topReviews.map((review) => (
              <div
                key={review.id}
                className="rounded-xl border border-gray-100 bg-gray-50/50 p-4 hover:bg-gray-50 transition"
              >
                <div className="flex items-start justify-between gap-2 mb-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <div className="h-8 w-8 rounded-full bg-indigo-100 text-indigo-600 flex items-center justify-center text-sm font-bold flex-shrink-0">
                      {(review.user_name || "U")[0]?.toUpperCase()}
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-gray-800 truncate">{review.user_name || "Khách hàng"}</p>
                      <p className="text-xs text-gray-400 truncate">{review.product_name || "Sản phẩm"}</p>
                    </div>
                  </div>
                  <div className="flex gap-0.5 flex-shrink-0">
                    {[1, 2, 3, 4, 5].map((s) => (
                      <Star
                        key={s}
                        size={11}
                        className={s <= Number(review.rating || 0) ? "fill-amber-400 text-amber-400" : "text-gray-300"}
                      />
                    ))}
                  </div>
                </div>
                {review.content && (
                  <p className="text-sm text-gray-600 line-clamp-2 mb-2">{review.content}</p>
                )}
                <div className="flex items-center gap-2 text-xs text-gray-400">
                  {review.created_at && (
                    <span className="flex items-center gap-1">
                      <Clock size={10} />
                      {new Date(review.created_at).toLocaleDateString("vi-VN")}
                    </span>
                  )}
                  {review.staff_reply && (
                    <span className="text-blue-500 font-medium">✓ Đã phản hồi</span>
                  )}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-sm text-gray-400 text-center py-8">Chưa có đánh giá nào.</p>
        )}
      </div>

      {/* Product Sales Quick View */}
      {productSales.length > 0 && (
        <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm">
          <h2 className="text-base font-bold text-gray-800 mb-4">Tổng quan sản phẩm đã bán</h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
            {productSales.slice(0, 12).map((item) => (
              <div key={item.product_id} className="rounded-lg border border-gray-100 bg-gray-50 p-3 text-center">
                <p className="text-xs font-semibold text-gray-800 line-clamp-1 mb-1">{item.product_name}</p>
                <p className="text-lg font-extrabold text-blue-600">{item.total_quantity_sold ?? 0}</p>
                <p className="text-[10px] text-gray-400">đã bán</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
