import { useState, useEffect } from "react";
import { ShoppingCart } from "lucide-react";
import { useApp } from "../../../app/providers/useApp";
import { useNavigate } from "react-router-dom";
import { checkoutOrder } from "../../../api/orderApi";
import { validateVoucher } from "../../../features/admin/api/promotionApi";
import { getMyAddresses } from "../../../features/auth/api/profileApi";
import Button from "../../../shared/components/UI/Button";

import CheckoutShippingAddress from "../components/checkout/CheckoutShippingAddress";
import CheckoutPaymentMethod from "../components/checkout/CheckoutPaymentMethod";
import CheckoutOrderSummary from "../components/checkout/CheckoutOrderSummary";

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

  useEffect(() => {
    if (!isLoggedIn) return;
    const loadAddresses = async () => {
      try {
        setAddressesLoading(true);
        const res = await getMyAddresses();
        const addrs = res?.data || [];
        setAddresses(addrs);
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
      // Ignore malformed voucher state
    }
  }, [isLoggedIn]); // eslint-disable-line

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
    if (selectedAddr) fillAddressForm(selectedAddr);
  };

  const handleAddressChange = async () => {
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
  const discount = appliedVoucher?.type === "FREESHIP" ? 0 : appliedVoucher?.discountAmount || 0;
  const total = Math.max(0, subtotal + shipping - discount);

  const userId = user?.id || user?.userId || user?.u_id;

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

  const applyVoucher = async () => {
    if (!voucherInput.trim()) return;
    setVoucherError("");
    setVoucherLoading(true);
    try {
      const res = await validateVoucher(voucherInput.trim().toUpperCase(), subtotal);
      const data = res?.data;
      if (res?.success && data?.valid) {
        setAppliedVoucher(data);
        setVoucherError("");
      } else {
        setVoucherError(res?.message || "Mã voucher không hợp lệ");
      }
    } catch (err) {
      setVoucherError(err?.message || "Mã voucher không hợp lệ hoặc đã hết hạn");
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
      const errorData = error?.response?.data?.data;
      const code = error?.response?.data?.message;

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

  return (
    <div className="min-h-screen bg-surface-primary py-8 md:py-12">
      <div className="mx-auto max-w-6xl px-4">
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-content-primary md:text-3xl">Thanh toán</h1>
          <p className="mt-1 text-content-tertiary">Vui lòng điền đầy đủ thông tin để đặt hàng</p>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
            <div className="lg:col-span-2 space-y-6">
              <CheckoutShippingAddress
                addresses={addresses}
                selectedAddressId={selectedAddressId}
                onSelectAddress={handleAddressSelect}
                onAddressChange={handleAddressChange}
                addressesLoading={addressesLoading}
                shippingData={shippingData}
                onShippingDataChange={(v) => setShippingData((prev) => ({ ...prev, ...v }))}
                errors={errors}
              />

              <CheckoutPaymentMethod
                paymentMethod={paymentMethod}
                onPaymentMethodChange={setPaymentMethod}
              />
            </div>

            <CheckoutOrderSummary
              cart={cart}
              subtotal={subtotal}
              freeShipping={freeShipping}
              shipping={shipping}
              discount={discount}
              total={total}
              voucherInput={voucherInput}
              onVoucherInputChange={setVoucherInput}
              appliedVoucher={appliedVoucher}
              voucherLoading={voucherLoading}
              voucherError={voucherError}
              onApplyVoucher={applyVoucher}
              onRemoveVoucher={removeVoucher}
              agreeTerm={agreeTerm}
              onAgreeTermChange={setAgreeTerm}
              loading={loading}
              errors={errors}
            />
          </div>
        </form>
      </div>
    </div>
  );
}
