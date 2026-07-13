import { useState, useRef } from "react";
import { Upload, X, Loader2 } from "lucide-react";
import { uploadCategoryImage } from "../../../products/api/categoryApi";

const VIETNAMESE_MAP = {
  à: "a", á: "a", ả: "a", ã: "a", ạ: "a",
  ă: "a", ắ: "a", ằ: "a", ẳ: "a", ẵ: "a", ặ: "a",
  â: "a", ấ: "a", ầ: "a", ẩ: "a", ẫ: "a", ậ: "a",
  đ: "d",
  è: "e", é: "e", ẻ: "e", ẽ: "e", ẹ: "e",
  ê: "e", ế: "e", ề: "e", ể: "e", ễ: "e", ệ: "e",
  ì: "i", í: "i", ỉ: "i", ĩ: "i", ị: "i",
  ò: "o", ó: "o", ỏ: "o", õ: "o", ọ: "o",
  ô: "o", ố: "o", ồ: "o", ổ: "o", ỗ: "o", ộ: "o",
  ơ: "o", ớ: "o", ờ: "o", ở: "o", ỡ: "o", ợ: "o",
  ù: "u", ú: "u", ủ: "u", ũ: "u", ụ: "u",
  ư: "u", ứ: "u", ừ: "u", ử: "u", ữ: "u", ự: "u",
  ỳ: "y", ý: "y", ỷ: "y", ỹ: "y", ỵ: "y",
};

const toSlug = (value) => {
  const normalized = String(value)
    .toLowerCase()
    .split("")
    .map((ch) => VIETNAMESE_MAP[ch] ?? ch)
    .join("")
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
  return normalized;
};

const defaultState = {
  name: "",
  slug: "",
  description: "",
  imageUrl: "",
  displayOrder: 0,
};

const buildFormState = (initialData) => {
  if (!initialData) return defaultState;
  return {
    name: initialData.name || "",
    slug: initialData.slug || "",
    description: initialData.description || "",
    imageUrl: initialData.imageUrl || "",
    displayOrder: initialData.displayOrder ?? 0,
  };
};

