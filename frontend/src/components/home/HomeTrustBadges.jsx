import React from 'react';
import { Truck, ShieldCheck, RotateCcw, Headphones } from 'lucide-react';

const PERKS = [
  {
    icon: Truck,
    title: 'Miễn phí vận chuyển',
    desc: 'Cho đơn hàng từ 500.000đ',
    color: 'from-blue-500 to-indigo-600',
    bgLight: 'bg-blue-50 text-blue-600 border-blue-100',
  },
  {
    icon: ShieldCheck,
    title: '100% Chính Hãng',
    desc: 'Nhập khẩu trực tiếp từ Nhật Bản',
    color: 'from-emerald-500 to-teal-600',
    bgLight: 'bg-emerald-50 text-emerald-600 border-emerald-100',
  },
  {
    icon: RotateCcw,
    title: 'Đổi trả miễn phí 7 ngày',
    desc: 'Nếu có lỗi từ nhà sản xuất',
    color: 'from-amber-500 to-orange-600',
    bgLight: 'bg-amber-50 text-amber-600 border-amber-100',
  },
  {
    icon: Headphones,
    title: 'Hỗ trợ Otaku 24/7',
    desc: 'Tư vấn nhiệt tình, ship hỏa tốc',
    color: 'from-purple-500 to-pink-600',
    bgLight: 'bg-purple-50 text-purple-600 border-purple-100',
  },
];

export default function HomeTrustBadges() {
  return (
    <section className="bg-white border-y border-slate-100 py-6 md:py-8 shadow-sm">
      <div className="mx-auto max-w-7xl px-4 md:px-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {PERKS.map((item, idx) => {
            const Icon = item.icon;
            return (
              <div
                key={idx}
                className="flex items-center gap-3.5 p-4 rounded-2xl bg-slate-50/70 hover:bg-white border border-slate-100 hover:border-slate-200 hover:shadow-md transition-all duration-300 group"
              >
                <div
                  className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border transition-transform duration-300 group-hover:scale-110 ${item.bgLight}`}
                >
                  <Icon size={24} />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-slate-800 tracking-tight group-hover:text-primary transition-colors">
                    {item.title}
                  </h4>
                  <p className="text-xs text-slate-500 mt-0.5">{item.desc}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

