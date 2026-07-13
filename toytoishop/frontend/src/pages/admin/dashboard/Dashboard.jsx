import { useEffect, useMemo, useState } from "react";
import {
  Package, ShoppingCart, Users, TrendingUp, DollarSign, Brain,
  RefreshCw, Trash2, Loader2, AlertCircle, CheckCircle2,
  BarChart3, PieChart as PieIcon, Activity
} from "lucide-react";
import {
  LineChart, Line, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend
} from "recharts";
import {
  getAnalyticsDaily,
  getAnalyticsTopProducts,
  getSystemOverview,
  getAnalyticsRevenue,
} from "../../../features/admin/api/adminApi";
import {
  getRecommendationStats,
  runRecommendationMining,
  clearRecommendationRules,
} from "../../../api/recommendationApi";
import { formatCurrency } from "../../../shared/utils/formatters";

const CHART_COLORS = {
  revenue: ["#10b981", "#06b6d4", "#8b5cf6", "#f59e0b", "#ef4444", "#ec4899"],
  orders:  ["#3b82f6", "#10b981", "#f59e0b", "#ef4444", "#8b5cf6", "#06b6d4"],
  status:  ["#10b981", "#3b82f6", "#f59e0b", "#ef4444", "#8b5cf6", "#6b7280"],
};

const STATUS_LABELS = {
  PENDING:      "Chờ xác nhận",
  CONFIRMED:    "Đã xác nhận",
  DELIVERING:   "Đang giao",
  DELIVERED:    "Đã giao",
  CANCELLED:    "Đã hủy",
  COMPLETED:    "Hoàn thành",
  REFUNDED:     "Hoàn tiền",
};

const CustomTooltip = ({ active, payload, label, formatter }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-white border border-gray-200 rounded-xl shadow-lg px-3 py-2 text-sm">
      <p className="font-semibold text-gray-700 mb-1">{label}</p>
      {payload.map((entry, i) => (
        <p key={i} className="text-gray-600">
          <span className="inline-block w-2 h-2 rounded-full mr-1.5" style={{ background: entry.color }} />
          {entry.name}: {formatter ? formatter(entry.value) : entry.value.toLocaleString("vi-VN")}
        </p>
      ))}
    </div>
  );
};

const chartFetcher = (apiCall) => {
  return apiCall().catch(() => null);
};

