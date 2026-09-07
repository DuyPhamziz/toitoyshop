import { useEffect, useMemo, useState } from "react";
import {
  Image,
  Plus,
  Trash2,
  X,
  Save,
  Loader2,
  Pencil,
  Eye,
  EyeOff,
  AlertCircle,
  ChevronUp,
  ChevronDown,
  Layout,
  Monitor,
} from "lucide-react";
import {
  createBanner,
  deleteBanner,
  getAllBanners,
  updateBanner,
  uploadBannerImage,
} from "../../../features/admin/api/bannerApi";

// ─── Config ───────────────────────────────────────────────────────────────────────

const POSITION_CONFIG = {
  hero: { label: "Hero", desc: "Toàn chiều rộng", icon: <Monitor size={14} />, color: "bg-blue-50 border-blue-200" },
  section: { label: "Section", desc: "Dải ngang", icon: <Layout size={14} />, color: "bg-purple-50 border-purple-200" },
  grid: { label: "Grid", desc: "Lưới 2-3 banner", icon: <Layout size={14} />, color: "bg-amber-50 border-amber-200" },
  popup: { label: "Popup", desc: "Quảng cáo popup", icon: <Layout size={14} />, color: "bg-pink-50 border-pink-200" },
};

const STATUS_CONFIG = {
  active: { label: "Đang hoạt động", color: "bg-emerald-50 border-emerald-200 text-emerald-700", dot: "bg-emerald-500" },
  draft: { label: "Bản nháp", color: "bg-amber-50 border-amber-200 text-amber-700", dot: "bg-amber-400" },
};

// ─── Sub-components ───────────────────────────────────────────────────────────────

function Toast({ message, type, onDismiss }) {
  useEffect(() => {
    const t = setTimeout(onDismiss, 3000);
    return () => clearTimeout(t);
  }, [onDismiss]);
  if (!message) return null;
  return (
    <div
      className={`fixed top-4 right-4 z-[70] flex items-center gap-2.5 rounded-xl px-4 py-3 text-sm font-semibold text-white shadow-xl transition-all ${
        type === "success" ? "bg-emerald-600" : "bg-red-600"
      }`}
    >
      {type === "success" ? <ChevronUp size={16} /> : <AlertCircle size={16} />}
      {message}
      <button onClick={onDismiss} className="ml-1 opacity-70 hover:opacity-100">✕</button>
    </div>
  );
}

function StatCard({ label, value, icon, accent }) {
  return (
    <div className={`rounded-2xl border bg-gradient-to-br p-4 shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md ${accent}`}>
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs font-semibold text-slate-500">{label}</p>
          <p className="mt-1 text-2xl font-black text-slate-900">{value}</p>
        </div>
        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/60 shadow-sm">{icon}</div>
      </div>
    </div>
  );
}

