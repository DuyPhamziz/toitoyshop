import { useState, useEffect } from "react";
import {
  Truck, CreditCard, Check, QrCode, ShoppingCart, Lock, Tag, X,
  Loader2, AlertCircle, Percent, Zap
} from "lucide-react";
import { useApp } from "../../../app/providers/useApp";
import { useNavigate } from "react-router-dom";
import { checkoutOrder } from "../../../api/orderApi";
import { validateVoucher } from "../../../features/admin/api/promotionApi";
import { getMyAddresses } from "../../../features/auth/api/profileApi";
import { formatCurrency } from "../../../shared/utils/formatters";
import Button from "../../../shared/components/UI/Button";
import Input from "../../../shared/components/UI/Input";
import AddressListSelector from "../../../shared/components/AddressListSelector";
import AddressSelector from "../../../shared/components/AddressSelector";

export default function CheckoutPage() {
  const { cart, user, clearCart, isLoggedIn } = useApp();
  const navigate = useNavigate();
  const [errors, setErrors] = useState({});

  // Addresses state
  const [addresses, setAddresses] = useState([]);
  const [addressesLoading, setAddressesLoading] = useState(true);
  const [selectedAddressId, setSelectedAddressId] = useState(null);

  const [shippingData, setShippingData] = useState({
    fullName: user?.name || user?.username || "",
    email: user?.email || "",
    phone: user?.phone || "",
    address: "",
    province: "",
    district: "",
    ward: "",
    note: "",
  });

  const [paymentMethod, setPaymentMethod] = useState("cod");
  const [agreeTerm, setAgreeTerm] = useState(false);
  const [loading, setLoading] = useState(false);

  // Voucher state
  const [voucherInput, setVoucherInput] = useState("");
  const [appliedVoucher, setAppliedVoucher] = useState(null);
  const [voucherLoading, setVoucherLoading] = useState(false);
  const [voucherError, setVoucherError] = useState("");

  // Load addresses
  useEffect(() => {
    if (!isLoggedIn) return;
    const loadAddresses = async () => {
      try {
        setAddressesLoading(true);
        const res = await getMyAddresses();
        const addrs = res?.data || [];
        setAddresses(addrs);
        // Auto-select default address
        const defaultAddr = addrs.find((a) => a.isDefault);
        if (defaultAddr) {
          setSelectedAddressId(defaultAddr.id);
          fillAddressForm(defaultAddr);
        }
      } catch {
        setAddresses([]);
      } finally {
        setAddressesLoading(false);
      }
    };
    loadAddresses();

    // Restore voucher applied from cart page
    try {
      const saved = sessionStorage.getItem("pendingVoucher");
      if (saved) {
        const voucher = JSON.parse(saved);
        if (voucher?.valid) {
          setAppliedVoucher(voucher);
          setVoucherInput(voucher.code || "");
        }
        sessionStorage.removeItem("pendingVoucher");
      }
    } catch {
      // Ignore malformed voucher state and continue without blocking checkout.
    }
  }, [isLoggedIn]); // eslint-disable-line

  // Fill address form from selected address
  const fillAddressForm = (addr) => {
    setShippingData((prev) => ({
      ...prev,
      fullName: prev.fullName || user?.name || user?.username || addr.recipientName || "",
      phone: prev.phone || user?.phone || addr.phone || "",
      email: prev.email || user?.email || "",
      province: addr.province || "",
      district: addr.district || "",
      ward: addr.ward || "",
      address: addr.street || "",
    }));
  };

  const handleAddressSelect = (addressId) => {
    setSelectedAddressId(addressId);
    const selectedAddr = addresses.find((a) => a.id === addressId);
    if (selectedAddr) {
      fillAddressForm(selectedAddr);
    }
  };

  const handleAddressChange = async () => {
    // Reload addresses when new address is added
    try {
      const res = await getMyAddresses();
      setAddresses(res?.data || []);
    } catch {
      // silent fail
    }
  };

  const subtotal = cart.reduce((total, item) => total + item.price * item.quantity, 0);
  const freeShipping = subtotal > 500000 || appliedVoucher?.type === "FREESHIP";
  const shipping = freeShipping ? 0 : 25000;
  // FREESHIP: discountAmount=25000 covers the shipping — don't subtract from subtotal
  const discount = (appliedVoucher?.type === "FREESHIP") ? 0 : (appliedVoucher?.discountAmount || 0);
  const total = Math.max(0, subtotal + shipping - discount);
  // savingsOnSubtotal is the discount amount applied to subtotal (already positive from backend)
  const savingsOnSubtotal = appliedVoucher?.savingsOnSubtotal ?? discount;

  const userId = user?.id || user?.userId || user?.u_id;

  const paymentMethods = [
    { id: "cod", label: "Tiền mặt (COD)", icon: Truck, description: "Thanh toán khi nhận hàng" },
  ];

  // Validation
  const validate = () => {
    const newErrors = {};
    if (!shippingData.fullName?.trim()) newErrors.fullName = "Vui lòng nhập họ tên";
    if (!shippingData.phone?.trim()) {
      newErrors.phone = "Vui lòng nhập số điện thoại";
    } else {
      const phoneDigits = shippingData.phone.replace(/\s/g, "");
      if (!/^0\d{9,10}$/.test(phoneDigits)) {
        newErrors.phone = "Số điện thoại không hợp lệ (phải gồm 10-11 chữ số, bắt đầu bằng 0)";
      }
    }
    if (shippingData.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(shippingData.email)) {
      newErrors.email = "Email không hợp lệ";
    }
    if (!shippingData.address?.trim()) newErrors.street = "Vui lòng nhập địa chỉ chi tiết";
    if (!shippingData.province) newErrors.province = "Vui lòng chọn tỉnh/thành";
    if (!shippingData.district) newErrors.district = "Vui lòng chọn quận/huyện";
    if (!shippingData.ward) newErrors.ward = "Vui lòng chọn phường/xã";
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  if (!isLoggedIn) {
    return (
      <div className="min-h-screen bg-surface-primary py-12">
        <div className="mx-auto max-w-lg px-4 text-center">
          <div className="rounded-2xl border border-border bg-white p-12 shadow-card">
            <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-surface-secondary">
              <ShoppingCart className="h-8 w-8 text-content-tertiary" />
            </div>
            <h2 className="mb-3 text-xl font-bold text-content-primary">Vui lòng đăng nhập</h2>
            <p className="mb-6 text-content-tertiary">Bạn cần đăng nhập để tiếp tục thanh toán</p>
            <Button onClick={() => navigate("/login")} className="w-full">
              Đăng nhập ngay
            </Button>
          </div>
        </div>
      </div>
    );
  }

  if (cart.length === 0) {
    return (
      <div className="min-h-screen bg-surface-primary py-12">
        <div className="mx-auto max-w-lg px-4 text-center">
          <div className="rounded-2xl border border-border bg-white p-12 shadow-card">
            <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-surface-secondary">
              <ShoppingCart className="h-8 w-8 text-content-tertiary" />
            </div>
            <h2 className="mb-3 text-xl font-bold text-content-primary">Giỏ hàng trống</h2>
            <p className="mb-6 text-content-tertiary">Hãy thêm sản phẩm vào giỏ hàng</p>
            <Button onClick={() => navigate("/products")} className="w-full">
              Tiếp tục mua sắm
            </Button>
          </div>
        </div>
      </div>
    );
  }

  // Voucher apply handler
  const applyVoucher = async () => {
    if (!voucherInput.trim()) return;
    setVoucherError("");
    setVoucherLoading(true);
    try {
      // interceptor unwraps response, so res is the ApiResponse: { success, message, data }
      const res = await validateVoucher(voucherInput.trim().toUpperCase(), subtotal);
      const data = res?.data;
      if (res?.success && data?.valid) {
        setAppliedVoucher(data);
        setVoucherError("");
      } else {
        setVoucherError(res?.message || "Mã voucher không hợp lệ");
      }
    } catch (err) {
      // Interceptor runs parseError → err is { message, status, code, details }
      const msg = err?.message || "Mã voucher không hợp lệ hoặc đã hết hạn";
      setVoucherError(msg);
    } finally {
      setVoucherLoading(false);
    }
  };

  const removeVoucher = () => {
    setAppliedVoucher(null);
    setVoucherInput("");
    setVoucherError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validate()) return;
    if (!agreeTerm) {
      setErrors({ ...errors, terms: "Vui lòng đồng ý với điều khoản" });
      return;
    }

    if (!userId) {
      setErrors({ ...errors, form: "Không tìm thấy thông tin người dùng" });
      return;
    }

    setLoading(true);

    try {
      const composedAddress = [
        shippingData.address,
        shippingData.ward,
        shippingData.district,
        shippingData.province,
      ].filter(Boolean).join(", ");

      const payload = {
        user_id: userId,
        shippingName: shippingData.fullName,
        shippingPhone: shippingData.phone.replace(/\s/g, ""),
        shippingAddress: composedAddress,
        paymentMethod: paymentMethod === "cod" ? "COD" : paymentMethod.toUpperCase(),
        note: shippingData.note,
        voucherCode: appliedVoucher?.code || null,
        totalAmount: total,
      };

      await checkoutOrder(payload);

      clearCart();
      navigate("/order-success");
    } catch (error) {
      const status = error?.response?.status;
      const errorData = error?.response?.data?.data; // field-level errors from @Valid
      const code = error?.response?.data?.message;

      // 422 / validation errors — merge field errors into form state
      if (status === 400 && errorData && typeof errorData === "object") {
        setErrors({ ...errors, ...errorData });
        return;
      }

      const messageByCode = {
        EMPTY_CART: "Giỏ hàng trống",
        OUT_OF_STOCK: "Một số sản phẩm không đủ tồn kho",
        INVALID_VARIANT: "Một số sản phẩm không còn khả dụng",
        PAYMENT_FAILED: "Thanh toán thất bại",
        ORDER_TOTAL_MISMATCH: "Giá trị đơn hàng không khớp. Vui lòng tải lại trang và thử lại.",
        "Validation failed": "Thông tin không hợp lệ. Vui lòng kiểm tra lại.",
      };
      setErrors({ ...errors, form: messageByCode[code] || "Đặt hàng thất bại. Vui lòng thử lại." });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-surface-primary py-8 md:py-12">
      <div className="mx-auto max-w-6xl px-4">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-content-primary md:text-3xl">
            Thanh toán
          </h1>
          <p className="mt-1 text-content-tertiary">
            Vui lòng điền đầy đủ thông tin để đặt hàng
          </p>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
            {/* Left Column - Form */}
            <div className="lg:col-span-2 space-y-6">
              {/* Shipping Info */}
              <div className="rounded-2xl border border-border bg-white p-6 shadow-card">
                <h2 className="mb-5 flex items-center gap-2 text-lg font-semibold text-content-primary">
                  <Truck className="text-primary" size={22} />
                  Thông tin giao hàng
                </h2>

                {/* Address selector — always shown so user can add new address */}
                <div className="mb-6 pb-6 border-b border-border">
                  <AddressListSelector
                    addresses={addresses}
                    selectedId={selectedAddressId}
                    onSelect={handleAddressSelect}
                    onAddressChange={handleAddressChange}
                    loading={addressesLoading}
                  />
                </div>

                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  <Input
                    label="Họ và tên"
                    placeholder="Nguyễn Văn A"
                    value={shippingData.fullName}
                    onChange={(e) =>
                      setShippingData({
                        ...shippingData,
                        fullName: e.target.value,
                      })
                    }
                    error={errors.fullName}
                    required
                  />
                  <Input
                    label="Số điện thoại"
                    placeholder="0123 456 789"
                    value={shippingData.phone}
                    onChange={(e) =>
                      setShippingData({
                        ...shippingData,
                        phone: e.target.value,
                      })
                    }
                    error={errors.phone}
                    required
                    inputMode="tel"
                  />
                </div>

                <div className="mt-4">
                  <Input
                    label="Email"
                    type="email"
                    placeholder="email@example.com"
                    value={shippingData.email}
                    onChange={(e) =>
                      setShippingData({
                        ...shippingData,
                        email: e.target.value,
                      })
                    }
                    error={errors.email}
                  />
                </div>

                {/* Province / District / Ward via cascading dropdowns */}
                <div className="mt-4">
                  <AddressSelector
                    value={shippingData}
                    onChange={(v) =>
                      setShippingData((prev) => ({ ...prev, ...v }))
                    }
                    errors={errors}
                    showStreet={false}
                  />
                </div>

                {/* Street address (separate from the cascading dropdowns above) */}
                <div className="mt-4">
                  <label className="mb-1.5 block text-sm font-medium text-content-primary">
                    Địa chỉ chi tiết <span className="text-brand-error">*</span>
                  </label>
                  <textarea
                    placeholder="Số nhà, đường,..."
                    value={shippingData.address}
                    onChange={(e) =>
                      setShippingData({
                        ...shippingData,
                        address: e.target.value,
                      })
                    }
                    rows={3}
                    className={`w-full rounded-xl border-2 bg-white px-4 py-3 text-content-primary placeholder:text-content-tertiary transition focus:outline-none focus:ring-2 focus:ring-primary/20 ${
                      errors.address
                        ? "border-brand-error"
                        : "border-border focus:border-primary"
                    }`}
                  />
                  {errors.address && (
                    <p className="mt-1 text-sm text-brand-error">
                      {errors.address}
                    </p>
                  )}
                </div>

                <div className="mt-4">
                  <label className="mb-1.5 block text-sm font-medium text-content-primary">
                    Ghi chú (tùy chọn)
                  </label>
                  <textarea
                    placeholder="Ghi chú cho đơn hàng..."
                    value={shippingData.note}
                    onChange={(e) =>
                      setShippingData({ ...shippingData, note: e.target.value })
                    }
                    rows={2}
                    className="w-full rounded-xl border-2 border-border bg-white px-4 py-3 text-content-primary placeholder:text-content-tertiary transition focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                  />
                </div>
              </div>

              {/* Payment Method */}
              <div className="rounded-2xl border border-border bg-white p-6 shadow-card">
                <h2 className="mb-5 flex items-center gap-2 text-lg font-semibold text-content-primary">
                  <CreditCard className="text-primary" size={22} />
                  Phương thức thanh toán
                </h2>

                <div className="space-y-3">
                  {paymentMethods.map((method) => (
                    <label
                      key={method.id}
                      className={`flex cursor-pointer items-center gap-4 rounded-xl border-2 p-4 transition ${
                        paymentMethod === method.id
                          ? "border-primary bg-primary/5"
                          : "border-border hover:border-primary/50"
                      }`}
                    >
                      <input
                        type="radio"
                        name="payment"
                        value={method.id}
                        checked={paymentMethod === method.id}
                        onChange={(e) => setPaymentMethod(e.target.value)}
                        className="h-5 w-5 text-primary"
                      />
                      <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-surface-secondary">
                        <method.icon className="text-primary" size={20} />
                      </div>
                      <div className="flex-1">
                        <p className="font-semibold text-content-primary">
                          {method.label}
                        </p>
                        <p className="text-sm text-content-tertiary">
                          {method.description}
                        </p>
                      </div>
                      {paymentMethod === method.id && (
                        <div className="flex h-6 w-6 items-center justify-center rounded-full bg-primary">
                          <Check className="h-4 w-4 text-white" size={16} />
                        </div>
                      )}
                    </label>
                  ))}
                </div>
              </div>

              {/* Terms */}
              <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-border bg-white p-4">
                <input
                  type="checkbox"
                  checked={agreeTerm}
                  onChange={(e) => setAgreeTerm(e.target.checked)}
                  className="mt-1 h-5 w-5 rounded text-primary"
                />
                <span className="text-sm text-content-secondary">
                  Tôi đồng ý với{" "}
                  <a
                    href="/terms"
                    className="font-medium text-primary hover:underline"
                  >
                    Điều khoản dịch vụ
                  </a>{" "}
                  và{" "}
                  <a
                    href="/privacy"
                    className="font-medium text-primary hover:underline"
                  >
                    Chính sách bảo mật
                  </a>
                </span>
              </label>
              {errors.terms && (
                <p className="text-sm text-brand-error">{errors.terms}</p>
              )}
              {errors.form && (
                <p className="text-sm text-brand-error">{errors.form}</p>
              )}
            </div>

            {/* Right Column - Summary */}
            <div className="lg:sticky lg:top-24 h-fit">
              <div className="rounded-2xl border border-border bg-white p-6 shadow-card">
                <h2 className="mb-5 text-lg font-semibold text-content-primary">
                  Tóm tắt đơn hàng
                </h2>

                {/* Cart Items */}
                <div className="mb-4 max-h-64 space-y-3 overflow-y-auto">
                  {cart.map((item) => (
                    <div
                      key={item.cartKey || item.variantId || item.id}
                      className="flex gap-3"
                    >
                      <div className="h-16 w-16 flex-shrink-0 overflow-hidden rounded-lg bg-surface-secondary">
                        {item.imageUrl && (
                          <img
                            src={item.imageUrl}
                            alt={item.name}
                            className="h-full w-full object-cover"
                          />
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="truncate text-sm font-medium text-content-primary">
                          {item.name}
                        </p>
                        <p className="text-sm text-content-tertiary">
                          SL: {item.quantity}
                        </p>
                      </div>
                      <p className="text-sm font-semibold text-content-primary">
                        {formatCurrency(item.price * item.quantity)}
                      </p>
                    </div>
                  ))}
                </div>

                {/* Totals */}
                <div className="space-y-3 border-t border-border pt-4">
                  <div className="flex justify-between text-sm">
                    <span className="text-content-secondary">Tạm tính:</span>
                    <span className="font-medium text-content-primary">
                      {formatCurrency(subtotal)}
                    </span>
                  </div>

                  {/* Voucher input */}
                  {appliedVoucher ? (
                    <div className="rounded-xl border border-emerald-200/60 bg-gradient-to-r from-emerald-50/80 to-teal-50/80 p-3">
                      {/* Header */}
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-2">
                          <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-500 text-white">
                            <Tag size={13} />
                          </div>
                          <div>
                            <div className="flex items-center gap-1.5">
                              <span className="text-xs font-bold uppercase tracking-widest text-emerald-700">
                                {appliedVoucher.code}
                              </span>
                              {appliedVoucher.type !== "FREESHIP" &&
                                appliedVoucher.discountPercent > 0 && (
                                  <span className="inline-flex items-center gap-0.5 rounded-full bg-rose-100 px-1.5 py-0.5 text-[10px] font-bold text-rose-600">
                                    <Percent size={8} />{" "}
                                    {appliedVoucher.discountPercent}%
                                  </span>
                                )}
                            </div>
                            <p className="text-[11px] text-emerald-600/80 mt-0.5 leading-tight">
                              {appliedVoucher.description}
                            </p>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={removeVoucher}
                          className="flex h-6 w-6 items-center justify-center rounded-full bg-emerald-100 text-emerald-600 hover:bg-red-50 hover:text-red-500 transition"
                          aria-label="Gỡ voucher"
                        >
                          <X size={11} />
                        </button>
                      </div>

                      {/* Savings breakdown */}
                      <div className="space-y-1.5 border-t border-emerald-200/50 pt-2">
                        {appliedVoucher.type === "FREESHIP" ? (
                          <div className="flex items-center gap-2 text-sm">
                            <Zap
                              size={13}
                              className="text-teal-500 flex-shrink-0"
                            />
                            <span className="text-teal-700 font-medium">
                              Miễn phí vận chuyển
                            </span>
                            <span className="ml-auto text-teal-600 text-xs font-semibold">
                              −{formatCurrency(appliedVoucher.discountAmount)}
                            </span>
                          </div>
                        ) : appliedVoucher.savingsOnSubtotal > 0 ? (
                          <div className="flex items-center gap-2 text-sm">
                            <span className="text-emerald-600">Tiết kiệm:</span>
                            <span className="ml-auto font-bold text-emerald-600 text-base">
                              −
                              {formatCurrency(appliedVoucher.savingsOnSubtotal)}
                            </span>
                          </div>
                        ) : null}
                        {appliedVoucher?.type !== "FREESHIP" &&
                          savingsOnSubtotal > 0 &&
                          appliedVoucher?.finalPrice > 0 &&
                          appliedVoucher?.finalPrice !== subtotal && (
                            <div className="flex items-center justify-between rounded-lg bg-white/70 px-2 py-1.5">
                              <span className="text-[12px] font-medium text-slate-600">
                                Giá sau giảm:
                              </span>
                              <span className="font-extrabold text-slate-800 text-base">
                                {formatCurrency(appliedVoucher.finalPrice)}
                              </span>
                            </div>
                          )}
                      </div>
                    </div>
                  ) : (
                    <div>
                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={voucherInput}
                          onChange={(e) => {
                            setVoucherInput(e.target.value.toUpperCase());
                            setVoucherError("");
                          }}
                          onKeyDown={(e) => e.key === "Enter" && applyVoucher()}
                          placeholder="Nhập mã voucher"
                          className="flex-1 rounded-xl border-2 border-gray-200 px-3 py-2 text-xs font-mono font-bold uppercase tracking-wider placeholder:font-normal placeholder:tracking-normal placeholder:text-gray-400 transition focus:border-primary focus:outline-none"
                        />
                        <button
                          type="button"
                          onClick={applyVoucher}
                          disabled={voucherLoading || !voucherInput.trim()}
                          className="flex text-blue-600 items-center gap-1 rounded-xl border-2 border-primary bg-primary px-3 py-2 text-xs font-semibold transition hover:bg-primary-dark disabled:opacity-50"
                        >
                          {voucherLoading ? (
                            <Loader2 size={12} className="animate-spin" />
                          ) : (
                            "Áp dụng"
                          )}
                        </button>
                      </div>
                      {voucherError && (
                        <p className="mt-1.5 flex items-center gap-1.5 text-xs text-red-500 font-medium">
                          <AlertCircle size={12} /> {voucherError}
                        </p>
                      )}
                    </div>
                  )}

                  <div className="flex justify-between text-sm">
                    <span className="text-content-secondary">Vận chuyển:</span>
                    <span className="font-medium text-content-primary">
                      {shipping === 0 ? "Miễn phí" : formatCurrency(shipping)}
                    </span>
                  </div>
                  {shipping > 0 && (
                    <p className="text-xs text-content-tertiary">
                      Miễn phí vận chuyển đơn từ 500K
                    </p>
                  )}
                  <div className="flex justify-between border-t border-border pt-3 text-lg">
                    <span className="font-semibold text-content-primary">
                      Tổng cộng:
                    </span>
                    <span className="font-bold text-primary">
                      {formatCurrency(total)}
                    </span>
                  </div>
                </div>

                {/* Submit Button */}
                <Button
                  type="submit"
                  loading={loading}
                  className="mt-6 w-full text-primary"
                  size="lg"
                >
                  <Lock className="mr-2 h-4 w-4" />
                  Đặt hàng ngay
                </Button>

                <p className="mt-4 text-center text-xs text-content-tertiary">
                  Bảo mật thanh toán. Dữ liệu của bạn được mã hóa.
                </p>
              </div>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