export default function Dashboard() {
  const [overview, setOverview] = useState(null);
  const [daily, setDaily] = useState(null);
  const [topProducts, setTopProducts] = useState([]);
  const [revenueData, setRevenueData] = useState([]);
  const [recStats, setRecStats] = useState(null);
  const [mining, setMining] = useState(false);
  const [miningResult, setMiningResult] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const [overviewData, dailyData, topData, revenueRes, statsData] = await Promise.all([
          chartFetcher(getSystemOverview),
          chartFetcher(getAnalyticsDaily),
          chartFetcher(getAnalyticsTopProducts),
          chartFetcher(() => {
            const end = new Date();
            const start = new Date();
            start.setDate(start.getDate() - 29);
            return getAnalyticsRevenue({
              start_date: start.toISOString().split("T")[0],
              end_date: end.toISOString().split("T")[0],
            });
          }),
          chartFetcher(getRecommendationStats),
        ]);
        setOverview(overviewData?.data || overviewData || {});
        setDaily(dailyData?.data || dailyData || {});
        setTopProducts(Array.isArray(topData) ? topData.slice(0, 8)
          : Array.isArray(topData?.data) ? topData.data.slice(0, 8) : []);

        // Revenue: build 30-day timeline from revenue API
        const revArray = Array.isArray(revenueRes) ? revenueRes
          : Array.isArray(revenueRes?.data) ? revenueRes.data : [];
        if (revArray.length > 0) {
          setRevenueData(revArray);
        } else {
          // Fallback: generate last-30-days empty skeleton
          const skeleton = [];
          for (let i = 29; i >= 0; i--) {
            const d = new Date();
            d.setDate(d.getDate() - i);
            skeleton.push({
              period: d.toLocaleDateString("vi-VN", { day: "2-digit", month: "2-digit" }),
              revenue: 0,
              orders: 0,
            });
          }
          setRevenueData(skeleton);
        }

        setRecStats(statsData?.data || statsData || null);
      } catch {
        // keep empty state
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const handleRunMining = async () => {
    if (!window.confirm("Chạy FP-Growth sẽ xoá các luật cũ và tạo mới. Tiếp tục?")) return;
    try {
      setMining(true);
      setMiningResult(null);
      const res = await runRecommendationMining();
      const data = res?.data;
      setMiningResult({ ok: true, count: data?.generatedRecommendations, ms: data?.elapsedMs });
      const stats = await getRecommendationStats();
      setRecStats(stats.data?.data || stats.data || null);
    } catch (err) {
      setMiningResult({ ok: false, msg: err?.response?.data?.message || "Lỗi khi chạy mining." });
    } finally {
      setMining(false);
    }
  };

  const handleClearRules = async () => {
    if (!window.confirm("Xoá TẤT CẢ các luật gợi ý? Hành động này không thể hoàn tác.")) return;
    try {
      await clearRecommendationRules();
      setRecStats(null);
      setMiningResult({ ok: true, count: 0, msg: "Đã xoá tất cả luật." });
    } catch (err) {
      alert("Lỗi: " + (err?.response?.data?.message || err.message));
    }
  };

  const totalRevenue = useMemo(
    () => revenueData.reduce((sum, item) => sum + Number(item.revenue || 0), 0),
    [revenueData]
  );

  const topProductBars = useMemo(() =>
    topProducts.slice(0, 8).map((p) => ({
      name: (p.product_name || "Sản phẩm").length > 18
        ? (p.product_name || "").slice(0, 18) + "…"
        : (p.product_name || "Sản phẩm"),
      sold: Number(p.total_sold || 0),
    })),
    [topProducts]
  );

  // Order status donut — derive from daily endpoint
  const orderStatusData = useMemo(() => {
    const statusMap = daily?.order_status;
    if (!statusMap || Object.keys(statusMap).length === 0) return [];
    const STATUS_LABELS = {
      PENDING: "Chờ xác nhận",
      CONFIRMED: "Đã xác nhận",
      PROCESSING: "Đang xử lý",
      SHIPPED: "Đang giao",
      DELIVERED: "Hoàn thành",
      CANCELLED: "Đã hủy",
      RETURNED: "Trả hàng",
    };
    return Object.entries(statusMap)
      .filter(([, v]) => v > 0)
      .map(([key, value]) => ({
        name: STATUS_LABELS[key] || key,
        value: Number(value),
      }));
  }, [daily]);

  const statCards = [
    {
      title: "Tổng doanh thu (30 ngày)",
      value: totalRevenue > 0
        ? totalRevenue >= 1_000_000
          ? (totalRevenue / 1_000_000).toFixed(1) + "M đ"
          : totalRevenue.toLocaleString("vi-VN") + " đ"
        : "—",
      icon: <DollarSign size={22} />,
      bg: "from-green-500 to-emerald-600",
      sub: Number(daily?.total_revenue || 0) > 0
        ? `Hôm nay: ${formatCurrency(Number(daily.total_revenue))}`
        : "Chưa có dữ liệu",
    },
    {
      title: "Tổng đơn hàng",
      value: Number(overview?.totalOrders || 0).toLocaleString("vi-VN") || "—",
      icon: <ShoppingCart size={22} />,
      bg: "from-blue-500 to-cyan-600",
      sub: `${Number(daily?.total_orders || 0).toLocaleString("vi-VN")} đơn hôm nay`,
    },
    {
      title: "Tổng sản phẩm",
      value: Number(overview?.totalProducts || 0).toLocaleString("vi-VN") || "—",
      icon: <Package size={22} />,
      bg: "from-purple-500 to-pink-600",
      sub: `${Number(overview?.totalCategories || 0)} danh mục`,
    },
    {
      title: "Tổng người dùng",
      value: Number(overview?.totalUsers || 0).toLocaleString("vi-VN") || "—",
      icon: <Users size={22} />,
      bg: "from-amber-500 to-orange-600",
      sub: `${Number(daily?.new_users || 0)} người dùng mới hôm nay`,
    },
  ];

  if (loading) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center gap-4">
        <Loader2 size={36} className="animate-spin text-primary" />
        <p className="text-gray-500">Đang tải bảng điều khiển...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Bảng điều khiển</h1>
          <p className="text-gray-500 mt-0.5 text-sm">
            Cập nhật lúc {new Date().toLocaleString("vi-VN")}
          </p>
        </div>
        <Activity size={20} className="text-green-500" />
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map((card, i) => (
          <div key={i} className="bg-white rounded-xl border border-gray-200 p-5 shadow-sm">
            <div className="flex items-center justify-between mb-3">
              <div className={`p-2.5 rounded-lg bg-gradient-to-r ${card.bg} text-white`}>
                {card.icon}
              </div>
              <BarChart3 size={16} className="text-gray-300" />
            </div>
            <p className="text-xs font-medium text-gray-500 mb-1">{card.title}</p>
            <p className="text-xl font-black text-gray-900">{card.value}</p>
            <p className="text-xs text-gray-400 mt-1">{card.sub}</p>
          </div>
        ))}
      </div>

      {/* Charts Row 1 */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Revenue Line Chart */}
        <div className="lg:col-span-2 bg-white rounded-xl border border-gray-200 p-5 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-base font-bold text-gray-800">Doanh thu 30 ngày</h2>
              <p className="text-xs text-gray-400 mt-0.5">
                {totalRevenue > 0
                  ? `Tổng: ${formatCurrency(totalRevenue)}`
                  : "Chưa có dữ liệu doanh thu"}
              </p>
            </div>
            <TrendingUp size={18} className="text-green-500" />
          </div>
          {revenueData.some((d) => d.revenue > 0) ? (
            <ResponsiveContainer width="100%" height={220}>
              <LineChart data={revenueData} margin={{ top: 5, right: 10, left: -20, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis
                  dataKey="period"
                  tick={{ fontSize: 11, fill: "#9ca3af" }}
                  tickLine={false}
                  interval={Math.floor(revenueData.length / 6)}
                />
                <YAxis
                  tick={{ fontSize: 11, fill: "#9ca3af" }}
                  tickLine={false}
                  tickFormatter={(v) => v >= 1_000_000 ? (v / 1_000_000).toFixed(0) + "M" : v >= 1000 ? (v / 1000).toFixed(0) + "K" : v}
                />
                <Tooltip content={<CustomTooltip formatter={(v) => formatCurrency(v)} />} />
                <Line
                  type="monotone"
                  dataKey="revenue"
                  name="Doanh thu"
                  stroke="#10b981"
                  strokeWidth={2.5}
                  dot={false}
                  activeDot={{ r: 5, fill: "#10b981" }}
                />
              </LineChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-[220px] flex flex-col items-center justify-center text-gray-400 gap-2">
              <TrendingUp size={36} className="opacity-20" />
              <p className="text-sm">Chưa có dữ liệu doanh thu</p>
              <p className="text-xs">Doanh thu sẽ hiển thị khi có đơn hàng</p>
            </div>
          )}
        </div>

        {/* Order Status Donut */}
        <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-base font-bold text-gray-800">Trạng thái đơn hàng</h2>
              <p className="text-xs text-gray-400 mt-0.5">
                {overview?.totalOrders
                  ? `${overview.totalOrders} đơn tổng cộng`
                  : "Chưa có đơn hàng"}
              </p>
            </div>
            <PieIcon size={18} className="text-blue-500" />
          </div>
          {orderStatusData.length > 0 ? (
            <ResponsiveContainer width="100%" height={180}>
              <PieChart>
                <Pie
                  data={orderStatusData}
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={75}
                  paddingAngle={3}
                  dataKey="value"
                >
                  {orderStatusData.map((_, i) => (
                    <Cell key={i} fill={CHART_COLORS.status[i % CHART_COLORS.status.length]} />
                  ))}
                </Pie>
                <Tooltip formatter={(v) => v.toLocaleString("vi-VN")} />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-[180px] flex flex-col items-center justify-center text-gray-400 gap-2">
              <PieIcon size={36} className="opacity-20" />
              <p className="text-sm">Chưa có đơn hàng</p>
            </div>
          )}
          {/* Legend */}
          <div className="mt-2 space-y-1">
            {orderStatusData.map((entry, i) => (
              <div key={i} className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-1.5">
                  <div className="w-2 h-2 rounded-full" style={{ background: CHART_COLORS.status[i] }} />
                  <span className="text-gray-500">{entry.name}</span>
                </div>
                <span className="font-semibold text-gray-700">{entry.value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Charts Row 2 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Top Products Bar Chart */}
        <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-base font-bold text-gray-800">Top sản phẩm bán chạy</h2>
              <p className="text-xs text-gray-400 mt-0.5">Theo số lượng đã bán</p>
            </div>
            <BarChart3 size={18} className="text-purple-500" />
          </div>
          {topProductBars.length > 0 && topProductBars.some((b) => b.sold > 0) ? (
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={topProductBars} layout="vertical" margin={{ top: 0, right: 20, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#f0f0f0" />
                <XAxis type="number" tick={{ fontSize: 11, fill: "#9ca3af" }} tickLine={false} />
                <YAxis
                  type="category"
                  dataKey="name"
                  width={100}
                  tick={{ fontSize: 11, fill: "#6b7280" }}
                  tickLine={false}
                />
                <Tooltip content={<CustomTooltip formatter={(v) => v + " sản phẩm"} />} />
                <Bar dataKey="sold" name="Đã bán" radius={[0, 4, 4, 0]}>
                  {topProductBars.map((_, i) => (
                    <Cell key={i} fill={CHART_COLORS.revenue[i % CHART_COLORS.revenue.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-[220px] flex flex-col items-center justify-center text-gray-400 gap-2">
              <BarChart3 size={36} className="opacity-20" />
              <p className="text-sm">Chưa có dữ liệu sản phẩm</p>
              <p className="text-xs">Sản phẩm bán chạy sẽ hiển thị khi có đơn hàng</p>
            </div>
          )}
        </div>

        {/* Recent top products list */}
        <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-base font-bold text-gray-800">Sản phẩm bán chạy</h2>
              <p className="text-xs text-gray-400 mt-0.5">Danh sách chi tiết</p>
            </div>
          </div>
          {topProducts.length > 0 ? (
            <div className="space-y-3">
              {topProducts.map((product, index) => (
                <div key={product.product_id || index} className="flex items-center gap-3">
                  <div className="flex-shrink-0 w-7 h-7 rounded-full bg-gradient-to-br from-green-400 to-emerald-500 flex items-center justify-center text-white text-xs font-black">
                    {index + 1}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-gray-800 truncate">
                      {product.product_name}
                    </p>
                    <div className="flex items-center gap-2 mt-0.5">
                      <div className="flex-1 bg-gray-100 rounded-full h-1.5 overflow-hidden">
                        <div
                          className="h-full rounded-full transition-all"
                          style={{
                            width: `${topProducts[0]?.total_sold > 0
                              ? (product.total_sold / topProducts[0].total_sold) * 100
                              : 0}%`,
                            background: CHART_COLORS.revenue[index % CHART_COLORS.revenue.length],
                          }}
                        />
                      </div>
                      <span className="text-xs font-bold text-gray-600 flex-shrink-0">
                        {Number(product.total_sold || 0).toLocaleString("vi-VN")}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center h-40 text-gray-400 gap-2">
              <Package size={32} className="opacity-20" />
              <p className="text-sm">Chưa có sản phẩm bán chạy</p>
            </div>
          )}
        </div>
      </div>

      {/* Recommendation System */}
      <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm">
        <div className="flex items-center justify-between mb-5">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-gradient-to-r from-purple-500 to-pink-600">
              <Brain size={20} className="text-white" />
            </div>
            <div>
              <h2 className="text-base font-bold text-gray-800">Hệ thống gợi ý — FP-Growth</h2>
              <p className="text-xs text-gray-400 mt-0.5">Quản lý luật kết hợp sản phẩm</p>
            </div>
          </div>
          <div className="flex gap-2">
            <button
              onClick={handleRunMining}
              disabled={mining}
              className="inline-flex items-center gap-2 px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 disabled:opacity-50 text-sm font-medium transition"
            >
              {mining ? <Loader2 size={15} className="animate-spin" /> : <RefreshCw size={15} />}
              Tạo lại gợi ý
            </button>
            <button
              onClick={handleClearRules}
              className="inline-flex items-center gap-2 px-4 py-2 bg-red-50 text-red-600 border border-red-200 rounded-lg hover:bg-red-100 text-sm font-medium transition"
            >
              <Trash2 size={15} />
              Xoá luật
            </button>
          </div>
        </div>

        {miningResult && (
          <div className={`mb-4 flex items-center gap-2 rounded-xl px-4 py-3 text-sm font-medium ${
            miningResult.ok
              ? "bg-green-50 text-green-700 border border-green-200"
              : "bg-red-50 text-red-700 border border-red-200"
          }`}>
            {miningResult.ok ? <CheckCircle2 size={15} /> : <AlertCircle size={15} />}
            {miningResult.ok
              ? `Mining hoàn tất — ${miningResult.count ?? 0} luật trong ${miningResult.ms ?? 0}ms`
              : miningResult.msg}
          </div>
        )}

        {recStats ? (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="rounded-xl border border-gray-100 bg-gray-50 p-4 text-center">
              <p className="text-2xl font-black text-purple-600">
                {(recStats.totalRules ?? 0).toLocaleString("vi-VN")}
              </p>
              <p className="text-xs text-gray-500 mt-1">Tổng luật</p>
            </div>
            <div className="rounded-xl border border-gray-100 bg-gray-50 p-4 text-center">
              <p className="text-2xl font-black text-blue-600">
                {recStats.bySource?.ORDER ?? 0}
              </p>
              <p className="text-xs text-gray-500 mt-1">Từ đơn hàng</p>
            </div>
            <div className="rounded-xl border border-gray-100 bg-gray-50 p-4 text-center">
              <p className="text-2xl font-black text-teal-600">
                {recStats.bySource?.BEHAVIOR ?? 0}
              </p>
              <p className="text-xs text-gray-500 mt-1">Từ hành vi</p>
            </div>
            <div className="rounded-xl border border-gray-100 bg-gray-50 p-4 text-center">
              <p className="text-sm font-semibold text-amber-600 leading-tight">
                {recStats.lastGeneratedAt
                  ? new Date(recStats.lastGeneratedAt).toLocaleString("vi-VN")
                  : "—"}
              </p>
              <p className="text-xs text-gray-500 mt-1">Cập nhật lần cuối</p>
            </div>
          </div>
        ) : (
          <div className="flex items-center justify-center py-8">
            <Loader2 size={24} className="animate-spin text-purple-400" />
            <span className="ml-2 text-sm text-gray-400">Đang tải thống kê...</span>
          </div>
        )}

        {recStats?.confidenceDistribution && (
          <div className="mt-4 pt-4 border-t border-gray-100">
            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">
              Phân bổ độ tin cậy (Confidence)
            </p>
            <div className="grid grid-cols-3 gap-3">
              {[
                { label: "Cao (≥70%)", value: recStats.confidenceDistribution.high, color: "bg-green-500" },
                { label: "Trung bình (30–70%)", value: recStats.confidenceDistribution.medium, color: "bg-amber-500" },
                { label: "Thấp (10–30%)", value: recStats.confidenceDistribution.low, color: "bg-red-400" },
              ].map((item) => (
                <div key={item.label} className="flex items-center gap-2 bg-gray-50 rounded-lg px-3 py-2">
                  <div className={`w-2 h-2 rounded-full flex-shrink-0 ${item.color}`} />
                  <span className="text-xs text-gray-600 flex-1">{item.label}</span>
                  <span className="text-xs font-bold text-gray-800">
                    {(item.value ?? 0).toLocaleString("vi-VN")}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
