import { useEffect, useState } from "react";
import {
  Brain,
  PlayCircle,
  Trash2,
  RefreshCcw,
  Search,
  ChevronLeft,
  ChevronRight,
  BarChart3,
  ShoppingCart,
  Eye,
  TrendingUp,
  Clock,
  Loader2,
  CheckCircle2,
  XCircle,
  Package,
  ArrowRight,
  Zap,
  AlertTriangle,
  Server,
  Flame,
} from "lucide-react";
import {
  getRecommendationRules,
  getRecommendationStats,
  runRecommendationMining,
  clearRecommendationRules,
} from "../../../api/recommendationApi";

// ─── Source config ──────────────────────────────────────────────────────────────

const SOURCE_CONFIG = {
  ORDER: {
    label: "Mua hàng",
    shortLabel: "Đơn hàng",
    icon: <ShoppingCart size={11} />,
    bg: "bg-blue-50 border-blue-200",
    text: "text-blue-600",
    dot: "bg-blue-500",
    ring: "ring-blue-100",
    gradient: "from-blue-50 to-indigo-50",
    rule: "Khách mua A thường mua B",
  },
  BEHAVIOR: {
    label: "Hành vi",
    shortLabel: "Hành vi",
    icon: <Eye size={11} />,
    bg: "bg-purple-50 border-purple-200",
    text: "text-purple-600",
    dot: "bg-purple-500",
    ring: "ring-purple-100",
    gradient: "from-purple-50 to-pink-50",
    rule: "Khách xem A thường xem B",
  },
};

// ─── Sub-components ────────────────────────────────────────────────────────────

