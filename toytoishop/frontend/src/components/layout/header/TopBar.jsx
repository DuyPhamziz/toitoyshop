import { Phone, ShieldCheck, Zap, Truck } from "lucide-react";
import { forwardRef } from "react";

const TopBar = forwardRef(function TopBar(_, ref) {
  return (
    <div
      ref={ref}
      className="relative z-50 overflow-hidden border-b border-gray-200 bg-blue-600"
    >
      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-1 px-4 py-2 text-xs sm:grid-cols-3 sm:gap-4 md:px-6">
        <div className="flex items-center justify-center gap-2 sm:justify-start">
          <Truck size={13} className="shrink-0 text-white" />
          <span className="font-semibold text-white">Miễn phí giao hàng đơn từ 299k</span>
        </div>
        <div className="flex items-center justify-center gap-2">
          <Zap size={13} className="shrink-0 text-yellow-300" />
          <span className="font-semibold text-white">Flash Sale 20:00 - 23:00 mỗi ngày</span>
        </div>
        <div className="flex items-center justify-center gap-2 sm:justify-end">
          <ShieldCheck size={13} className="shrink-0 text-white" />
          <Phone size={13} className="shrink-0 text-white" />
          <span className="font-semibold text-white">Hotline 1900 1234</span>
        </div>
      </div>
    </div>
  );
});

export default TopBar;
