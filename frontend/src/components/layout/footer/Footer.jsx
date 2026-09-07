import { Facebook, Heart, Instagram, Mail, MapPin, Phone, Shield, Send } from "lucide-react";
import { useNavigate } from "react-router-dom";

const exploreLinks = [
  { label: "Trang chủ", path: "/" },
  { label: "Cửa hàng", path: "/products" },
  { label: "Bộ sưu tập", path: "/collections" },
  { label: "Khuyến mãi", path: "/promotions" },
  { label: "Câu hỏi thường gặp", path: "/faq" },
];

const accountLinks = [
  { label: "Lịch sử đơn hàng", path: "/orders" },
  { label: "Yêu thích", path: "/favorites" },
  { label: "Chính sách bảo mật", path: "/privacy-policy" },
  { label: "Điều khoản sử dụng", path: "/terms" },
];

export default function Footer() {
  const navigate = useNavigate();

  const handleNavigate = (path) => {
    navigate(path);
    window.scrollTo(0, 0);
  };

  return (
    <footer className="mt-10 border-t border-gray-200 bg-white text-gray-600">
      {/* Top accent stripe */}
      <div className="h-1 bg-gradient-to-r from-blue-500 via-blue-400 to-cyan-400" />

      <div className="mx-auto max-w-7xl px-4 py-12 md:px-6 md:py-16">
        <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-4">
          {/* Brand column */}
          <div className="space-y-5">
            <div>
              <h2 className="text-2xl font-extrabold tracking-tight text-gray-900">
                Toy<span className="text-blue-600">Toi</span>
              </h2>
              <p className="mt-0.5 text-[11px] uppercase tracking-widest text-gray-400">Cửa hàng đồ chơi uy tín</p>
            </div>
            <p className="text-sm leading-relaxed text-gray-500">
              Không gian mua sắm đồ chơi và mô hình đa dạng dành cho cả gia đình và người sưu tập.
            </p>
            <ul className="space-y-2 text-sm">
              <li className="flex items-center gap-2.5">
                <Phone size={15} className="text-blue-600" />
                <span>+84 1900 1234</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail size={15} className="text-blue-600" />
                <span>contact@toytoishop.com</span>
              </li>
              <li className="flex items-start gap-2.5">
                <MapPin size={15} className="mt-0.5 text-blue-600" />
                <span>123 Nguyễn Huệ, TP. Hồ Chí Minh</span>
              </li>
            </ul>
          </div>

          {/* Explore */}
          <div>
            <h5 className="mb-5 text-xs font-bold uppercase tracking-wider text-gray-900">Khám phá</h5>
            <ul className="space-y-3 text-sm">
              {exploreLinks.map((item) => (
                <li key={item.path}>
                  <button
                    onClick={() => handleNavigate(item.path)}
                    className="text-gray-500 transition hover:text-blue-600"
                  >
                    {item.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Account */}
          <div>
            <h5 className="mb-5 text-xs font-bold uppercase tracking-wider text-gray-900">Tài khoản</h5>
            <ul className="space-y-3 text-sm">
              {accountLinks.map((item) => (
                <li key={item.path}>
                  <button
                    onClick={() => handleNavigate(item.path)}
                    className="text-gray-500 transition hover:text-blue-600"
                  >
                    {item.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Newsletter */}
          <div>
            <h5 className="mb-5 text-xs font-bold uppercase tracking-wider text-gray-900">Nhận thông tin</h5>
            <p className="mb-4 text-sm text-gray-500">Đăng ký nhận ưu đãi và sản phẩm mới mỗi tuần.</p>
            <div className="space-y-3">
              <input
                type="email"
                placeholder="Email của bạn"
                className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-2.5 text-sm text-gray-700 placeholder:text-gray-400 focus:border-blue-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-100 transition"
              />
              <button className="btn-primary w-full py-2.5 text-sm flex items-center justify-center gap-2">
                <Send size={14} /> Đăng ký
              </button>
            </div>
            <div className="mt-5 flex gap-3">
              {[
                { label: "Facebook", url: "https://facebook.com", icon: <Facebook size={18} /> },
                { label: "Instagram", url: "https://instagram.com", icon: <Instagram size={18} /> },
                { label: "Email", url: "mailto:contact@toytoishop.com", icon: <Mail size={18} /> },
              ].map((item) => (
                <a
                  key={item.label}
                  href={item.url}
                  target="_blank"
                  rel="noreferrer"
                  className="rounded-xl border border-gray-200 bg-gray-50 p-2.5 text-gray-500 transition hover:border-blue-300 hover:bg-blue-50 hover:text-blue-600"
                  title={item.label}
                >
                  {item.icon}
                </a>
              ))}
            </div>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-gray-100 pt-6 text-xs text-gray-400 md:flex-row">
          <p>
            © {new Date().getFullYear()}{" "}
            <span className="font-bold text-gray-700">ToyToi</span>. Made with{" "}
            <Heart className="ml-1 inline h-3.5 w-3.5 text-red-500" fill="currentColor" />
          </p>
          <div className="flex items-center gap-1.5 rounded-full border border-gray-200 bg-gray-50 px-3 py-1">
            <Shield size={12} className="text-green-600" />
            <span className="text-gray-600">Thanh toán bảo mật</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
