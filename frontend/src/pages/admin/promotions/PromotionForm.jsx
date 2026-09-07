import { useMemo, useState } from "react";
import { Save, Tag, Package } from "lucide-react";
import ProductSearchSelect from "./ProductSearchSelect";
import { getAllCategories } from "../../../features/products/api/categoryApi";
import { useEffect } from "react";

const toDateTimeLocal = (value) => {
  if (!value) return "";
  const date = new Date(value);
  const pad = (n) => `${n}`.padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
};

const PROMOTION_TYPES = [
  { value: "PERCENT", label: "Giảm %" },
  { value: "FREESHIP", label: "Miễn phí vận chuyển" },
  { value: "FIXED_AMOUNT", label: "Giảm số tiền cố định" },
];

export default function PromotionForm({
  initialValues,
  loading,
  onSubmit,
  submitLabel,
}) {
  const [categories, setCategories] = useState([]);

  useEffect(() => {
    getAllCategories()
      .then((res) => setCategories(Array.isArray(res) ? res : res?.data || []))
      .catch(() => setCategories([]));
  }, []);

  const [form, setForm] = useState({
    name: initialValues?.name || "",
    code: initialValues?.code || "",
    type: initialValues?.type || "PERCENT",
    percent: initialValues?.percent || 10,
    description: initialValues?.description || "",
    startTime: toDateTimeLocal(initialValues?.startTime) || toDateTimeLocal(new Date().toISOString()),
    endTime: toDateTimeLocal(initialValues?.endTime) || "",
    isActive: initialValues?.isActive ?? true,
    maxUsage: initialValues?.maxUsage ?? "",
    minOrderAmount: initialValues?.minOrderAmount ?? "",
    maxDiscountAmount: initialValues?.maxDiscountAmount ?? "",
    isPublic: initialValues?.isPublic ?? false,
    plannedReopenAt: toDateTimeLocal(initialValues?.plannedReopenAt) || "",
    productIds: initialValues?.productIds || [],
    categoryIds: initialValues?.categoryIds || [],
  });

  const set = (field, value) => setForm((prev) => ({ ...prev, [field]: value }));

  const isValid = useMemo(() => {
    if (!form.name.trim()) return false;
    // PERCENT: must be 1–100; FIXED_AMOUNT: no upper limit (can be millions VND)
    if (form.type === "PERCENT" && (!form.percent || form.percent < 1 || form.percent > 100)) return false;
    if (form.type === "FIXED_AMOUNT" && (!form.percent || form.percent < 1000)) return false;
    if (!form.startTime || !form.endTime) return false;
    if (new Date(form.endTime) <= new Date(form.startTime)) return false;
    if (!form.productIds.length && !form.categoryIds.length) return false;
    if (form.code && !/^[A-Z0-9_-]+$/i.test(form.code)) return false;
    return true;
  }, [form]);

  const submit = (e) => {
    e.preventDefault();
    onSubmit({
      name: form.name.trim(),
      code: form.code.trim().toUpperCase(),
      type: form.type,
      percent: Number(form.percent),
      description: form.description.trim(),
      startTime: new Date(form.startTime).toISOString().slice(0, 19),
      endTime: new Date(form.endTime).toISOString().slice(0, 19),
      isActive: form.isActive,
      maxUsage: form.maxUsage ? Number(form.maxUsage) : null,
      minOrderAmount: form.minOrderAmount ? Number(form.minOrderAmount) : null,
      maxDiscountAmount: form.maxDiscountAmount ? Number(form.maxDiscountAmount) : null,
      isPublic: form.isPublic,
      plannedReopenAt: form.plannedReopenAt ? new Date(form.plannedReopenAt).toISOString().slice(0, 19) : null,
      productIds: form.productIds,
      categoryIds: form.categoryIds,
    });
  };

  const toggleArray = (field, id) => {
    setForm((prev) => {
      const arr = prev[field];
      return { ...prev, [field]: arr.includes(id) ? arr.filter((x) => x !== id) : [...arr, id] };
    });
  };

  return (
    <form onSubmit={submit} className="space-y-5">
      {/* Basic info */}
      <div className="rounded-2xl border border-border bg-white p-5 shadow-sm">
        <h3 className="mb-4 text-sm font-semibold uppercase tracking-wide text-gray-500">Thông tin cơ bản</h3>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-sm font-medium text-gray-700">
              Tên chương trình <span className="text-red-500">*</span>
            </label>
            <input
              value={form.name}
              onChange={(e) => set("name", e.target.value)}
              className="w-full rounded-xl border-2 border-gray-200 px-4 py-2.5 text-sm transition focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
              placeholder="Ví dụ: Sale hè 2026"
            />
          </div>

          {/* Voucher code */}
          <div>
            <label className="mb-1.5 block text-sm font-medium text-gray-700">
              Mã voucher
              <span className="ml-1.5 text-xs font-normal text-gray-400">(viết HOA, không dấu cách)</span>
            </label>
            <input
              value={form.code}
              onChange={(e) => set("code", e.target.value.toUpperCase().replace(/\s/g, ""))}
              className="w-full rounded-xl border-2 border-gray-200 px-4 py-2.5 text-sm font-mono font-bold uppercase tracking-wider transition focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
              placeholder="SUMMER20"
            />
          </div>

          {/* Type */}
          <div>
            <label className="mb-1.5 block text-sm font-medium text-gray-700">Loại khuyến mãi</label>
            <div className="flex gap-2">
              {PROMOTION_TYPES.map((t) => (
                <button
                  key={t.value}
                  type="button"
                  onClick={() => set("type", t.value)}
                  className={`flex-1 rounded-xl border-2 px-3 py-2 text-sm font-medium transition ${
                    form.type === t.value
                      ? "border-primary bg-primary/5 text-primary"
                      : "border-gray-200 text-gray-500 hover:border-gray-300"
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>

          {/* Percent / Discount value */}
          {form.type !== "FREESHIP" && (
            <div>
              <label className="mb-1.5 block text-sm font-medium text-gray-700">
                {form.type === "FIXED_AMOUNT" ? "Số tiền giảm (đ)" : "Phần trăm giảm (%)"} <span className="text-red-500">*</span>
              </label>
              <input
                type="number"
                min={1}
                max={form.type === "FIXED_AMOUNT" ? undefined : 100}
                value={form.percent}
                onChange={(e) => set("percent", e.target.value)}
                className="w-full rounded-xl border-2 border-gray-200 px-4 py-2.5 text-sm transition focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
              />
            </div>
          )}

          {/* Start time */}
          <div>
            <label className="mb-1.5 block text-sm font-medium text-gray-700">Bắt đầu <span className="text-red-500">*</span></label>
            <input
              type="datetime-local"
              value={form.startTime}
              onChange={(e) => set("startTime", e.target.value)}
              className="w-full rounded-xl border-2 border-gray-200 px-4 py-2.5 text-sm transition focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
            />
          </div>

          {/* End time */}
          <div>
            <label className="mb-1.5 block text-sm font-medium text-gray-700">Kết thúc <span className="text-red-500">*</span></label>
            <input
              type="datetime-local"
              value={form.endTime}
              onChange={(e) => set("endTime", e.target.value)}
              className="w-full rounded-xl border-2 border-gray-200 px-4 py-2.5 text-sm transition focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
            />
          </div>

          {/* Max usage */}
          <div>
            <label className="mb-1.5 block text-sm font-medium text-gray-700">
              Số lượt sử dụng tối đa
              <span className="ml-1.5 text-xs font-normal text-gray-400">(để trống = không giới hạn)</span>
            </label>
            <input
              type="number"
              min={1}
              value={form.maxUsage}
              onChange={(e) => set("maxUsage", e.target.value)}
              className="w-full rounded-xl border-2 border-gray-200 px-4 py-2.5 text-sm transition focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
              placeholder="100"
            />
          </div>

          {/* Min order amount */}
          <div>
            <label className="mb-1.5 block text-sm font-medium text-gray-700">
              Đơn hàng tối thiểu (đ)
              <span className="ml-1.5 text-xs font-normal text-gray-400">(để trống = không yêu cầu)</span>
            </label>
            <input
              type="number"
              min={0}
              value={form.minOrderAmount}
              onChange={(e) => set("minOrderAmount", e.target.value)}
              className="w-full rounded-xl border-2 border-gray-200 px-4 py-2.5 text-sm transition focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
              placeholder="200000"
            />
          </div>

          {/* Max discount amount — only for PERCENT type */}
          {form.type === "PERCENT" && (
            <div>
              <label className="mb-1.5 block text-sm font-medium text-gray-700">
                Giảm tối đa (đ)
                <span className="ml-1.5 text-xs font-normal text-gray-400">(áp dụng cho %)</span>
              </label>
              <input
                type="number"
                min={1}
                value={form.maxDiscountAmount}
                onChange={(e) => set("maxDiscountAmount", e.target.value)}
                className="w-full rounded-xl border-2 border-gray-200 px-4 py-2.5 text-sm transition focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                placeholder="50000"
              />
            </div>
          )}

          {/* isPublic toggle */}
          <div className="flex items-center">
            <label className="inline-flex items-center gap-3 rounded-xl border-2 border-gray-200 px-4 py-3 cursor-pointer hover:bg-gray-50 transition">
              <input
                type="checkbox"
                checked={form.isPublic}
                onChange={(e) => set("isPublic", e.target.checked)}
                className="h-5 w-5 rounded text-primary"
              />
              <div>
                <span className="text-sm font-medium text-gray-700">Hiển thị ở trang khuyến mãi</span>
                <p className="text-xs text-gray-400">Khách hàng sẽ thấy voucher này trên trang /promotions</p>
              </div>
            </label>
          </div>

          {/* Planned reopen datetime */}
          <div>
            <label className="mb-1.5 block text-sm font-medium text-gray-700">
              Dự kiến mở lại
              <span className="ml-1.5 text-xs font-normal text-gray-400">(hiển thị cho khách khi khuyến mãi hết hạn / bị tắt)</span>
            </label>
            <input
              type="datetime-local"
              value={form.plannedReopenAt}
              onChange={(e) => set("plannedReopenAt", e.target.value)}
              className="w-full rounded-xl border-2 border-gray-200 px-4 py-2.5 text-sm transition focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
            />
            {form.plannedReopenAt && (
              <p className="mt-1 text-xs text-green-600">
                ✓ Sẽ hiển thị "Dự kiến mở lại" cho khách khi voucher hết hạn hoặc bị tắt
              </p>
            )}
          </div>
        </div>

        {/* Description */}
        <div className="mt-4">
          <label className="mb-1.5 block text-sm font-medium text-gray-700">Mô tả</label>
          <textarea
            rows={2}
            value={form.description}
            onChange={(e) => set("description", e.target.value)}
            className="w-full rounded-xl border-2 border-gray-200 px-4 py-2.5 text-sm transition focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
            placeholder="Mô tả chi tiết về chương trình khuyến mãi..."
          />
        </div>

        {/* isActive toggle */}
        <div className="mt-4 flex items-center gap-3">
          <label className="inline-flex items-center gap-2 text-sm text-gray-700">
            <input
              type="checkbox"
              checked={form.isActive}
              onChange={(e) => set("isActive", e.target.checked)}
              className="h-5 w-5 rounded text-primary"
            />
            Kích hoạt ngay
          </label>
        </div>
      </div>

      {/* Product & Category targeting */}
      <div className="rounded-2xl border border-border bg-white p-5 shadow-sm">
        <h3 className="mb-4 text-sm font-semibold uppercase tracking-wide text-gray-500">Đối tượng áp dụng</h3>

        {/* Product picker */}
        <div className="mb-4">
          <label className="mb-2 block text-sm font-medium text-gray-700">
            <span className="inline-flex items-center gap-1.5">
              <Package size={14} className="text-primary" />
              Chọn sản phẩm
              <span className="ml-1 text-xs font-normal text-gray-400">(bắt buộc chọn ít nhất 1 sản phẩm hoặc danh mục)</span>
            </span>
          </label>
          <ProductSearchSelect
            selectedIds={form.productIds}
            onChange={(ids) => set("productIds", ids)}
          />
          {form.productIds.length > 0 && (
            <p className="mt-1.5 text-xs text-green-600 font-medium">
              ✓ {form.productIds.length} sản phẩm đã chọn
            </p>
          )}
        </div>

        {/* Category picker */}
        <div>
          <label className="mb-2 block text-sm font-medium text-gray-700">
            <span className="inline-flex items-center gap-1.5">
              <Tag size={14} className="text-primary" />
              Chọn danh mục
            </span>
          </label>
          <div className="flex flex-wrap gap-2">
            {categories.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => toggleArray("categoryIds", cat.id)}
                className={`rounded-full border-2 px-4 py-1.5 text-sm font-medium transition ${
                  form.categoryIds.includes(cat.id)
                    ? "border-primary bg-primary text-green-400"
                    : "border-gray-200 text-gray-600 hover:border-primary/50"
                }`}
              >
                {cat.name}
              </button>
            ))}
          </div>
          {form.categoryIds.length > 0 && (
            <p className="mt-1.5 text-xs text-green-600 font-medium">
              ✓ {form.categoryIds.length} danh mục đã chọn
            </p>
          )}
        </div>

        {form.productIds.length === 0 && form.categoryIds.length === 0 && (
          <p className="mt-3 text-sm text-red-500">Vui lòng chọn ít nhất 1 sản phẩm hoặc danh mục.</p>
        )}
      </div>

      {/* Submit */}
      <div className="flex justify-end">
        <button
          type="submit"
          disabled={loading || !isValid}
          className="inline-flex items-center gap-2 rounded-xl bg-primary px-6 py-3 text-sm font-bold text-green-400 shadow-lg transition hover:bg-primary-dark hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <Save size={16} />
          {submitLabel}
        </button>
      </div>
    </form>
  );
}
