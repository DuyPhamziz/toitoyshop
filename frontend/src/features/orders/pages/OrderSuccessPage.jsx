import { CheckCircle2, ShoppingBag } from "lucide-react";
import { useNavigate } from "react-router-dom";

export default function OrderSuccessPage() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-gray-50 py-16">
      <div className="mx-auto max-w-2xl px-4">
        <div className="rounded-2xl bg-white p-10 text-center shadow-sm">
          <CheckCircle2 className="mx-auto mb-4 text-green-600" size={56} />
          <h1 className="mb-3 text-3xl font-bold text-gray-900">Đặt hàng thành công</h1>
          <p className="mb-8 text-gray-600">
            Cảm ơn bạn đã mua sắm tại ToyToiShop. Bạn có thể theo dõi trạng thái đơn hàng trong lịch sử mua hàng.
          </p>
          <div className="flex flex-col gap-3 sm:flex-row sm:justify-center">
            <button
              onClick={() => navigate("/purchase-history")}
              className="rounded-lg bg-amber-500 px-6 py-3 font-semibold text-white transition hover:bg-amber-600"
            >
              Xem lịch sử đơn
            </button>
            <button
              onClick={() => navigate("/products")}
              className="inline-flex items-center justify-center gap-2 rounded-lg border border-gray-300 px-6 py-3 font-semibold text-gray-700 transition hover:bg-gray-100"
            >
              <ShoppingBag size={18} /> Tiếp tục mua sắm
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
