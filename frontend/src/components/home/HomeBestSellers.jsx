import React, { useState, useMemo } from 'react';
import { TrendingUp, ArrowRight, Flame } from 'lucide-react';
import ProductCard from '../../features/products/components/ProductCard';

const ANIME_TABS = [
  { label: "Tất cả", keyword: "" },
  { label: "One Piece", keyword: "piece|luffy|zoro" },
  { label: "Jujutsu Kaisen", keyword: "jujutsu|gojo|sukuna|yuji" },
  { label: "Demon Slayer", keyword: "demon|tanjiro|nezuko|rengoku|diệt quỷ" },
  { label: "Gundam & Mecha", keyword: "gundam|gunpla|aerial|mecha" },
  { label: "Dragon Ball", keyword: "dragon|goku|vegeta|kakarot" },
  { label: "Attack on Titan", keyword: "titan|levi|eren|mikasa" },
  { label: "Solo Leveling", keyword: "solo|jinwoo|shadow" },
  { label: "Genshin & Game", keyword: "genshin|raiden|shogun|honkai" },
  { label: "Spy x Family", keyword: "spy|anya|loid|yor" },
  { label: "Chainsaw Man", keyword: "chainsaw|denji|power|pochita" },
  { label: "Naruto", keyword: "naruto|sasuke|kakashi|itachi" },
];


export default function HomeBestSellers({
  bestSellerProducts = [],
  products = [],
  loading = false,
  onAddToCart,
  onAddToWishlist,
  onQuickView,
}) {
  const [activeTab, setActiveTab] = useState("Tất cả");

  const sourceList = useMemo(() => {
    return bestSellerProducts.length > 0 ? bestSellerProducts : products;
  }, [bestSellerProducts, products]);

  const filteredItems = useMemo(() => {
    const tabObj = ANIME_TABS.find((t) => t.label === activeTab);
    if (!tabObj || !tabObj.keyword) {
      return sourceList.slice(0, 8);
    }
    const regex = new RegExp(tabObj.keyword, "i");
    const matched = sourceList.filter((item) => {
      const str = `${item.name} ${item.slug} ${item.category?.name || ""}`;
      return regex.test(str);
    });
    return matched.length > 0 ? matched.slice(0, 8) : sourceList.slice(0, 4);
  }, [sourceList, activeTab]);

  return (
    <section className="py-12 md:py-16 bg-white">
      <div className="mx-auto max-w-7xl px-4 md:px-6">
        {/* Section Header */}
        <div className="mb-6 flex flex-col md:flex-row md:items-end md:justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-50 px-3 py-1 text-xs font-black uppercase tracking-wider text-rose-600 border border-rose-100">
              <Flame size={14} className="fill-rose-500" /> Xu hướng mua sắm
            </span>
            <h2 className="mt-2 text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
              Top Bán Chạy Nhất
            </h2>
            <p className="mt-1 text-xs sm:text-sm text-slate-500">
              Những mô hình và đồ sưu tầm được cộng đồng săn đón nhiều nhất
            </p>
          </div>
          <a
            href="/products"
            className="hidden items-center gap-1 text-xs sm:text-sm font-bold text-indigo-600 hover:text-indigo-700 hover:underline md:flex"
          >
            Xem tất cả <ArrowRight size={15} />
          </a>
        </div>

        {/* Series Filter Tabs */}
        <div className="mb-8 flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
          {ANIME_TABS.map((tab) => {
            const isActive = activeTab === tab.label;
            return (
              <button
                key={tab.label}
                onClick={() => setActiveTab(tab.label)}
                className={`whitespace-nowrap px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all duration-200 ${
                  isActive
                    ? "bg-slate-900 text-white shadow-md shadow-slate-900/10 scale-105"
                    : "bg-slate-100/80 text-slate-600 hover:bg-slate-200 hover:text-slate-900"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Products Grid */}
        {loading ? (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="h-96 rounded-2xl bg-slate-100 animate-pulse" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {filteredItems.map((product) => (
              <ProductCard
                key={`bestseller-${product.id}`}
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
