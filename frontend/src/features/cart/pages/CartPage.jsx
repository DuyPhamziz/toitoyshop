import { useState } from "react";
import { motion } from "framer-motion";
import { ShoppingBag, ArrowRight } from "lucide-react";
import { useNavigate } from "react-router-dom";
import CartItems from "../components/CartItems";
import CartSummary from "../components/CartSummary";
import CartRecommendations from "../components/CartRecommendations";
import { useCart } from "../hooks/useCart";
import { validateVoucher } from "../../admin/api/promotionApi";

export default function CartPage() {
  const navigate = useNavigate();
  const { cart, isLoggedIn, removeFromCart, updateCartQuantity, subtotal, shippingCost } = useCart();
  const [promoCode, setPromoCode] = useState("");
  const [appliedVoucher, setAppliedVoucher] = useState(null);
  const [promoLoading, setPromoLoading] = useState(false);
  const [promoError, setPromoError] = useState("");

  const savingsAmount = appliedVoucher?.savingsOnSubtotal ?? (appliedVoucher?.discountAmount ?? 0);

  const applyPromoCode = async () => {
    if (!promoCode.trim()) return;
    setPromoError("");
    setPromoLoading(true);
    try {
      const res = await validateVoucher(promoCode.trim().toUpperCase(), subtotal);
      if (res?.success && res?.data?.valid) {
        setAppliedVoucher(res.data);
        setPromoError("");
      } else {
        setPromoError(res?.message || "Mã voucher không hợp lệ");
      }
    } catch (err) {
      const msg = err?.message || "Mã voucher không hợp lệ hoặc đã hết hạn";
      setPromoError(msg);
    } finally {
      setPromoLoading(false);
    }
  };

  const removeVoucher = () => {
    setAppliedVoucher(null);
    setPromoCode("");
    setPromoError("");
  };

  if (!isLoggedIn) {
    return (
      <div className="min-h-screen bg-gray-50 py-12">
        <div className="mx-auto max-w-4xl px-4 text-center">
          <div className="neo-panel rounded-2xl p-12">
            <ShoppingBag size={64} className="mx-auto mb-6 text-gray-300" />
            <h2 className="mb-4 text-2xl font-bold text-gray-900">Vui lòng đăng nhập</h2>
            <p className="mb-8 text-gray-600">Bạn cần đăng nhập để xem giỏ hàng.</p>
            <button onClick={() => navigate("/login")} className="btn-primary px-8 py-3">
              Đăng nhập
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (cart.length === 0) {
    return (
      <div className="min-h-screen bg-gray-50 py-12">
        <div className="mx-auto max-w-4xl px-4 text-center">
          <div className="neo-panel rounded-2xl p-12">
            <ShoppingBag size={64} className="mx-auto mb-6 text-gray-300" />
            <h2 className="mb-4 text-2xl font-bold text-gray-900">Giỏ hàng trống</h2>
            <p className="mb-8 text-gray-600">Hãy thêm sản phẩm vào giỏ để tiếp tục mua sắm.</p>
            <button onClick={() => navigate("/products")} className="btn-primary px-8 py-3 flex items-center justify-center gap-2 mx-auto">
              Tiếp tục mua sắm <ArrowRight size={18} />
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-10">
      <div className="mx-auto max-w-7xl px-4">
        <motion.h1
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="mb-8 text-3xl font-extrabold text-gray-900"
        >
          Giỏ hàng của bạn
        </motion.h1>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
          <CartItems
            cart={cart}
            onDecrease={(item) => updateCartQuantity(item.cartKey, Math.max(1, item.quantity - 1))}
            onIncrease={(item) => updateCartQuantity(item.cartKey, Math.min(item.quantity + 1, item.stockQuantity || item.quantity + 1))}
            onRemove={removeFromCart}
          />

          <div>
            <CartSummary
              subtotal={subtotal}
              shippingCost={shippingCost}
              appliedVoucher={appliedVoucher}
              savingsAmount={savingsAmount}
              total={subtotal + shippingCost}
              promoCode={promoCode}
              onPromoChange={setPromoCode}
              onApplyPromo={applyPromoCode}
              promoLoading={promoLoading}
              promoError={promoError}
              onRemoveVoucher={removeVoucher}
              onCheckout={() => {
                if (appliedVoucher) {
                  sessionStorage.setItem("pendingVoucher", JSON.stringify(appliedVoucher));
                }
                navigate("/checkout");
              }}
            />
          </div>
        </div>

        {/* Cart Recommendations - based on products in cart */}
        <div className="mt-4">
          <CartRecommendations
            cartProductIds={cart.map((item) => item.productId || item.id).filter(Boolean)}
          />
        </div>
      </div>
    </div>
  );
}
