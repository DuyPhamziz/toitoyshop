import { useMemo, useState } from "react";
import { Image as ImageIcon, Layers3, Package, Palette, Ruler, Save, Tag, XCircle } from "lucide-react";

const defaultForm = {
  sku: "",
  color: "",
  size: "",
  version: "",
  price: "",
  salePrice: "",
  stockQuantity: "0",
  imageUrl: "",
  isActive: true,
};

const buildFormState = (initialData) => initialData ? {
  sku: initialData.sku || "",
  color: initialData.color || "",
  size: initialData.size || "",
  version: initialData.version || "",
  price: initialData.price ?? "",
  salePrice: initialData.salePrice ?? "",
  stockQuantity: initialData.stockQuantity ?? 0,
  imageUrl: initialData.imageUrl || initialData.imageUrls?.[0] || "",
  isActive: initialData.isActive ?? true,
} : defaultForm;

export default function VariantModal({ open, mode = "create", initialData = null, onClose, onSubmit, isSubmitting = false }) {
  const [form, setForm] = useState(() => buildFormState(initialData));
  const [error, setError] = useState("");
  const [imageFile, setImageFile] = useState(null);

  const title = useMemo(() => mode === "edit" ? "Chỉnh sửa biến thể" : "Thêm biến thể", [mode]);

  if (!open) {
    return null;
  }

  const handleChange = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!form.sku.trim()) {
      setError("SKU là bắt buộc");
      return;
    }
    if (Number(form.price) < 0 || Number(form.salePrice || 0) < 0 || Number(form.stockQuantity || 0) < 0) {
      setError("Giá và tồn kho phải lớn hơn hoặc bằng 0");
      return;
    }
    if (form.salePrice !== "" && Number(form.salePrice) > Number(form.price || 0)) {
      setError("Giá khuyến mãi không thể lớn hơn giá niêm yết");
      return;
    }

    setError("");
    await onSubmit({
      sku: form.sku.trim(),
      color: form.color.trim(),
      size: form.size.trim(),
      version: form.version.trim(),
      price: form.price === "" ? 0 : Number(form.price),
      salePrice: form.salePrice === "" ? null : Number(form.salePrice),
      stockQuantity: Number(form.stockQuantity || 0),
      imageUrl: form.imageUrl?.trim() || null,
      imageUrls: form.imageUrl?.trim() ? [form.imageUrl.trim()] : [],
      isActive: !!form.isActive,
    }, imageFile);
  };

  const handleImageFileChange = (event) => {
    const file = event.target.files?.[0] || null;
    if (!file) return;
    setImageFile(file);
    setForm((prev) => ({ ...prev, imageUrl: "" }));
  };

  const variantLabel = [form.color, form.size, form.version].filter(Boolean).join(" / ") || "Biến thể mặc định";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="w-full max-w-2xl rounded-2xl bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-gray-200 px-6 py-4">
          <div>
            <h3 className="text-xl font-bold text-gray-800">{title}</h3>
            <p className="text-sm text-gray-500">Quản lý biến thể ngay trong trang sản phẩm</p>
          </div>
          <button onClick={onClose} className="rounded-lg p-2 text-gray-500 hover:bg-gray-100 hover:text-gray-700">
            <XCircle size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5 px-6 py-5">
          <div className="rounded-xl border border-indigo-200 bg-indigo-50 px-4 py-3 text-sm text-indigo-900">
            Tổ hợp đang chỉnh: <span className="font-semibold">{variantLabel}</span>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <label className="block">
              <span className="mb-2 block text-sm font-semibold text-gray-700"><Tag size={14} className="mr-1 inline" /> Mã SKU</span>
              <input value={form.sku} onChange={(e) => handleChange("sku", e.target.value)} className="w-full rounded-lg border border-gray-300 px-4 py-2.5 focus:border-[#2a4f86] focus:outline-none focus:ring-2 focus:ring-[#2a4f86]/20" />
            </label>
            <label className="block">
              <span className="mb-2 block text-sm font-semibold text-gray-700"><Palette size={14} className="mr-1 inline" /> Màu sắc</span>
              <input value={form.color} onChange={(e) => handleChange("color", e.target.value)} className="w-full rounded-lg border border-gray-300 px-4 py-2.5 focus:border-[#2a4f86] focus:outline-none focus:ring-2 focus:ring-[#2a4f86]/20" />
            </label>
            <label className="block">
              <span className="mb-2 block text-sm font-semibold text-gray-700"><Ruler size={14} className="mr-1 inline" /> Kích thước</span>
              <input value={form.size} onChange={(e) => handleChange("size", e.target.value)} className="w-full rounded-lg border border-gray-300 px-4 py-2.5 focus:border-[#2a4f86] focus:outline-none focus:ring-2 focus:ring-[#2a4f86]/20" />
            </label>
            <label className="block">
              <span className="mb-2 block text-sm font-semibold text-gray-700"><Layers3 size={14} className="mr-1 inline" /> Phiên bản</span>
              <input value={form.version} onChange={(e) => handleChange("version", e.target.value)} className="w-full rounded-lg border border-gray-300 px-4 py-2.5 focus:border-[#2a4f86] focus:outline-none focus:ring-2 focus:ring-[#2a4f86]/20" />
            </label>
            <label className="block">
              <span className="mb-2 block text-sm font-semibold text-gray-700">Giá</span>
              <input type="number" min="0" step="0.01" value={form.price} onChange={(e) => handleChange("price", e.target.value)} className="w-full rounded-lg border border-gray-300 px-4 py-2.5 focus:border-[#2a4f86] focus:outline-none focus:ring-2 focus:ring-[#2a4f86]/20" />
            </label>
            <label className="block">
              <span className="mb-2 block text-sm font-semibold text-gray-700">Giá khuyến mãi</span>
              <input type="number" min="0" step="0.01" value={form.salePrice} onChange={(e) => handleChange("salePrice", e.target.value)} className="w-full rounded-lg border border-gray-300 px-4 py-2.5 focus:border-[#2a4f86] focus:outline-none focus:ring-2 focus:ring-[#2a4f86]/20" />
            </label>
            <label className="block">
              <span className="mb-2 block text-sm font-semibold text-gray-700"><Package size={14} className="mr-1 inline" /> Tồn kho</span>
              <input type="number" min="0" value={form.stockQuantity} onChange={(e) => handleChange("stockQuantity", e.target.value)} className="w-full rounded-lg border border-gray-300 px-4 py-2.5 focus:border-[#2a4f86] focus:outline-none focus:ring-2 focus:ring-[#2a4f86]/20" />
            </label>
            <label className="block">
              <span className="mb-2 block text-sm font-semibold text-gray-700">Trạng thái</span>
              <select value={form.isActive ? "active" : "inactive"} onChange={(e) => handleChange("isActive", e.target.value === "active")} className="w-full rounded-lg border border-gray-300 px-4 py-2.5 focus:border-[#2a4f86] focus:outline-none focus:ring-2 focus:ring-[#2a4f86]/20">
                <option value="active">Đang bán</option>
                <option value="inactive">Tạm ẩn</option>
              </select>
            </label>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <label className="block md:col-span-2">
              <span className="mb-2 block text-sm font-semibold text-gray-700"><ImageIcon size={14} className="mr-1 inline" /> Ảnh biến thể (URL)</span>
              <input
                value={form.imageUrl}
                onChange={(e) => handleChange("imageUrl", e.target.value)}
                placeholder="https://..."
                className="w-full rounded-lg border border-gray-300 px-4 py-2.5 focus:border-[#2a4f86] focus:outline-none focus:ring-2 focus:ring-[#2a4f86]/20"
              />
            </label>
            <label className="block md:col-span-2">
              <span className="mb-2 block text-sm font-semibold text-gray-700">Hoặc upload ảnh</span>
              <input
                type="file"
                accept="image/*"
                onChange={handleImageFileChange}
                className="w-full rounded-lg border border-gray-300 px-4 py-2.5"
              />
              {imageFile && <p className="mt-2 text-xs text-gray-500">Đã chọn: {imageFile.name}</p>}
            </label>
          </div>

          {error && <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}

          <div className="flex justify-end gap-3 border-t border-gray-200 pt-4">
            <button type="button" onClick={onClose} className="rounded-lg border border-gray-300 px-4 py-2.5 font-semibold text-gray-700 hover:bg-gray-50">Hủy</button>
            <button type="submit" disabled={isSubmitting} className="inline-flex items-center gap-2 rounded-lg bg-gradient-to-r from-[#182f59] to-[#2a4f86] px-5 py-2.5 font-semibold text-white hover:shadow-lg disabled:opacity-60">
              <Save size={16} /> {isSubmitting ? "Đang lưu..." : "Lưu biến thể"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
