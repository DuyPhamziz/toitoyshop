import React from 'react';
import { Sparkles, ArrowRight } from 'lucide-react';
import ProductCard from '../../features/products/components/ProductCard';

export default function HomeNewArrivals({
  newArrivals = [],
  loading = false,
  onAddToCart,
  onAddToWishlist,
  onQuickView,
}) {
  return (
    <section className="py-12 md:py-16 bg-slate-50/50">
      <div className="mx-auto max-w-7xl px-4 md:px-6">
        <div className="mb-8 flex items-end justify-between">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-3 py-1 text-xs font-black uppercase tracking-wider text-blue-600 border border-blue-100">
              <Sparkles size={14} className="text-blue-500" /> Hàng mới về
            </span>
            <h2 className="mt-2 text-2xl font-black text-slate-900 md:text-3xl tracking-tight">
              Sản Phẩm Mới Nhất
            </h2>
            <p className="mt-1 text-xs sm:text-sm text-slate-500">
              Cập nhật liên tục các siêu phẩm figure, nendoroid và manga vừa cập bến
            </p>
          </div>
          <a
            href="/products"
            className="hidden items-center gap-1 text-xs sm:text-sm font-bold text-blue-600 hover:text-blue-700 hover:underline md:flex"
          >
            Xem tất cả <ArrowRight size={15} />
          </a>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="h-96 rounded-2xl bg-slate-100 animate-pulse" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {newArrivals.map((product) => (
              <ProductCard
                key={`new-${product.id}`}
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
            className="inline-flex items-center gap-1.5 px-6 py-2.5 rounded-full bg-white border border-slate-200 text-xs font-bold text-blue-600 shadow-sm"
          >
            Xem tất cả sản phẩm mới <ArrowRight size={14} />
          </a>
        </div>
      </div>
    </section>
  );
}