function SourceBadge({ source, size = "sm" }) {
  const cfg = SOURCE_CONFIG[source] || { label: source, bg: "bg-slate-100", text: "text-slate-600", dot: "bg-slate-400" };
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border font-medium ${cfg.bg} ${cfg.text} ${
        size === "sm" ? "px-2 py-0.5 text-xs" : "px-3 py-1 text-sm"
      }`}
    >
      {cfg.icon}
      {cfg.label}
    </span>
  );
}

function ConfidenceBar({ value, compact = false }) {
  const pct = Number(value) || 0;
  const color = pct >= 70 ? "bg-emerald-500" : pct >= 30 ? "bg-amber-400" : "bg-slate-300";
  const track = pct >= 70 ? "bg-emerald-50" : pct >= 30 ? "bg-amber-50" : "bg-slate-50";
  const labelColor = pct >= 70 ? "text-emerald-600" : pct >= 30 ? "text-amber-600" : "text-slate-400";

  return (
    <div className={compact ? "flex items-center gap-2" : "space-y-1"}>
      {!compact && (
        <div className="flex items-center justify-between text-xs">
          <span className="text-slate-500">Độ tin cậy</span>
          <span className={`font-bold ${labelColor}`}>{pct.toFixed(1)}%</span>
        </div>
      )}
      <div className={`h-2 w-full overflow-hidden rounded-full ${track}`}>
        <div
          className={`h-full rounded-full ${color} transition-all duration-700`}
          style={{ width: `${Math.min(pct, 100)}%` }}
        />
      </div>
      {compact && <span className={`text-xs font-semibold ${labelColor}`}>{pct.toFixed(0)}%</span>}
    </div>
  );
}

function StatCard({ icon, label, value, sub, accent, delay = 0 }) {
  return (
    <div
      className={`relative overflow-hidden rounded-2xl border border-slate-200 bg-gradient-to-br ${accent} p-5 shadow-sm transition-all hover:shadow-md hover:-translate-y-0.5`}
      style={{ animationDelay: `${delay}ms` }}
    >
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-semibold text-slate-500">{label}</p>
          <p className="mt-1 text-3xl font-black text-slate-900">{value}</p>
          {sub && <p className="mt-1 text-xs text-slate-400">{sub}</p>}
        </div>
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/60 shadow-sm">{icon}</div>
      </div>
    </div>
  );
}

function RuleFlowCard({ rule, index }) {
  const cfg = SOURCE_CONFIG[rule.source] || SOURCE_CONFIG.ORDER;
  const pct = Number(rule.confidence) || 0;
  const lift = Number(rule.lift) || 1;

  const confidenceLabel =
    pct >= 70 ? "Mua cùng" : pct >= 30 ? "Có thể mua" : "Ít liên quan";

  return (
    <div className="group relative overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition-all hover:border-indigo-200 hover:shadow-lg">
      {/* Top accent */}
      <div className={`h-1.5 w-full ${cfg.dot}`} />

      <div className="p-5">
        {/* Header: source badge + index */}
        <div className="mb-4 flex items-center justify-between">
          <SourceBadge source={rule.source} />
          <span className="text-xs font-mono text-slate-400">#{index + 1}</span>
        </div>

        {/* Flow: source → recommended */}
        <div className="mb-5">
          {/* Source product */}
          <div className="flex items-center gap-3">
            <div className="relative flex-shrink-0">
              {rule.productImage ? (
                <img
                  src={rule.productImage}
                  alt={rule.productName || ""}
                  className="h-20 w-20 rounded-xl border-2 border-slate-100 object-cover bg-slate-50 transition group-hover:border-indigo-200"
                />
              ) : (
                <div className="flex h-20 w-20 items-center justify-center rounded-xl border-2 border-slate-100 bg-slate-50">
                  <Package size={28} className="text-slate-300" />
                </div>
              )}
              <span className="absolute -bottom-1.5 -right-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-slate-800 text-[10px] font-bold text-white shadow">
                A
              </span>
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-bold text-slate-800">{rule.productName || "—"}</p>
              <p className="truncate text-xs text-slate-400">Sản phẩm gốc</p>
            </div>
          </div>

          {/* Arrow flow */}
          <div className="my-3 flex items-center gap-2 pl-2">
            <div className={`h-0.5 flex-1 rounded-full bg-gradient-to-r ${cfg.dot} to-transparent`} />
            <div className={`flex items-center gap-1 rounded-full border px-2.5 py-1 ${cfg.bg}`}>
              <ArrowRight size={12} className={cfg.text} />
              <span className={`text-xs font-bold ${cfg.text}`}>{confidenceLabel}</span>
            </div>
            <div className={`h-0.5 flex-1 rounded-full bg-gradient-to-l ${cfg.dot} to-transparent`} />
          </div>

          {/* Recommended product */}
          <div className="flex items-center gap-3">
            <div className="relative flex-shrink-0">
              {rule.recommendedProductImage ? (
                <img
                  src={rule.recommendedProductImage}
                  alt={rule.recommendedProductName || ""}
                  className="h-20 w-20 rounded-xl border-2 border-slate-100 object-cover bg-slate-50 transition group-hover:border-indigo-200"
                />
              ) : (
                <div className="flex h-20 w-20 items-center justify-center rounded-xl border-2 border-slate-100 bg-slate-50">
                  <Package size={28} className="text-slate-300" />
                </div>
              )}
              <span className="absolute -bottom-1.5 -right-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-indigo-600 text-[10px] font-bold text-white shadow">
                B
              </span>
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-bold text-slate-800">{rule.recommendedProductName || "—"}</p>
              <p className="truncate text-xs text-slate-400">Được gợi ý</p>
            </div>
          </div>
        </div>

        {/* Metrics row */}
        <div className="flex items-center gap-3 rounded-xl bg-slate-50 p-3">
          <div className="flex-1">
            <ConfidenceBar value={rule.confidence} compact />
          </div>
          <div className="h-8 w-px bg-slate-200" />
          <div className="text-center px-2">
            <p className="text-xs text-slate-400">Lift</p>
            <p className={`text-sm font-black ${lift >= 1 ? "text-emerald-600" : "text-slate-400"}`}>
              {lift.toFixed(2)}×
            </p>
          </div>
          <div className="h-8 w-px bg-slate-200" />
          <div className="text-center px-2">
            <p className="text-xs text-slate-400">Nguồn</p>
            <p className={`text-sm font-black ${cfg.text}`}>{cfg.shortLabel}</p>
          </div>
        </div>

        {/* Footer */}
        <div className="mt-3 flex items-center justify-between text-xs text-slate-400">
          <span>
            {rule.createdAt
              ? new Date(rule.createdAt).toLocaleDateString("vi-VN", {
                  day: "2-digit",
                  month: "2-digit",
                  year: "numeric",
                })
              : "—"}
          </span>
          <span className="italic">{cfg.rule}</span>
        </div>
      </div>
    </div>
  );
}

function EmptyState({ hasSearch, onRun, onClear }) {
  if (hasSearch) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center">
        <Search size={48} className="mb-4 text-slate-300" />
        <p className="text-lg font-bold text-slate-500">Không tìm thấy luật phù hợp</p>
        <p className="mt-1 text-sm text-slate-400">Thử từ khóa khác hoặc xóa bộ lọc</p>
      </div>
    );
  }
  return (
    <div className="flex flex-col items-center justify-center py-20 text-center">
      <div className="mb-5 flex h-20 w-20 items-center justify-center rounded-2xl bg-slate-100">
        <Brain size={40} className="text-slate-300" />
      </div>
      <p className="text-lg font-bold text-slate-500">Chưa có luật gợi ý nào</p>
      <p className="mt-2 max-w-sm text-sm text-slate-400">
        Hệ thống cần chạy thuật toán FP-Growth để phân tích đơn hàng và tạo luật kết hợp sản phẩm.
      </p>
      <div className="mt-7 flex gap-3">
        <button
          onClick={onRun}
          className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 px-6 py-3 text-sm font-bold text-white shadow-lg transition hover:shadow-xl hover:-translate-y-0.5"
        >
          <PlayCircle size={16} />
          Chạy FP-Growth
        </button>
        <button
          onClick={onClear}
          className="inline-flex items-center gap-2 rounded-xl border border-slate-300 px-6 py-3 text-sm font-semibold text-slate-600 transition hover:bg-slate-50"
        >
          <Trash2 size={14} />
          Xóa tất cả
        </button>
      </div>
    </div>
  );
}

function RunResultBanner({ result, onDismiss }) {
  if (!result) return null;
  return (
    <div
      className={`flex items-center gap-3 rounded-xl border px-5 py-4 ${
        result.success
          ? "border-emerald-200 bg-emerald-50"
          : "border-rose-200 bg-rose-50"
      }`}
    >
      {result.success ? (
        <CheckCircle2 size={20} className="flex-shrink-0 text-emerald-600" />
      ) : (
        <XCircle size={20} className="flex-shrink-0 text-rose-600" />
      )}
      <div className="flex-1">
        {result.success ? (
          <>
            <p className="font-bold text-emerald-800">
              <Zap size={12} className="mr-1 inline" />
              Đã tạo {result.generated} luật trong {result.elapsedMs}ms
            </p>
            <p className="text-xs text-emerald-600">
              {new Date(result.timestamp).toLocaleString("vi-VN")}
            </p>
          </>
        ) : (
          <p className="font-bold text-rose-800">{result.message}</p>
        )}
      </div>
      <button
        onClick={onDismiss}
        className="text-slate-400 hover:text-slate-600 transition"
      >
        ✕
      </button>
    </div>
  );
}

// ─── Main component ────────────────────────────────────────────────────────────

export default function RecommendationManager() {
  const [stats, setStats] = useState(null);
  const [statsLoading, setStatsLoading] = useState(true);

  const [rules, setRules] = useState([]);
  const [loading, setLoading] = useState(false);
  const [mining, setMining] = useState(false);
  const [clearing, setClearing] = useState(false);
  const [miningResult, setMiningResult] = useState(null);

  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [totalElements, setTotalElements] = useState(0);

  const [sourceFilter, setSourceFilter] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [runConfirmOpen, setRunConfirmOpen] = useState(false);

  const loadStats = async () => {
    try {
      setStatsLoading(true);
      const res = await getRecommendationStats();
      setStats(res?.data || null);
    } catch {
      setStats(null);
    } finally {
      setStatsLoading(false);
    }
  };

  const loadRules = async () => {
    try {
      setLoading(true);
      const res = await getRecommendationRules({ page, size: 18, source: sourceFilter || undefined });
      const payload = res?.data || {};
      setRules(payload.rules || []);
      setTotalPages(payload.totalPages || 0);
      setTotalElements(payload.totalElements || 0);
    } catch {
      setRules([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadStats(); }, []);
  useEffect(() => { loadRules(); }, [page, sourceFilter]);

  const handleRunMining = async () => {
    setRunConfirmOpen(false);
    try {
      setMining(true);
      setMiningResult(null);
      const res = await runRecommendationMining();
      const data = res?.data || {};
      setMiningResult({
        success: true,
        generated: data.generatedRecommendations ?? 0,
        elapsedMs: data.elapsedMs ?? 0,
        timestamp: data.timestamp ?? new Date().toISOString(),
      });
      await loadStats();
      await loadRules();
    } catch (e) {
      setMiningResult({
        success: false,
        message: e?.response?.data?.message || "Chạy thất bại. Vui lòng thử lại.",
      });
    } finally {
      setMining(false);
    }
  };

  const handleClearAll = async () => {
    if (!window.confirm("Xóa TẤT CẢ luật gợi ý?\n\nHành động này không thể hoàn tác.")) return;
    try {
      setClearing(true);
      await clearRecommendationRules();
      await loadStats();
      await loadRules();
    } catch (e) {
      alert(e?.response?.data?.message || "Xóa thất bại");
    } finally {
      setClearing(false);
    }
  };

  const filteredRules = searchQuery.trim()
    ? rules.filter(
        (r) =>
          r.productName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
          r.recommendedProductName?.toLowerCase().includes(searchQuery.toLowerCase())
      )
    : rules;

  const hasAnyRules = totalElements > 0;

  return (
    <div className="space-y-5">
      {/* ── Header ─────────────────────────────────────────────── */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 shadow-xl">
        <div className="px-6 py-5">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-600 shadow-lg">
                  <Brain size={22} />
                </div>
                <div>
                  <h1 className="text-xl font-black text-white">Gợi ý Sản phẩm</h1>
                  <p className="text-xs text-slate-400">
                    Thuật toán FP-Growth · Tự động chạy lúc 2h sáng
                  </p>
                </div>
              </div>
              <p className="mt-3 max-w-lg text-sm text-slate-400">
                Phân tích đơn hàng để tìm cặp sản phẩm thường mua cùng nhau, từ đó gợi ý sản phẩm B cho khách đã mua sản phẩm A.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => { loadStats(); loadRules(); }}
                disabled={statsLoading || mining}
                className="inline-flex items-center gap-2 rounded-xl border border-slate-600 px-4 py-2 text-sm font-medium text-slate-300 transition hover:border-slate-400 hover:bg-slate-700 disabled:opacity-40"
              >
                <RefreshCcw size={14} className={statsLoading ? "animate-spin" : ""} />
                Làm mới
              </button>
              <button
                onClick={() => setRunConfirmOpen(true)}
                disabled={mining || clearing}
                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-500 to-purple-600 px-5 py-2 text-sm font-bold text-white shadow-lg transition hover:shadow-xl hover:-translate-y-0.5 disabled:opacity-50"
              >
                {mining ? (
                  <><Loader2 size={14} className="animate-spin" /> Đang chạy…</>
                ) : (
                  <><Flame size={14} /> Chạy FP-Growth</>
                )}
              </button>
              <button
                onClick={handleClearAll}
                disabled={clearing || mining || !hasAnyRules}
                className="inline-flex items-center gap-2 rounded-xl border border-rose-800 px-4 py-2 text-sm font-medium text-rose-400 transition hover:border-rose-500 hover:bg-rose-900/30 disabled:opacity-30"
              >
                <Trash2 size={14} />
                Xóa tất cả
              </button>
            </div>
          </div>
        </div>

        {/* Result banner */}
        <RunResultBanner result={miningResult} onDismiss={() => setMiningResult(null)} />
      </div>

      {/* ── Run confirm modal ─────────────────────────────────── */}
      {runConfirmOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-2xl">
            <div className="mb-4 flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-indigo-100">
                <Zap size={24} className="text-indigo-600" />
              </div>
              <div>
                <h3 className="text-lg font-black text-slate-900">Chạy FP-Growth?</h3>
                <p className="text-sm text-slate-500">Tạo luật gợi ý mới từ đơn hàng</p>
              </div>
            </div>
            <p className="mb-5 text-sm text-slate-600">
              Thao tác sẽ xóa <strong>các luật cũ</strong> và tạo luật mới từ toàn bộ đơn hàng đã thanh toán thành công.
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setRunConfirmOpen(false)}
                className="flex-1 rounded-xl border border-slate-300 px-4 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50"
              >
                Hủy
              </button>
              <button
                onClick={handleRunMining}
                className="flex-1 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 px-4 py-2.5 text-sm font-bold text-white"
              >
                Xác nhận
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── Stats ─────────────────────────────────────────────── */}
      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        <StatCard
          icon={<TrendingUp size={18} className="text-indigo-600" />}
          label="Tổng luật"
          value={statsLoading ? "…" : (stats?.totalRules ?? 0)}
          sub="Luật kết hợp"
          accent="from-white to-indigo-50/50"
          delay={0}
        />
        <StatCard
          icon={<ShoppingCart size={18} className="text-blue-600" />}
          label="Từ đơn hàng"
          value={statsLoading ? "…" : (stats?.bySource?.ORDER ?? 0)}
          sub="Mua hàng"
          accent="from-white to-blue-50/50"
          delay={50}
        />
        <StatCard
          icon={<Eye size={18} className="text-purple-600" />}
          label="Từ hành vi"
          value={statsLoading ? "…" : (stats?.bySource?.BEHAVIOR ?? 0)}
          sub="Lượt xem"
          accent="from-white to-purple-50/50"
          delay={100}
        />
        <StatCard
          icon={<Clock size={18} className="text-emerald-600" />}
          label="Cập nhật cuối"
          value={
            statsLoading
              ? "…"
              : stats?.lastGeneratedAt
              ? new Date(stats.lastGeneratedAt).toLocaleDateString("vi-VN", { day: "2-digit", month: "2-digit" })
              : "—"
          }
          sub={
            stats?.lastGeneratedAt
              ? new Date(stats.lastGeneratedAt).toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit" })
              : "Chưa chạy"
          }
          accent="from-white to-emerald-50/50"
          delay={150}
        />
      </div>

      {/* ── Confidence distribution ─────────────────────────── */}
      {stats?.confidenceDistribution && Number(stats.totalRules) > 0 && (
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="mb-4 flex items-center gap-2 text-sm font-bold text-slate-500">
            <BarChart3 size={15} />
            Phân bố độ tin cậy
          </h2>
          <div className="grid grid-cols-3 gap-4">
            {[
              { key: "high", label: "Cao", range: "≥70%", color: "bg-emerald-500", track: "bg-emerald-100", text: "text-emerald-700" },
              { key: "medium", label: "Trung bình", range: "30–70%", color: "bg-amber-400", track: "bg-amber-100", text: "text-amber-700" },
              { key: "low", label: "Thấp", range: "<30%", color: "bg-slate-300", track: "bg-slate-100", text: "text-slate-500" },
            ].map(({ key, label, range, color, track, text }) => {
              const count = stats.confidenceDistribution[key] ?? 0;
              const total = Number(stats.totalRules) || 1;
              const pct = Math.round((count / total) * 100);
              return (
                <div key={key} className={`rounded-xl border border-slate-100 bg-gradient-to-br ${key === "high" ? "from-emerald-50" : key === "medium" ? "from-amber-50" : "from-slate-50"} to-white p-4`}>
                  <div className="mb-2 flex items-center justify-between">
                    <span className={`text-sm font-bold ${text}`}>{label}</span>
                    <span className={`text-2xl font-black ${text}`}>{count}</span>
                  </div>
                  <div className={`h-2 w-full overflow-hidden rounded-full ${track}`}>
                    <div className={`h-full rounded-full ${color} transition-all duration-700`} style={{ width: `${pct}%` }} />
                  </div>
                  <p className="mt-2 text-xs text-slate-400">{range} — {pct}%</p>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ── Rules section ──────────────────────────────────── */}
      <div className="rounded-2xl border border-slate-200 bg-white shadow-sm">
        {/* Toolbar */}
        <div className="flex flex-wrap items-center gap-3 border-b border-slate-100 px-5 py-4">
          {/* Source filter tabs */}
          <div className="flex rounded-xl border border-slate-200 bg-slate-50 p-0.5">
            {[
              { value: "", label: "Tất cả" },
              { value: "ORDER", label: "Mua hàng", icon: <ShoppingCart size={12} /> },
              { value: "BEHAVIOR", label: "Hành vi", icon: <Eye size={12} /> },
            ].map((tab) => (
              <button
                key={tab.value}
                onClick={() => { setSourceFilter(tab.value); setPage(0); }}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium transition-all ${
                  sourceFilter === tab.value
                    ? "bg-white text-indigo-700 shadow-sm"
                    : "text-slate-500 hover:text-slate-700"
                }`}
              >
                {tab.icon}
                {tab.label}
              </button>
            ))}
          </div>

          {/* Search */}
          <div className="relative min-w-[220px] flex-1">
            <Search size={13} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              value={searchQuery}
              onChange={(e) => { setSearchQuery(e.target.value); setPage(0); }}
              placeholder="Tìm sản phẩm trong luật…"
              className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pl-9 pr-3 text-sm transition focus:border-indigo-400 focus:bg-white focus:outline-none"
            />
          </div>

          {/* Reset */}
          {(searchQuery || sourceFilter) && (
            <button
              onClick={() => { setSearchQuery(""); setSourceFilter(""); setPage(0); }}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-500 transition hover:bg-slate-50"
            >
              ✕ Đặt lại
            </button>
          )}

          <span className="ml-auto text-sm text-slate-400">{totalElements} luật</span>
        </div>

        {/* Content */}
        <div className="p-5">
          {loading ? (
            <div className="flex items-center justify-center py-20">
              <Loader2 size={28} className="animate-spin text-indigo-500" />
              <span className="ml-3 text-slate-500">Đang tải luật…</span>
            </div>
          ) : filteredRules.length === 0 ? (
            <EmptyState hasSearch={!!searchQuery} onRun={() => setRunConfirmOpen(true)} onClear={handleClearAll} />
          ) : (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {filteredRules.map((rule, i) => (
                <RuleFlowCard key={rule.id} rule={rule} index={page * 18 + i} />
              ))}
            </div>
          )}
        </div>

        {/* Pagination */}
        {!loading && totalPages > 1 && (
          <div className="flex items-center justify-between border-t border-slate-100 px-5 py-4">
            <span className="text-sm text-slate-500">
              Trang {page + 1} / {totalPages} — {totalElements} luật
            </span>
            <div className="flex gap-2">
              <button
                onClick={() => { setPage((p) => Math.max(0, p - 1)); window.scrollTo({ top: 0, behavior: "smooth" }); }}
                disabled={page === 0}
                className="inline-flex items-center gap-1 rounded-xl border border-slate-200 px-4 py-2 text-sm transition hover:bg-slate-50 disabled:opacity-40"
              >
                <ChevronLeft size={14} /> Trước
              </button>
              <div className="flex items-center gap-1">
                {Array.from({ length: Math.min(totalPages, 5) }, (_, i) => {
                  const pageNum = i;
                  return (
                    <button
                      key={pageNum}
                      onClick={() => { setPage(pageNum); window.scrollTo({ top: 0, behavior: "smooth" }); }}
                      className={`h-9 w-9 rounded-xl text-sm font-medium transition ${
                        page === pageNum
                          ? "bg-indigo-600 text-white shadow"
                          : "border border-slate-200 hover:bg-slate-50"
                      }`}
                    >
                      {pageNum + 1}
                    </button>
                  );
                })}
              </div>
              <button
                onClick={() => { setPage((p) => Math.min(totalPages - 1, p + 1)); window.scrollTo({ top: 0, behavior: "smooth" }); }}
                disabled={page >= totalPages - 1}
                className="inline-flex items-center gap-1 rounded-xl border border-slate-200 px-4 py-2 text-sm transition hover:bg-slate-50 disabled:opacity-40"
              >
                Sau <ChevronRight size={14} />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* ── No rules warning ────────────────────────────────── */}
      {!statsLoading && stats?.totalRules === 0 && (
        <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4">
          <AlertTriangle size={18} className="mt-0.5 flex-shrink-0 text-amber-600" />
          <div>
            <p className="text-sm font-bold text-amber-800">Chưa có dữ liệu để phân tích</p>
            <p className="mt-1 text-xs text-amber-700">
              Hệ thống cần có đơn hàng đã thanh toán thành công (từ 2 sản phẩm trở lên) để tạo luật gợi ý.
              Hãy chạy FP-Growth sau khi có đơn hàng.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
