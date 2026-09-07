import React from 'react';
import { TrendingUp, ArrowRight } from 'lucide-react';
import ProductCard from '../../features/products/components/ProductCard';

export default function HomeBestSellers({
  bestSellerProducts,
  products,
  loading,
  onAddToCart,
  onAddToWishlist,
  onQuickView
}) {
  const displayItems =
    bestSellerProducts.length === 0 && !loading
      ? products.slice(0, 4)
      : bestSellerProducts;

  return (
    <section className="py-12 md:py-16 bg-surface-secondary/30">
      <div className="mx-auto max-w-7xl px-4 md:px-6">
        <div className="mb-8 flex items-end justify-between">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-red-50 px-3 py-1 text-sm font-medium text-red-500">
              <TrendingUp size={14} />
              Top
            </span>
            <h2 className="mt-3 text-2xl font-bold text-content-primary md:text-3xl">
              Sản phẩm bán chạy
            </h2>
            <p className="mt-1 text-content-tertiary">
              Những sản phẩm được khách hàng yêu thích nhất
            </p>
          </div>
          <a
            href="/products"
            className="hidden items-center gap-1 text-sm font-medium text-primary hover:underline md:flex"
          >
            Xem tất cả
            <ArrowRight size={16} />
          </a>
        </div>

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {displayItems.map((product) => (
            <ProductCard
              key={product.id}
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
