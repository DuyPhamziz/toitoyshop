import { Phone, ShieldCheck, Zap, Truck } from "lucide-react";
import { forwardRef } from "react";

const TopBar = forwardRef(function TopBar(_, ref) {
  return (
    <div
      ref={ref}
      className="relative z-50 bg-slate-900 text-white text-xs border-b border-slate-800"
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-2 md:px-6">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-1.5 font-medium">
            <Truck size={13} className="text-blue-400 shrink-0" />
            <span>Miễn phí giao hàng đơn từ 299k</span>
          </div>
          <span className="hidden sm:inline text-slate-700">|</span>
          <div className="hidden sm:flex items-center gap-1.5 font-medium">
            <Zap size={13} className="text-amber-400 shrink-0" />
            <span>Flash Sale 20:00 - 23:00 mỗi ngày</span>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <a href="/faq" className="hidden md:inline hover:text-blue-400 transition font-medium">
            Câu hỏi thường gặp
          </a>
          <span className="hidden md:inline text-slate-700">|</span>
          <div className="flex items-center gap-1.5 font-semibold text-amber-300">
            <Phone size={12} className="shrink-0" />
            <span>Hotline: 1900 1234</span>
          </div>
        </div>
      </div>
    </div>
  );
});

export default TopBar;
