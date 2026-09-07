import React from 'react';
import { Sparkles, ArrowRight, Loader2 } from 'lucide-react';
import ProductCard from '../../features/products/components/ProductCard';

export default function HomePersonalizedFeed({
  recommended,
  loading,
  onAddToCart,
  onAddToWishlist,
  onQuickView
}) {
  if (loading) {
    return (
      <section className="py-12 md:py-16 bg-white">
        <div className="mx-auto max-w-7xl px-4 md:px-6">
          <div className="mb-8 flex items-end justify-between">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-indigo-500/10 via-purple-500/10 to-pink-500/10 px-3 py-1 text-sm font-semibold text-indigo-600 border border-indigo-100">
                <Sparkles size={14} className="text-indigo-500 animate-pulse" />
                Cá nhân hóa AI
              </span>
              <h2 className="mt-3 text-2xl font-bold text-content-primary md:text-3xl">
                Dành riêng cho bạn
              </h2>
              <p className="mt-1 text-content-tertiary">
                Gợi ý thông minh dựa trên sở thích và hành vi của bạn
              </p>
            </div>
          </div>
          <div className="flex items-center justify-center py-16">
            <Loader2 className="animate-spin text-indigo-600" size={32} />
            <span className="ml-3 text-content-tertiary text-sm">Đang tải sản phẩm phù hợp...</span>
          </div>
        </div>
      </section>
    );
  }

  if (!recommended || recommended.length === 0) {
    return null;
  }

  return (
    <section className="py-12 md:py-16 bg-white">
      <div className="mx-auto max-w-7xl px-4 md:px-6">
        <div className="mb-8 flex items-end justify-between">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-indigo-500/10 via-purple-500/10 to-pink-500/10 px-3 py-1 text-sm font-semibold text-indigo-600 border border-indigo-100">
              <Sparkles size={14} className="text-indigo-500 animate-pulse" />
              Cá nhân hóa AI
            </span>
            <h2 className="mt-3 text-2xl font-bold text-content-primary md:text-3xl">
              Dành riêng cho bạn
            </h2>
            <p className="mt-1 text-content-tertiary">
              Gợi ý thông minh dựa trên sở thích và hành vi của bạn
            </p>
          </div>
          <a
            href="/products"
            className="hidden items-center gap-1 text-sm font-medium text-indigo-600 transition hover:underline md:flex"
          >
            Xem tất cả
            <ArrowRight size={16} />
          </a>
        </div>

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {recommended.map((product) => (
            <ProductCard
              key={`rec-${product.id}`}
              product={product}
              onAddToCart={onAddToCart}
              onAddToWishlist={onAddToWishlist}
              onQuickView={onQuickView}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
