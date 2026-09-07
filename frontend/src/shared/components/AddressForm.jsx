import { useState } from "react";
import { X, LoaderCircle, CheckCircle2 } from "lucide-react";
import AddressSelector from "./AddressSelector";
import { createAddress } from "../../features/auth/api/profileApi";

const EMPTY_FORM = {
  recipientName: "",
  phone: "",
  province: "",
  district: "",
  ward: "",
  street: "",
  zipCode: "",
  isDefault: false,
};

/**
 * AddressForm - Modal form để thêm/sửa địa chỉ
 * Props:
 *   - onClose: () => void
 *   - onSuccess: (newAddress) => void
 */
export default function AddressForm({ onClose, onSuccess }) {
  const [form, setForm] = useState({ ...EMPTY_FORM });
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  const validateForm = () => {
    const errs = {};
    if (!form.recipientName?.trim()) errs.recipientName = "Vui lòng nhập tên người nhận";
    if (!form.phone?.trim()) {
      errs.phone = "Vui lòng nhập SĐT";
    } else if (!/^0\d{9,10}$/.test(form.phone.replace(/\s/g, ""))) {
      errs.phone = "SĐT gồm 10-11 chữ số, bắt đầu bằng 0";
    }
    if (!form.province) errs.province = "Vui lòng chọn tỉnh/thành";
    if (!form.district) errs.district = "Vui lòng chọn quận/huyện";
    if (!form.ward) errs.ward = "Vui lòng chọn phường/xã";
    if (!form.street?.trim()) errs.street = "Vui lòng nhập địa chỉ chi tiết";
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async () => {
    if (!validateForm()) return;

    setSaving(true);
    try {
      const payload = {
        recipientName: form.recipientName.trim(),
        phone: form.phone.replace(/\s/g, ""),
        province: form.province,
        district: form.district,
        ward: form.ward,
        street: form.street.trim(),
        zipCode: form.zipCode?.trim() || null,
        isDefault: form.isDefault,
      };
      await createAddress(payload);
      onSuccess();
    } catch (err) {
      setErrors({ form: err?.response?.data?.message || "Lưu địa chỉ thất bại" });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex">
      <div className="flex-1 bg-black/40" onClick={onClose} />
      <div className="w-full max-w-lg bg-white shadow-2xl flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between border-b px-5 py-4">
          <h3 className="text-lg font-bold text-content-primary">Thêm địa chỉ mới</h3>
          <button
            onClick={onClose}
            disabled={saving}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 disabled:opacity-50"
          >
            <X size={20} />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {/* Recipient + Phone */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-bold text-content-primary">
                Người nhận <span className="text-red-500">*</span>
              </label>
              <input
                value={form.recipientName}
                onChange={(e) => setForm((p) => ({ ...p, recipientName: e.target.value }))}
                className={`w-full rounded-xl border bg-white px-3 py-2 text-sm ${
                  errors.recipientName ? "border-red-400" : "border-border"
                }`}
                placeholder="Họ tên"
                disabled={saving}
              />
              {errors.recipientName && (
                <p className="mt-0.5 text-xs text-red-500">{errors.recipientName}</p>
              )}
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-content-primary">
                SĐT <span className="text-red-500">*</span>
              </label>
              <input
                value={form.phone}
                onChange={(e) => setForm((p) => ({ ...p, phone: e.target.value }))}
                className={`w-full rounded-xl border bg-white px-3 py-2 text-sm ${
                  errors.phone ? "border-red-400" : "border-border"
                }`}
                placeholder="0912345678"
                disabled={saving}
              />
              {errors.phone && <p className="mt-0.5 text-xs text-red-500">{errors.phone}</p>}
            </div>
          </div>

          {/* Address selector */}
          <AddressSelector
            value={form}
            onChange={(v) => setForm((p) => ({ ...p, ...v }))}
            errors={errors}
            size="sm"
            showStreet={true}
            disabled={saving}
          />

          {/* Zip code */}
          <div>
            <label className="mb-1 block text-xs font-bold text-content-primary">
              Mã bưu điện
            </label>
            <input
              value={form.zipCode}
              onChange={(e) => setForm((p) => ({ ...p, zipCode: e.target.value }))}
              className="w-full rounded-xl border border-border bg-white px-3 py-2 text-sm disabled:opacity-50"
              placeholder="700000"
              disabled={saving}
            />
          </div>

          {/* Default checkbox */}
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={form.isDefault}
              onChange={(e) => setForm((p) => ({ ...p, isDefault: e.target.checked }))}
              disabled={saving}
              className="h-4 w-4 rounded text-primary disabled:opacity-50"
            />
            <span className="text-sm font-medium text-content-primary">Đặt làm địa chỉ mặc định</span>
          </label>

          {/* Form error */}
          {errors.form && (
            <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
              {errors.form}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex gap-3 border-t px-5 py-4">
          <button
            onClick={onClose}
            disabled={saving}
            className="flex-1 rounded-xl border border-slate-300 px-4 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50 disabled:opacity-50"
          >
            Hủy
          </button>
          <button
            onClick={handleSubmit}
            disabled={saving}
            className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-bold text-white disabled:opacity-60"
          >
            {saving ? (
              <>
                <LoaderCircle size={14} className="animate-spin" />
                Đang lưu…
              </>
            ) : (
              <>
                <CheckCircle2 size={14} />
                Lưu địa chỉ
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
