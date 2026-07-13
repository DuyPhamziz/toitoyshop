import { useEffect, useState, useCallback, useRef } from "react";
import { Navigate } from "react-router-dom";
import { Save, UserRound, MapPin, Plus, Pencil, Trash2, Star, CheckCircle2, X, Loader2, Phone, Mail, Camera } from "lucide-react";
import { useApp } from "../../../app/providers/useApp";
import { API_BASE_URL } from "../../../app/axiosInstance";
import {
  getMyProfile,
  updateMyProfile,
  uploadAvatar,
  getMyAddresses,
  createAddress,
  updateAddress,
  deleteAddress,
  setDefaultAddress,
} from "../../../features/auth/api/profileApi";
import AddressSelector from "../../../shared/components/AddressSelector";
import { formatFullAddress } from "../../../shared/constants/vietnamDivisions";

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

export default function AccountProfile() {
  const { isLoggedIn, user, refreshUser } = useApp();

  // ─── Avatar ────────────────────────────────────────────────────────────────
  // resolveApiUrl: converts /api/users/images/abc.jpg → http://localhost:8080/api/users/images/abc.jpg
  // Must strip trailing /api from API_BASE_URL to avoid double /api/api/...
  const resolveApiUrl = (url) => {
    if (!url) return null;
    try {
      new URL(url);
      return url;
    } catch (e) {
      const baseOrigin = API_BASE_URL.replace(/\/api\/?$/, '');
      return url.startsWith('/') ? baseOrigin + url : baseOrigin + '/' + url;
    }
  };

  const [avatarUrl, setAvatarUrl] = useState(user?.avatar ? resolveApiUrl(user.avatar) : null);
  const [avatarLoading, setAvatarLoading] = useState(false);
  const [avatarMsg, setAvatarMsg] = useState({ type: "", text: "" });
  const fileInputRef = useRef(null);

  // ─── Profile ───────────────────────────────────────────────────────────────
  const [profileLoading, setProfileLoading] = useState(true);
  const [profileSaving, setProfileSaving] = useState(false);
  const [profileForm, setProfileForm] = useState({
    fullName: user?.name || "Nguyen Van A",
    email: user?.email || "user@example.com",
    phone: user?.phone || "0912345678",
  });
  const [profileMsg, setProfileMsg] = useState({ type: "", text: "" });

  // ─── Addresses ────────────────────────────────────────────────────────────
  const [addresses, setAddresses] = useState([]);
  const [addrLoading, setAddrLoading] = useState(true);
  const [addrActionLoading, setAddrActionLoading] = useState(null); // id đang xử lý
  const [addrDrawer, setAddrDrawer] = useState(null); // null=closed, obj=edit
  const [addrForm, setAddrForm] = useState({ ...EMPTY_FORM });
  const [addrErrors, setAddrErrors] = useState({});
  const [addrSaving, setAddrSaving] = useState(false);

  // ─── Delete confirm ──────────────────────────────────────────────────────
  const [deletingId, setDeletingId] = useState(null);

  // ─── Load profile ─────────────────────────────────────────────────────────
  useEffect(() => {
    if (!isLoggedIn) return;
    getMyProfile()
      .then((res) => {
        const d = res?.data || {};
        setProfileForm({
          fullName: d.fullName || user?.name || "Nguyen Van A",
          email: d.email || user?.email || "user@example.com",
          phone: d.phone || user?.phone || "0912345678",
        });
        if (d.avatar) setAvatarUrl(resolveApiUrl(d.avatar));
      })
      .catch(() => setProfileMsg({ type: "error", text: "Không tải được thông tin" }))
      .finally(() => setProfileLoading(false));
  }, [isLoggedIn, user?.avatar]); // eslint-disable-line

  // ─── Load addresses ───────────────────────────────────────────────────────
  const loadAddresses = useCallback(async () => {
    try {
      setAddrLoading(true);
      const res = await getMyAddresses();
      setAddresses(res?.data || []);
    } catch {
      setAddresses([]);
    } finally {
      setAddrLoading(false);
    }
  }, []);

  useEffect(() => {
    if (isLoggedIn) loadAddresses();
  }, [isLoggedIn, loadAddresses]);

  // ─── Profile save ─────────────────────────────────────────────────────────
  const saveProfile = async (e) => {
    e.preventDefault();
    if (!profileForm.fullName.trim()) {
      setProfileMsg({ type: "error", text: "Họ tên không được để trống" });
      return;
    }
    if (profileForm.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(profileForm.email.trim())) {
      setProfileMsg({ type: "error", text: "Email không hợp lệ" });
      return;
    }
    if (profileForm.phone && !/^0\d{9,10}$/.test(profileForm.phone.replace(/\s/g, ""))) {
      setProfileMsg({ type: "error", text: "Số điện thoại không hợp lệ (phải gồm 10-11 chữ số, bắt đầu bằng 0)" });
      return;
    }
    setProfileSaving(true);
    setProfileMsg({ type: "", text: "" });
    try {
      await updateMyProfile({
        fullName: profileForm.fullName.trim(),
        email: profileForm.email.trim() || null,
        phone: profileForm.phone.trim() || null,
      });
      setProfileMsg({ type: "success", text: "Cập nhật thông tin thành công!" });
      if (refreshUser) refreshUser();
    } catch (err) {
      setProfileMsg({ type: "error", text: err?.response?.data?.message || "Cập nhật thất bại" });
    } finally {
      setProfileSaving(false);
    }
  };

  // ─── Address helpers ─────────────────────────────────────────────────────
  const openCreate = () => {
    setAddrForm({ ...EMPTY_FORM });
    setAddrErrors({});
    setAddrDrawer({});
  };

  const openEdit = (addr) => {
    setAddrForm({
      recipientName: addr.recipientName || "",
      phone: addr.phone || "",
      province: addr.province || "",
      district: addr.district || "",
      ward: addr.ward || "",
      street: addr.street || "",
      zipCode: addr.zipCode || "",
      isDefault: addr.isDefault || false,
    });
    setAddrErrors({});
    setAddrDrawer(addr);
  };

  const closeDrawer = () => {
    setAddrDrawer(null);
    setAddrErrors({});
  };

  const validateAddrForm = () => {
    const errs = {};
    if (!addrForm.recipientName?.trim()) errs.recipientName = "Vui lòng nhập tên người nhận";
    if (!addrForm.phone?.trim()) {
      errs.phone = "Vui lòng nhập SĐT";
    } else if (!/^0\d{9,10}$/.test(addrForm.phone.replace(/\s/g, ""))) {
      errs.phone = "SĐT gồm 10-11 chữ số, bắt đầu bằng 0";
    }
    if (!addrForm.province) errs.province = "Vui lòng chọn tỉnh/thành";
    if (!addrForm.district) errs.district = "Vui lòng chọn quận/huyện";
    if (!addrForm.ward) errs.ward = "Vui lòng chọn phường/xã";
    if (!addrForm.street?.trim()) errs.street = "Vui lòng nhập địa chỉ chi tiết";
    setAddrErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleAddrSave = async () => {
    if (!validateAddrForm()) return;
    setAddrSaving(true);
    try {
      const payload = {
        recipientName: addrForm.recipientName.trim(),
        phone: addrForm.phone.replace(/\s/g, ""),
        province: addrForm.province,
        district: addrForm.district,
        ward: addrForm.ward,
        street: addrForm.street.trim(),
        zipCode: addrForm.zipCode?.trim() || null,
        isDefault: addrForm.isDefault,
      };
      if (addrDrawer?.id) {
        await updateAddress(addrDrawer.id, payload);
      } else {
        await createAddress(payload);
      }
      closeDrawer();
      await loadAddresses();
    } catch (err) {
      setAddrErrors({ form: err?.response?.data?.message || "Lưu địa chỉ thất bại" });
    } finally {
      setAddrSaving(false);
    }
  };

  const handleSetDefault = async (addrId) => {
    setAddrActionLoading(addrId);
    try {
      await setDefaultAddress(addrId);
      await loadAddresses();
    } catch {
      // silent fail
    } finally {
      setAddrActionLoading(null);
    }
  };

  const handleDelete = async (addrId) => {
    setDeletingId(addrId);
    try {
      await deleteAddress(addrId);
      await loadAddresses();
    } catch {
      // silent fail
    } finally {
      setDeletingId(null);
    }
  };

  // ─── Avatar upload ────────────────────────────────────────────────────────
  const handleAvatarSelect = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file type
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      setAvatarMsg({ type: 'error', text: 'Chỉ hỗ trợ JPG, PNG, WebP' });
      return;
    }

    // Validate file size (5MB)
    if (file.size > 5 * 1024 * 1024) {
      setAvatarMsg({ type: 'error', text: 'Kích thước ảnh tối đa 5MB' });
      return;
    }

    uploadAvatarFile(file);
  };

  const uploadAvatarFile = async (file) => {
    const userId = user?.id || user?.userId || user?.u_id;
    if (!userId) {
      setAvatarMsg({ type: 'error', text: 'Không tìm thấy ID người dùng' });
      return;
    }

    setAvatarLoading(true);
    setAvatarMsg({ type: '', text: '' });
    try {
      const res = await uploadAvatar(userId, file);
      const newAvatarUrl = res?.data?.avatar || res?.avatar;
      if (newAvatarUrl) {
        setAvatarUrl(resolveApiUrl(newAvatarUrl));
        setAvatarMsg({ type: 'success', text: 'Tải ảnh đại diện thành công!' });
        if (refreshUser) refreshUser();
      }
    } catch (err) {
      setAvatarMsg({ type: 'error', text: err?.response?.data?.message || 'Tải ảnh thất bại' });
    } finally {
      setAvatarLoading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  if (!isLoggedIn) {
    return <Navigate to="/login" replace />;
  }

  return (
    <div className="min-h-screen bg-surface-primary py-10">
      <div className="mx-auto max-w-3xl px-4 space-y-6">

        {/* ── Avatar section ──────────────────────────────────────────────── */}
        <div className="rounded-2xl border border-border bg-white p-6 shadow-card md:p-8">
          <div className="mb-6 flex items-center gap-3">
            <div className="rounded-xl bg-primary/10 p-2 text-primary">
              <Camera size={20} />
            </div>
            <div>
              <h2 className="text-xl font-bold text-content-primary">Ảnh đại diện</h2>
              <p className="text-sm text-content-tertiary">Tải ảnh JPG, PNG hoặc WebP (max 5MB)</p>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-center gap-6">
            {/* Avatar display */}
            <div className="relative">
              {avatarUrl ? (
                <img
                  src={avatarUrl}
                  alt="Avatar"
                  className="h-32 w-32 rounded-2xl border-4 border-primary/10 object-cover shadow-md"
                />
              ) : (
                <div className="h-32 w-32 rounded-2xl border-4 border-slate-200 bg-slate-100 flex items-center justify-center">
                  <UserRound size={48} className="text-slate-400" />
                </div>
              )}
              {avatarLoading && (
                <div className="absolute inset-0 rounded-2xl bg-black/30 flex items-center justify-center">
                  <Loader2 size={24} className="text-white animate-spin" />
                </div>
              )}
            </div>

            {/* Upload area */}
            <div className="flex-1">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handleAvatarSelect}
                disabled={avatarLoading}
                className="hidden"
              />
              <button
                onClick={() => fileInputRef.current?.click()}
                disabled={avatarLoading}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl border-2 border-dashed border-primary bg-primary/5 px-6 py-3 font-semibold text-primary transition hover:bg-primary/10 disabled:opacity-60"
              >
                {avatarLoading ? (
                  <>
                    <Loader2 size={18} className="animate-spin" />
                    Đang tải…
                  </>
                ) : (
                  <>
                    <Camera size={18} />
                    Chọn ảnh
                  </>
                )}
              </button>
              <p className="mt-2 text-xs text-content-tertiary">PNG, JPG hoặc WebP - Tối đa 5MB</p>
              {avatarMsg.text && (
                <div className={`mt-3 rounded-xl px-4 py-2 text-sm font-medium ${
                  avatarMsg.type === 'success' ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-700'
                }`}>
                  {avatarMsg.text}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* ── Profile section ──────────────────────────────────────────────── */}
        <div className="rounded-2xl border border-border bg-white p-6 shadow-card md:p-8">
          <div className="mb-6 flex items-center gap-3">
            <div className="rounded-xl bg-primary/10 p-2 text-primary">
              <UserRound size={20} />
            </div>
            <div>
              <h2 className="text-xl font-bold text-content-primary">Thông tin tài khoản</h2>
              <p className="text-sm text-content-tertiary">Họ tên, email và số điện thoại</p>
            </div>
          </div>

          {profileLoading ? (
            <div className="py-8 text-center text-content-tertiary">Đang tải…</div>
          ) : (
            <form onSubmit={saveProfile} className="space-y-4">
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div>
                  <label className="mb-1 block text-sm font-semibold text-content-primary">Họ tên</label>
                  <input
                    value={profileForm.fullName}
                    onChange={(e) => setProfileForm((p) => ({ ...p, fullName: e.target.value }))}
                    className="w-full rounded-xl border border-border bg-white px-4 py-2.5"
                    placeholder="Nguyen Van A"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-sm font-semibold text-content-primary">Số điện thoại</label>
                  <input
                    value={profileForm.phone}
                    onChange={(e) => setProfileForm((p) => ({ ...p, phone: e.target.value }))}
                    className="w-full rounded-xl border border-border bg-white px-4 py-2.5"
                    placeholder="0912345678"
                  />
                </div>
              </div>
              <div>
                <label className="mb-1 block text-sm font-semibold text-content-primary">Email</label>
                <input
                  type="email"
                  value={profileForm.email}
                  onChange={(e) => setProfileForm((p) => ({ ...p, email: e.target.value }))}
                  className="w-full rounded-xl border border-border bg-white px-4 py-2.5"
                  placeholder="email@example.com"
                />
              </div>

              {profileMsg.text && (
                <div className={`rounded-xl px-4 py-3 text-sm font-medium ${
                  profileMsg.type === "success" ? "bg-emerald-50 text-emerald-700" : "bg-red-50 text-red-700"
                }`}>
                  {profileMsg.text}
                </div>
              )}

              <button
                type="submit"
                disabled={profileSaving}
                className="inline-flex items-center gap-2 rounded-xl bg-blue-600 hover:bg-blue-700 px-5 py-2.5 font-semibold text-white disabled:opacity-60"
              >
                {profileSaving ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}
                {profileSaving ? "Đang lưu…" : "Lưu thông tin"}
              </button>
            </form>
          )}
        </div>

        {/* ── Addresses section ─────────────────────────────────────────── */}
        <div className="rounded-2xl border border-border bg-white p-6 shadow-card md:p-8">
          <div className="mb-5 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-primary/10 p-2 text-primary">
                <MapPin size={20} />
              </div>
              <div>
                <h2 className="text-xl font-bold text-content-primary">Địa chỉ giao hàng</h2>
                <p className="text-sm text-content-tertiary">
                  {addrLoading ? "…" : `${addresses.length} địa chỉ đã lưu`}
                </p>
              </div>
            </div>
            <button
              onClick={openCreate}
              className="inline-flex items-center gap-2 rounded-xl bg-blue-600 hover:bg-blue-700 px-4 py-2 text-sm font-semibold text-white shadow-sm transition"
            >
              <Plus size={15} />
              Thêm địa chỉ
            </button>
          </div>

          {addrLoading ? (
            <div className="py-8 flex items-center justify-center gap-3 text-content-tertiary">
              <Loader2 size={20} className="animate-spin" /> Đang tải địa chỉ…
            </div>
          ) : addresses.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-200 py-12 text-center">
              <MapPin size={40} className="mb-3 text-slate-300" />
              <p className="text-content-tertiary">Chưa có địa chỉ nào</p>
              <p className="mt-1 text-xs text-slate-400">Lưu địa chỉ để đặt hàng nhanh hơn</p>
              <button onClick={openCreate} className="mt-4 rounded-xl bg-blue-600 hover:bg-blue-700 px-4 py-2 text-sm font-semibold text-white">
                Thêm địa chỉ đầu tiên
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {addresses.map((addr) => (
                <div
                  key={addr.id}
                  className={`group relative flex gap-4 rounded-xl border p-4 transition ${
                    addr.isDefault
                      ? "border-primary bg-primary/5"
                      : "border-border hover:border-primary/50"
                  }`}
                >
                  {/* Default badge */}
                  {addr.isDefault && (
                    <span className="absolute -top-2.5 left-4 inline-flex items-center gap-1 rounded-full bg-blue-600 px-2 py-0.5 text-xs font-bold text-white shadow-sm">
                      <Star size={10} />
                      Mặc định
                    </span>
                  )}

                  {/* Info */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <p className="font-bold text-content-primary truncate">
                        {addr.recipientName || user?.name || "—"}
                      </p>
                      {addr.phone && (
                        <span className="flex items-center gap-1 text-sm text-content-tertiary">
                          <Phone size={11} />
                          {addr.phone}
                        </span>
                      )}
                    </div>
                    <p className="text-sm text-content-tertiary">
                      {formatFullAddress(addr.province, addr.district, addr.ward, addr.street)}
                    </p>
                  </div>

                  {/* Actions */}
                  <div className="flex flex-col gap-1.5 items-end flex-shrink-0">
                    {!addr.isDefault && (
                      <button
                        onClick={() => handleSetDefault(addr.id)}
                        disabled={addrActionLoading === addr.id}
                        className="flex items-center gap-1 rounded-lg border border-amber-200 bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-700 transition hover:bg-amber-100 disabled:opacity-50"
                      >
                        {addrActionLoading === addr.id ? (
                          <Loader2 size={10} className="animate-spin" />
                        ) : (
                          <Star size={10} />
                        )}
                        Đặt mặc định
                      </button>
                    )}
                    <button
                      onClick={() => openEdit(addr)}
                      className="flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-semibold text-slate-600 transition hover:bg-slate-50"
                    >
                      <Pencil size={10} />
                      Sửa
                    </button>
                    <button
                      onClick={() => handleDelete(addr.id)}
                      disabled={deletingId === addr.id}
                      className="flex items-center gap-1 rounded-lg border border-red-200 px-2.5 py-1 text-xs font-semibold text-red-600 transition hover:bg-red-50 disabled:opacity-50"
                    >
                      {deletingId === addr.id ? (
                        <Loader2 size={10} className="animate-spin" />
                      ) : (
                        <Trash2 size={10} />
                      )}
                      Xóa
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* ── Address drawer ─────────────────────────────────────────────── */}
      {addrDrawer !== null && (
        <div className="fixed inset-0 z-50 flex">
          <div className="flex-1 bg-black/40" onClick={closeDrawer} />
          <div className="w-full max-w-lg bg-white shadow-2xl flex flex-col overflow-hidden">
            {/* Header */}
            <div className="flex items-center justify-between border-b px-5 py-4">
              <h3 className="text-lg font-black text-content-primary">
                {addrDrawer?.id ? "Sửa địa chỉ" : "Thêm địa chỉ mới"}
              </h3>
              <button onClick={closeDrawer} className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600">
                <X size={20} />
              </button>
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto p-5 space-y-4">
              {/* Recipient name + phone */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-bold text-content-primary">
                    Người nhận <span className="text-red-500">*</span>
                  </label>
                  <input
                    value={addrForm.recipientName}
                    onChange={(e) => setAddrForm((p) => ({ ...p, recipientName: e.target.value }))}
                    className={`w-full rounded-xl border bg-white px-3 py-2 text-sm ${addrErrors.recipientName ? "border-red-400" : "border-border"}`}
                    placeholder="Nguyen Van A"
                  />
                  {addrErrors.recipientName && <p className="mt-0.5 text-xs text-red-500">{addrErrors.recipientName}</p>}
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold text-content-primary">
                    SĐT <span className="text-red-500">*</span>
                  </label>
                  <input
                    value={addrForm.phone}
                    onChange={(e) => setAddrForm((p) => ({ ...p, phone: e.target.value }))}
                    className={`w-full rounded-xl border bg-white px-3 py-2 text-sm ${addrErrors.phone ? "border-red-400" : "border-border"}`}
                    placeholder="0912345678"
                  />
                  {addrErrors.phone && <p className="mt-0.5 text-xs text-red-500">{addrErrors.phone}</p>}
                </div>
              </div>

              {/* Address selector */}
              <AddressSelector
                value={addrForm}
                onChange={(v) => setAddrForm((p) => ({ ...p, ...v }))}
                errors={addrErrors}
                size="sm"
              />

              {/* Zip code */}
              <div>
                <label className="mb-1 block text-xs font-bold text-content-primary">Mã bưu điện</label>
                <input
                  value={addrForm.zipCode}
                  onChange={(e) => setAddrForm((p) => ({ ...p, zipCode: e.target.value }))}
                  className="w-full rounded-xl border border-border bg-white px-3 py-2 text-sm"
                  placeholder="700000"
                />
              </div>

              {/* Default checkbox */}
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={addrForm.isDefault}
                  onChange={(e) => setAddrForm((p) => ({ ...p, isDefault: e.target.checked }))}
                  className="h-4 w-4 rounded text-primary"
                />
                <span className="text-sm font-medium text-content-primary">Đặt làm địa chỉ mặc định</span>
              </label>

              {/* Form error */}
              {addrErrors.form && (
                <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                  {addrErrors.form}
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="flex gap-3 border-t px-5 py-4">
              <button
                onClick={closeDrawer}
                className="flex-1 rounded-xl border border-slate-300 px-4 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50"
              >
                Hủy
              </button>
              <button
                onClick={handleAddrSave}
                disabled={addrSaving}
                className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 hover:bg-blue-700 px-4 py-2.5 text-sm font-bold text-white disabled:opacity-60"
              >
                {addrSaving ? <><Loader2 size={14} className="animate-spin" /> Đang lưu…</> : <><CheckCircle2 size={14} /> Lưu địa chỉ</>}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
