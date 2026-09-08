import React, { useState, useEffect, useMemo } from 'react';
import { Zap, ArrowRight, Clock, Flame } from 'lucide-react';
import ProductCard from '../../features/products/components/ProductCard';

export default function HomeFlashSale({
  products = [],
  loading = false,
  onAddToCart,
  onAddToWishlist,
  onQuickView,
}) {
  const [timeLeft, setTimeLeft] = useState({ hours: 4, minutes: 28, seconds: 45 });

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev.seconds > 0) {
          return { ...prev, seconds: prev.seconds - 1 };
        } else if (prev.minutes > 0) {
          return { ...prev, minutes: prev.minutes - 1, seconds: 59 };
        } else if (prev.hours > 0) {
          return { hours: prev.hours - 1, minutes: 59, seconds: 59 };
        } else {
          return { hours: 5, minutes: 59, seconds: 59 }; // Reset cycle
        }
      });
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  const flashItems = useMemo(() => {
    if (!products || products.length === 0) return [];
    // Prioritize items with discount, then slice 4
    return [...products]
      .sort((a, b) => {
        const discA = (a.price || 0) - (a.salePrice || a.currentPrice || a.price || 0);
        const discB = (b.price || 0) - (b.salePrice || b.currentPrice || b.price || 0);
        return discB - discA;
      })
      .slice(0, 4);
  }, [products]);

  if (!loading && flashItems.length === 0) return null;

  return (
    <section className="py-10 md:py-14 bg-gradient-to-b from-rose-50/60 via-amber-50/30 to-white relative overflow-hidden">
      {/* Background ambient shapes */}
      <div className="absolute top-0 right-10 w-72 h-72 bg-rose-200/30 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-10 w-80 h-80 bg-amber-200/20 rounded-full blur-3xl pointer-events-none" />

      <div className="mx-auto max-w-7xl px-4 md:px-6 relative z-10">
        {/* Header with Countdown */}
        <div className="mb-8 flex flex-col md:flex-row md:items-end md:justify-between gap-4 bg-white/90 p-5 md:p-6 rounded-3xl border border-rose-100 shadow-sm backdrop-blur-sm">
          <div className="flex flex-wrap items-center gap-3 sm:gap-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-tr from-rose-600 to-amber-500 text-white shadow-lg shadow-rose-500/20">
              <Zap size={26} className="animate-bounce" />
            </div>

            <div>
              <div className="flex items-center gap-2">
                <span className="inline-flex items-center gap-1 text-xs font-black uppercase tracking-wider text-rose-600 bg-rose-100/80 px-2.5 py-0.5 rounded-full">
                  <Flame size={12} className="fill-rose-600" /> Hot Deals
                </span>
                <span className="text-xs font-semibold text-slate-500">Giảm tới 30%</span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight mt-0.5">
                FLASH SALE GIÁ SỐC
              </h2>
            </div>
          </div>

          {/* Countdown timer & View All */}
          <div className="flex items-center justify-between md:justify-end gap-4">
            <div className="flex items-center gap-2 text-sm font-bold text-slate-700">
              <Clock size={16} className="text-rose-500 animate-pulse" />
              <span className="hidden sm:inline text-xs text-slate-500 font-medium">Kết thúc sau:</span>
              <div className="flex items-center gap-1.5 font-mono">
                <span className="bg-slate-900 text-white px-2.5 py-1.5 rounded-xl font-black text-sm shadow-inner">
                  {String(timeLeft.hours).padStart(2, '0')}
                </span>
                <span className="text-slate-900 font-bold">:</span>
                <span className="bg-slate-900 text-white px-2.5 py-1.5 rounded-xl font-black text-sm shadow-inner">
                  {String(timeLeft.minutes).padStart(2, '0')}
                </span>
                <span className="text-slate-900 font-bold">:</span>
                <span className="bg-rose-600 text-white px-2.5 py-1.5 rounded-xl font-black text-sm shadow-inner">
                  {String(timeLeft.seconds).padStart(2, '0')}
                </span>
              </div>
            </div>

            <a
              href="/products"
              className="inline-flex items-center gap-1 text-xs sm:text-sm font-bold text-rose-600 hover:text-rose-700 transition hover:underline"
            >
              Xem tất cả <ArrowRight size={15} />
            </a>
          </div>
        </div>

        {/* Product Grid */}
        {loading ? (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="h-96 rounded-2xl bg-slate-100 animate-pulse" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {flashItems.map((product) => (
              <ProductCard
                key={`flash-${product.id}`}
                product={product}
                onAddToCart={onAddToCart}
                onAddToWishlist={onAddToWishlist}
                onQuickView={onQuickView}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
