import React from 'react';
import { Truck, Shield, RotateCcw, Headphones } from 'lucide-react';

export default function HomeTrustBadges() {
  return (
    <section className="border-b border-border bg-white">
      <div className="mx-auto max-w-7xl px-4 py-4 md:px-6">
        <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10">
              <Truck className="text-primary" size={20} />
            </div>
            <div>
              <p className="font-semibold text-content-primary text-sm">Miễn phí vận chuyển</p>
              <p className="text-xs text-content-tertiary">Đơn từ 500K</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-brand-success/10">
              <Shield className="text-brand-success" size={20} />
            </div>
            <div>
              <p className="font-semibold text-content-primary text-sm">Hàng chính hãng</p>
              <p className="text-xs text-content-tertiary">100% chính hãng</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-accent/10">
              <RotateCcw className="text-accent" size={20} />
            </div>
            <div>
              <p className="font-semibold text-content-primary text-sm">Đổi trả dễ dàng</p>
              <p className="text-xs text-content-tertiary">Trong 7 ngày</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-secondary/10">
              <Headphones className="text-secondary" size={20} />
            </div>
            <div>
              <p className="font-semibold text-content-primary text-sm">Hỗ trợ 24/7</p>
              <p className="text-xs text-content-tertiary">Luôn sẵn sàng</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