function BannerCard({ banner, onEdit, onDelete, onToggle }) {
  const isExpired = banner.endTime && new Date(banner.endTime) < new Date();
  const cfg = STATUS_CONFIG[banner.status] || STATUS_CONFIG.draft;

  // Resolve relative URLs (e.g. "/api/banners/images/xxx.jpg") to full backend URL
  const resolveImageUrl = (url) => {
    if (!url) return null;
    try { new URL(url); return url; } catch { /* relative path */ }
    const base = (import.meta.env.VITE_API_BASE_URL || "/api").replace(/\/api\/?$/, "");
    return url.startsWith("/") ? base + url : base + "/" + url;
  };

  const imageSrc = resolveImageUrl(banner.imageUrl);
  const pos = POSITION_CONFIG[banner.position] || POSITION_CONFIG.hero;

  return (
    <div className="group relative overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition-all hover:shadow-lg hover:-translate-y-0.5">
      {/* Image */}
      <div className="relative aspect-[16/7] overflow-hidden bg-slate-100">
        {imageSrc ? (
          <img src={imageSrc} alt={banner.title} className="h-full w-full object-cover transition group-hover:scale-105" />
        ) : (
          <div className="flex h-full w-full items-center justify-center">
            <Image size={40} className="text-slate-300" />
          </div>
        )}
        {/* Status overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
        <div className="absolute top-3 left-3">
          <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-bold backdrop-blur-sm ${cfg.color}`}>
            <span className={`h-1.5 w-1.5 rounded-full ${cfg.dot}`} />
            {isExpired ? "Hết hạn" : cfg.label}
          </span>
        </div>
        <div className="absolute top-3 right-3">
          <span className={`inline-flex items-center gap-1 rounded-full border px-2 py-1 text-xs font-medium backdrop-blur-sm ${pos.color} ${pos.label === "Hero" ? "text-blue-700" : pos.label === "Section" ? "text-purple-700" : "text-amber-700"}`}>
            {pos.icon}
            {pos.label}
          </span>
        </div>
        {/* Hover overlay actions */}
        <div className="absolute inset-0 flex items-center justify-center gap-2 bg-black/50 opacity-0 transition-opacity group-hover:opacity-100">
          <button
            onClick={() => onEdit(banner)}
            className="flex items-center gap-1.5 rounded-xl bg-white px-4 py-2 text-sm font-bold text-slate-800 shadow-lg transition hover:bg-slate-100"
          >
            <Pencil size={14} /> Sửa
          </button>
          <button
            onClick={() => onToggle(banner)}
            className="flex items-center gap-1.5 rounded-xl bg-white px-4 py-2 text-sm font-bold text-slate-800 shadow-lg transition hover:bg-slate-100"
          >
            {banner.status === "active" ? <><EyeOff size={14} /> Ẩn</> : <><Eye size={14} /> Hiện</>}
          </button>
        </div>
      </div>

      {/* Info */}
      <div className="p-4">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <p className="font-bold text-slate-800 truncate">{banner.title || "—"}</p>
            {banner.subtitle && <p className="mt-0.5 text-xs text-slate-400 truncate">{banner.subtitle}</p>}
          </div>
          <button
            onClick={() => onDelete(banner)}
            className="flex-shrink-0 rounded-lg p-1.5 text-slate-400 transition hover:bg-red-50 hover:text-red-600"
          >
            <Trash2 size={15} />
          </button>
        </div>
        <div className="mt-3 flex items-center justify-between text-xs text-slate-400">
          <span>{banner.linkUrl ? banner.linkUrl.slice(0, 30) + (banner.linkUrl.length > 30 ? "…" : "") : "—"}</span>
          {banner.priority > 0 && <span className="font-medium">Ưu tiên: {banner.priority}</span>}
        </div>
      </div>
    </div>
  );
}

