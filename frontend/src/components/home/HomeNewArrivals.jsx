import React from 'react';
import { Sparkles, ArrowRight } from 'lucide-react';
import ProductCard from '../../features/products/components/ProductCard';

export default function HomeNewArrivals({
  newArrivals,
  loading,
  onAddToCart,
  onAddToWishlist,
  onQuickView
}) {
  return (
    <section className="py-12 md:py-16">
      <div className="mx-auto max-w-7xl px-4 md:px-6">
        <div className="mb-8 flex items-end justify-between">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-3 py-1 text-sm font-medium text-primary">
              <Sparkles size={14} />
              Mới về
            </span>
            <h2 className="mt-3 text-2xl font-bold text-content-primary md:text-3xl">
              Sản phẩm mới
            </h2>
            <p className="mt-1 text-content-tertiary">
              Những sản phẩm mới nhất của cửa hàng
            </p>
          </div>
          <a
            href="/products"
            className="hidden items-center gap-1 text-sm font-medium text-primary transition hover:underline md:flex"
          >
            Xem tất cả
            <ArrowRight size={16} />
          </a>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="animate-pulse">
                <div className="aspect-square rounded-2xl bg-surface-secondary" />
                <div className="mt-4 h-4 w-3/4 rounded bg-surface-secondary" />
                <div className="mt-2 h-4 w-1/2 rounded bg-surface-secondary" />
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {newArrivals.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                onAddToCart={onAddToCart}
                onAddToWishlist={onAddToWishlist}
                onQuickView={onQuickView}
              />
            ))}
          </div>
        )}

        <div className="mt-8 text-center md:hidden">
          <a
            href="/products"
            className="inline-flex items-center gap-1 text-sm font-medium text-primary"
          >
            Xem tất cả sản phẩm
            <ArrowRight size={16} />
          </a>
        </div>
      </div>
    </section>
  );
}
