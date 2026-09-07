import { ShoppingBag, CreditCard, Truck, Star, Shield, ArrowRight } from "lucide-react";
import FormLogin from "../components/FormLogin";
import { useNavigate } from "react-router-dom";

export default function Login() {
  const navigate = useNavigate();

  const benefits = [
    { icon: ShoppingBag, text: "Mua sắm dễ dàng" },
    { icon: CreditCard, text: "Thanh toán an toàn" },
    { icon: Truck, text: "Giao hàng nhanh chóng" },
    { icon: Star, text: "Ưu đãi độc quyền" },
  ];

  return (
    <div className="min-h-screen bg-gray-50 py-8 md:py-12">
      <div className="mx-auto max-w-7xl px-4">
        <div className="grid md:grid-cols-2 gap-8 items-center">
          {/* CỘT TRÁI: Branding & Intro */}
          <div className="hidden md:block">
            <div className="space-y-6">
              <div>
                <h1
                  onClick={() => navigate("/")}
                  className="mb-2 cursor-pointer text-5xl font-bold text-gray-900 hover:opacity-80"
                >
                  Toy<span className="text-blue-600">Toi</span>
                </h1>
                <p className="text-xl text-gray-600">Chào mừng quay trở lại!</p>
              </div>

              <p className="text-lg leading-relaxed text-gray-600">
                Đăng nhập để truy cập giỏ hàng, đơn hàng, và danh sách yêu thích của bạn.
              </p>

              {/* List Benefits */}
              <div className="space-y-4 pt-6">
                {benefits.map((item, idx) => (
                  <div key={idx} className="flex items-center gap-3 group">
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-100 transition-transform group-hover:scale-110">
                      <item.icon size={20} className="text-blue-600" />
                    </div>
                    <span className="font-medium text-gray-700">
                      {item.text}
                    </span>
                  </div>
                ))}
              </div>

              {/* Security Badge */}
              <div className="mt-12 flex gap-3 rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
                <Shield size={20} className="flex-shrink-0 text-green-600" />
                <div>
                  <p className="text-sm font-semibold text-gray-900">
                    Đăng nhập an toàn
                  </p>
                  <p className="mt-1 text-xs text-gray-500">
                    Kết nối được mã hóa SSL 256-bit
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* CỘT PHẢI: Form Login */}
          <div className="neo-panel rounded-2xl p-8 md:p-10">
            <h2 className="mb-2 text-3xl font-bold text-gray-900">Đăng nhập</h2>
            <p className="mb-8 text-gray-600">
              Nhập email và mật khẩu để tiếp tục
            </p>

            <FormLogin />

            {/* Social Login & Divider */}
            <div className="my-8 flex items-center gap-4">
              <div className="h-px flex-1 bg-gray-200" />
              <span className="text-sm text-gray-500">hoặc</span>
              <div className="h-px flex-1 bg-gray-200" />
            </div>

            {/* Register link */}
            <p className="mt-8 text-center text-gray-600">
              Chưa có tài khoản?{" "}
              <button
                onClick={() => navigate("/register")}
                className="font-semibold text-blue-600 hover:text-blue-700 hover:underline"
              >
                Đăng ký ngay <ArrowRight size={16} className="inline" />
              </button>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