function BannerFormDrawer({ banner, onSave, onClose }) {
  const [isSaving, setIsSaving] = useState(false);
  const [form, setForm] = useState({
    title: "",
    subtitle: "",
    description: "",
    imageUrl: "",
    linkUrl: "",
    ctaText: "",
    ctaLink: "",
    position: "hero",
    status: "active",
    priority: "",
    startTime: "",
    endTime: "",
  });
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState("");
  const [error, setError] = useState("");
  const isEdit = !!banner;

  useEffect(() => {
    if (banner) {
      setForm({
        title: banner.title || "",
        subtitle: banner.subtitle || "",
        description: banner.description || "",
        imageUrl: banner.imageUrl || "",
        linkUrl: banner.linkUrl || "",
        ctaText: banner.ctaText || "",
        ctaLink: banner.ctaLink || "",
        position: banner.position || "hero",
        status: banner.status || "draft",
        priority: banner.priority ?? 0,
        startTime: banner.startTime ? banner.startTime.slice(0, 16) : "",
        endTime: banner.endTime ? banner.endTime.slice(0, 16) : "",
      });
      setImagePreview(banner.imageUrl || "");
    }
  }, [banner]);

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) { setError("Ảnh không được vượt quá 5MB"); return; }
    setError("");
    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title.trim()) { setError("Tiêu đề banner là bắt buộc"); return; }
    try {
      setIsSaving(true);
      let imageUrl = form.imageUrl;
      if (imageFile) {
        const uploadedUrl = await uploadBannerImage(imageFile);
        if (uploadedUrl) {
          imageUrl = uploadedUrl;
        }
      }
      if (!imageUrl) { setError("Bạn cần nhập URL ảnh hoặc upload file ảnh"); setIsSaving(false); return; }

      const payload = {
        title: form.title.trim(),
        subtitle: form.subtitle?.trim() || null,
        description: form.description?.trim() || null,
        imageUrl,
        linkUrl: form.linkUrl?.trim() || null,
        ctaText: form.ctaText?.trim() || null,
        ctaLink: form.ctaLink?.trim() || null,
        position: form.position,
        status: form.status,
        priority: Number(form.priority) > 0 ? Number(form.priority) : null,
        startTime: form.startTime ? new Date(form.startTime).toISOString() : null,
        endTime: form.endTime ? new Date(form.endTime).toISOString() : null,
      };

      if (isEdit) {
        await updateBanner(banner.id, payload);
      } else {
        await createBanner(payload);
      }
      onSave(isEdit);
    } catch (err) {
      // err is already unwrapped by axios interceptor — use err.message
      setError(err?.message || "Không thể lưu banner");
    } finally {
      setIsSaving(false);
    }
  };

  const inputClass = "w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm transition focus:border-indigo-400 focus:bg-white focus:outline-none";

  return (
    <>
      {/* Backdrop */}
      <div className="fixed inset-0 z-40 bg-black/40" onClick={onClose} />

      {/* Drawer */}
      <div className="fixed right-0 top-0 z-50 flex h-full w-full max-w-lg flex-col bg-white shadow-2xl transition-transform">
        {/* Header */}
        <div className="flex items-center justify-between border-b px-5 py-4">
          <div>
            <h2 className="text-lg font-black text-slate-900">
              {isEdit ? "Cập nhật banner" : "Thêm banner mới"}
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              {isEdit ? `ID: ${banner.id?.slice(0, 8)}…` : "Điền thông tin banner bên dưới"}
            </p>
          </div>
          <button onClick={onClose} className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition">
            <X size={20} />
          </button>
        </div>

        {/* Form body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {/* Title + Subtitle */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-600">Tiêu đề <span className="text-red-500">*</span></label>
              <input value={form.title} onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))} className={inputClass} placeholder="VD: Summer Sale 2025" />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-600">Phụ đề</label>
              <input value={form.subtitle} onChange={(e) => setForm((p) => ({ ...p, subtitle: e.target.value }))} className={inputClass} placeholder="VD: Giảm đến 50%" />
            </div>
          </div>

          {/* Description */}
          <div>
            <label className="mb-1 block text-xs font-bold text-slate-600">Mô tả</label>
            <textarea value={form.description} onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))} className={inputClass} rows={2} placeholder="Mô tả ngắn…" />
          </div>

          {/* Image */}
          <div>
            <label className="mb-1 block text-xs font-bold text-slate-600">Hình ảnh</label>
            <div className="grid grid-cols-2 gap-3">
              <input value={form.imageUrl} onChange={(e) => setForm((p) => ({ ...p, imageUrl: e.target.value }))} className={inputClass} placeholder="URL ảnh…" />
              <input type="file" accept="image/*" onChange={handleFileChange} className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs file:mr-2 file:cursor-pointer file:rounded file:border-0 file:bg-indigo-50 file:px-3 file:py-1 file:text-xs file:font-bold file:text-indigo-700" />
            </div>
            {imagePreview && (
              <div className="mt-2 rounded-xl border border-slate-200 overflow-hidden">
                <img src={imagePreview} alt="Preview" className="h-32 w-full object-cover" />
              </div>
            )}
          </div>

          {/* Position + Status + Priority */}
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-600">Vị trí</label>
              <select value={form.position} onChange={(e) => setForm((p) => ({ ...p, position: e.target.value }))} className={inputClass}>
                {Object.entries(POSITION_CONFIG).map(([k, v]) => (
                  <option key={k} value={k}>{v.label}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-600">Trạng thái</label>
              <select value={form.status} onChange={(e) => setForm((p) => ({ ...p, status: e.target.value }))} className={inputClass}>
                <option value="active">Đang hoạt động</option>
                <option value="draft">Bản nháp</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-600">Ưu tiên</label>
              <input type="number" min="0" value={form.priority} onChange={(e) => setForm((p) => ({ ...p, priority: e.target.value }))} className={inputClass} />
            </div>
          </div>

          {/* CTA */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-600">Nút CTA</label>
              <input value={form.ctaText} onChange={(e) => setForm((p) => ({ ...p, ctaText: e.target.value }))} className={inputClass} placeholder="VD: Mua ngay" />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-600">Link CTA</label>
              <input value={form.ctaLink} onChange={(e) => setForm((p) => ({ ...p, ctaLink: e.target.value }))} className={inputClass} placeholder="/products" />
            </div>
          </div>

          {/* Time */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-600">Bắt đầu</label>
              <input type="datetime-local" value={form.startTime} onChange={(e) => setForm((p) => ({ ...p, startTime: e.target.value }))} className={inputClass} />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-600">Kết thúc</label>
              <input type="datetime-local" value={form.endTime} onChange={(e) => setForm((p) => ({ ...p, endTime: e.target.value }))} className={inputClass} />
            </div>
          </div>

          {error && (
            <div className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
              <AlertCircle size={14} />
              {error}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex gap-3 border-t px-5 py-4">
          <button onClick={onClose} className="flex-1 rounded-xl border border-slate-300 px-4 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50">
            Hủy
          </button>
          <button
            onClick={handleSubmit}
            disabled={isSaving}
            className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-amber-500 to-emerald-500 px-4 py-2.5 text-sm font-bold text-white shadow-sm hover:shadow-lg disabled:opacity-60 transition"
          >
            {isSaving ? <><Loader2 size={14} className="animate-spin" /> Đang lưu…</> : <><Save size={14} /> Lưu banner</>}
          </button>
        </div>
      </div>
    </>
  );
}

// ─── Main ────────────────────────────────────────────────────────────────────────

export default function ManagerBanner() {
  const [banners, setBanners] = useState([]);
  const [loading, setLoading] = useState(true);
  const [drawerBanner, setDrawerBanner] = useState(undefined); // null=closed, obj=edit, undefined=create
  const [toast, setToast] = useState(null);

  const loadBanners = async () => {
    try {
      setLoading(true);
      const data = await getAllBanners();
      // getAllBanners now returns unwrapped array directly
      setBanners(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Lỗi tải banner:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadBanners(); }, []);

  const showToast = (type, message) => setToast({ type, message });

  const handleSave = async (isEdit) => {
    setDrawerBanner(null);
    showToast("success", isEdit ? "Banner đã được cập nhật!" : "Banner đã được tạo!");
    await loadBanners();
  };

  const handleDelete = async (banner) => {
    if (!window.confirm(`Xóa banner "${banner.title}"?`)) return;
    try {
      await deleteBanner(banner.id);
      await loadBanners();
      showToast("success", "Đã xóa banner");
    } catch {
      showToast("error", "Không thể xóa banner");
    }
  };

  const handleToggle = async (banner) => {
    const newStatus = banner.status === "active" ? "draft" : "active";
    try {
      await updateBanner(banner.id, { ...banner, status: newStatus });
      await loadBanners();
      showToast("success", newStatus === "active" ? "Banner đã hiển thị" : "Banner đã ẩn");
    } catch {
      showToast("error", "Không thể cập nhật trạng thái");
    }
  };

  const stats = useMemo(() => ({
    total: banners.length,
    active: banners.filter((b) => b.status === "active").length,
    draft: banners.filter((b) => b.status === "draft").length,
  }), [banners]);

  return (
    <div className="space-y-5">
      <Toast {...toast} onDismiss={() => setToast(null)} />

      {/* ── Header ─────────────────────────────────────────── */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="flex items-center gap-3 text-2xl font-black text-slate-800">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-amber-500 to-emerald-500 text-white shadow-sm">
              <Image size={20} />
            </div>
            Quản lý Banner
          </h1>
          <p className="text-sm text-slate-400 mt-1">Tạo, chỉnh sửa và quản lý banner quảng bá</p>
        </div>
        <button
          onClick={() => setDrawerBanner(undefined)}
          className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-amber-500 to-emerald-500 px-5 py-2.5 text-sm font-bold text-white shadow-sm hover:shadow-lg transition"
        >
          <Plus size={16} />
          Thêm banner
        </button>
      </div>

      {/* ── Stats ─────────────────────────────────────────── */}
      <div className="grid grid-cols-3 gap-3">
        <StatCard label="Tổng banner" value={loading ? "…" : stats.total} icon={<Image size={16} className="text-slate-600" />} accent="from-white to-slate-50" />
        <StatCard label="Đang hoạt động" value={loading ? "…" : stats.active} icon={<Eye size={16} className="text-emerald-600" />} accent="from-emerald-50 to-green-50" />
        <StatCard label="Bản nháp" value={loading ? "…" : stats.draft} icon={<Pencil size={16} className="text-amber-600" />} accent="from-amber-50 to-yellow-50" />
      </div>

      {/* ── Banner grid ──────────────────────────────────── */}
      {loading ? (
        <div className="flex items-center justify-center rounded-2xl border border-slate-200 bg-white py-20 gap-3">
          <Loader2 size={24} className="animate-spin text-amber-500" />
          <span className="text-slate-500">Đang tải banner…</span>
        </div>
      ) : banners.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white py-20 gap-3">
          <Image size={48} className="text-slate-300" />
          <p className="text-slate-500 font-semibold">Chưa có banner nào</p>
          <button onClick={() => setDrawerBanner(undefined)} className="mt-2 rounded-xl bg-indigo-600 px-5 py-2 text-sm font-bold text-white hover:bg-indigo-700">
            Tạo banner đầu tiên
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {banners.map((banner) => (
            <BannerCard
              key={banner.id}
              banner={banner}
              onEdit={(b) => setDrawerBanner(b)}
              onDelete={handleDelete}
              onToggle={handleToggle}
            />
          ))}
        </div>
      )}

      {/* ── Drawer form ────────────────────────────────────── */}
      {drawerBanner !== null && (
        <BannerFormDrawer
          banner={drawerBanner}
          onSave={handleSave}
          onClose={() => setDrawerBanner(null)}
        />
      )}
    </div>
  );
}