export default function CategoryForm({ initialData, onSubmit, isLoading }) {
  const [form, setForm] = useState(() => buildFormState(initialData));
  const [errors, setErrors] = useState({});
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState("");
  const fileInputRef = useRef(null);

  const handleChange = (field, value) => {
    const next = { ...form, [field]: value };
    // Auto-generate slug from name when name changes and slug hasn't been manually edited yet
    if (field === "name" && !form.slug) {
      next.slug = toSlug(value);
    }
    setForm(next);
  };

  const handleSlugChange = (value) => {
    setForm((prev) => ({ ...prev, slug: toSlug(value) }));
  };

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setUploadError("Vui lòng chọn file hình ảnh.");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setUploadError("Kích thước file không được vượt quá 5MB.");
      return;
    }

    setUploadError("");
    setUploading(true);
    try {
      const result = await uploadCategoryImage(file);
      const url = result?.imageUrl;
      if (url) {
        setForm((prev) => ({ ...prev, imageUrl: url }));
      }
    } catch (err) {
      console.error("Upload failed:", err);
      setUploadError("Tải ảnh lên thất bại. Vui lòng thử lại.");
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const handleRemoveImage = () => {
    setForm((prev) => ({ ...prev, imageUrl: "" }));
    setUploadError("");
  };

  const validate = () => {
    const nextErrors = {};
    if (!form.name.trim()) nextErrors.name = "Tên danh mục là bắt buộc";
    if (!form.slug.trim()) nextErrors.slug = "Slug là bắt buộc";
    if (form.displayOrder < 0) nextErrors.displayOrder = "Thứ tự hiển thị không được âm";
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const submit = (event) => {
    event.preventDefault();
    if (!validate()) return;

    onSubmit({
      name: form.name.trim(),
      slug: form.slug.trim(),
      description: form.description.trim() || null,
      imageUrl: form.imageUrl.trim() || null,
      displayOrder: Number(form.displayOrder || 0),
    });
  };

  return (
    <form onSubmit={submit} className="space-y-4">
      {/* Tên danh mục */}
      <div>
        <label className="mb-1 block text-sm font-semibold text-gray-700">
          Tên danh mục <span className="text-red-500">*</span>
        </label>
        <input
          value={form.name}
          onChange={(e) => handleChange("name", e.target.value)}
          placeholder="VD: Áo thun nam"
          className="w-full rounded-lg border border-gray-300 px-3 py-2 outline-none focus:border-blue-500"
        />
        {errors.name && <p className="mt-1 text-sm text-red-600">{errors.name}</p>}
      </div>

      {/* Slug */}
      <div>
        <label className="mb-1 block text-sm font-semibold text-gray-700">
          Slug <span className="text-red-500">*</span>
        </label>
        <input
          value={form.slug}
          onChange={(e) => handleSlugChange(e.target.value)}
          placeholder="ao-thun-nam"
          className="w-full rounded-lg border border-gray-300 px-3 py-2 outline-none focus:border-blue-500"
        />
        {errors.slug && <p className="mt-1 text-sm text-red-600">{errors.slug}</p>}
        <p className="mt-1 text-xs text-gray-400">
          Đường dẫn thân thiện. Tự động tạo từ tên hoặc nhập tay.
        </p>
      </div>

      {/* Mô tả */}
      <div>
        <label className="mb-1 block text-sm font-semibold text-gray-700">Mô tả</label>
        <textarea
          rows={3}
          value={form.description}
          onChange={(e) => handleChange("description", e.target.value)}
          placeholder="Mô tả ngắn về danh mục..."
          className="w-full rounded-lg border border-gray-300 px-3 py-2 outline-none focus:border-blue-500"
        />
      </div>

      {/* Hình ảnh */}
      <div>
        <label className="mb-1 block text-sm font-semibold text-gray-700">Hình ảnh</label>

        {form.imageUrl ? (
          <div className="relative inline-block">
            <img
              src={form.imageUrl}
              alt="Preview"
              className="h-40 w-40 rounded-lg border-2 border-gray-200 object-cover"
            />
            <button
              type="button"
              onClick={handleRemoveImage}
              className="absolute -right-2 -top-2 flex h-7 w-7 items-center justify-center rounded-full bg-red-500 text-white shadow hover:bg-red-600"
            >
              <X size={14} />
            </button>
          </div>
        ) : (
          <label
            className={`flex h-32 cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed border-gray-300 bg-gray-50 transition ${
              uploading ? "opacity-50 pointer-events-none" : "hover:border-blue-400 hover:bg-blue-50"
            }`}
          >
            {uploading ? (
              <>
                <Loader2 size={28} className="mb-2 animate-spin text-blue-500" />
                <span className="text-sm text-gray-500">Đang tải lên...</span>
              </>
            ) : (
              <>
                <Upload size={28} className="mb-2 text-gray-400" />
                <span className="text-sm text-gray-500">Nhấn để chọn ảnh</span>
                <span className="mt-1 text-xs text-gray-400">PNG, JPG, WEBP (tối đa 5MB)</span>
              </>
            )}
            <input
              ref={fileInputRef}
              type="file"
              accept="image/png,image/jpeg,image/webp"
              className="hidden"
              onChange={handleFileChange}
              disabled={uploading}
            />
          </label>
        )}

        {uploadError && <p className="mt-1 text-sm text-red-600">{uploadError}</p>}
      </div>

      {/* Thứ tự hiển thị */}
      <div>
        <label className="mb-1 block text-sm font-semibold text-gray-700">Thứ tự hiển thị</label>
        <input
          type="number"
          min="0"
          value={form.displayOrder}
          onChange={(e) => handleChange("displayOrder", e.target.value)}
          className="w-full rounded-lg border border-gray-300 px-3 py-2 outline-none focus:border-blue-500"
        />
        {errors.displayOrder && <p className="mt-1 text-sm text-red-600">{errors.displayOrder}</p>}
      </div>

      {/* Actions */}
      <div className="flex justify-end gap-3 pt-2">
        <button
          type="submit"
          disabled={isLoading || uploading}
          className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
        >
          {(isLoading || uploading) && <Loader2 size={16} className="animate-spin" />}
          {isLoading ? "Đang lưu..." : "Lưu"}
        </button>
      </div>
    </form>
  );
}
