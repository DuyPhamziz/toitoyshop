import React, { useState } from 'react';
import { Star, Heart, MessageSquare, CheckCircle2, ArrowRight } from 'lucide-react';
import ProductCard from '../../features/products/components/ProductCard';

export default function HomeCommunitySection({
  topRatedProducts = [],
  mostLikedProducts = [],
  products = [],
  onAddToCart,
  onAddToWishlist,
  onQuickView,
}) {
  const [activeTab, setActiveTab] = useState('topRated');

  const topRated = topRatedProducts.length > 0 ? topRatedProducts.slice(0, 4) : products.slice(0, 4);
  const mostLiked = mostLikedProducts.length > 0 ? mostLikedProducts.slice(0, 4) : products.slice(4, 8);

  const displayedProducts = activeTab === 'topRated' ? topRated : mostLiked;

  return (
    <section className="py-12 md:py-16 bg-gradient-to-b from-white via-slate-50/50 to-white relative">
      <div className="mx-auto max-w-7xl px-4 md:px-6">
        {/* Header with Tabs */}
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 mb-8">
          <div>
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 border border-indigo-100 px-3 py-1 text-xs font-bold text-indigo-700">
                <MessageSquare size={13} />
                Cộng Đồng Otaku
              </span>
              <span className="inline-flex items-center gap-1 text-xs text-emerald-600 font-semibold bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-100">
                <CheckCircle2 size={12} /> Đánh giá thực tế
              </span>
            </div>
            <h2 className="mt-2.5 text-2xl md:text-3xl font-black text-slate-900 tracking-tight">
              Bình Chọn & Yêu Thích Nhất
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Khám phá các mô hình anime được cộng đồng sưu tầm đánh giá cao nhất
            </p>
          </div>

          {/* Tab Selector */}
          <div className="flex items-center gap-2 bg-slate-100/80 p-1 rounded-2xl border border-slate-200/60 self-start sm:self-auto">
            <button
              onClick={() => setActiveTab('topRated')}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all duration-300 ${
                activeTab === 'topRated'
                  ? 'bg-white text-indigo-600 shadow-sm border border-slate-200/50'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Star size={14} className={activeTab === 'topRated' ? 'fill-amber-400 text-amber-400' : ''} />
              Đánh Giá 5 Sao ({topRated.length})
            </button>
            <button
              onClick={() => setActiveTab('mostLiked')}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all duration-300 ${
                activeTab === 'mostLiked'
                  ? 'bg-white text-rose-600 shadow-sm border border-slate-200/50'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Heart size={14} className={activeTab === 'mostLiked' ? 'fill-rose-500 text-rose-500' : ''} />
              Yêu Thích Nhất ({mostLiked.length})
            </button>
          </div>
        </div>

        {/* Product Grid */}
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {displayedProducts.map((product) => (
            <ProductCard
              key={`${activeTab}-${product.id}`}
              product={product}
              onAddToCart={onAddToCart}
              onAddToWishlist={onAddToWishlist}
              onQuickView={onQuickView}
            />
          ))}
        </div>

        {/* Footer Link */}
        <div className="mt-8 text-center">
          <a
            href="/products"
            className="inline-flex items-center gap-1.5 text-sm font-bold text-indigo-600 hover:text-indigo-700 transition hover:underline"
          >
            Khám phá toàn bộ bộ sưu tập được bình chọn <ArrowRight size={16} />
          </a>
        </div>
      </div>
    </section>
  );
}

