import React from 'react';
import { Star, Heart } from 'lucide-react';
import ProductCard from '../../features/products/components/ProductCard';

export default function HomeCommunitySection({
  topRatedProducts,
  mostLikedProducts,
  products,
  onAddToCart,
  onAddToWishlist,
  onQuickView
}) {
  const topRated = topRatedProducts.length ? topRatedProducts : products.slice(0, 4);
  const mostLiked = mostLikedProducts.length ? mostLikedProducts : products.slice(4, 8);

  return (
    <>
      {/* Highly rated products */}
      <section className="bg-white py-12 md:py-16">
        <div className="mx-auto max-w-7xl px-4 md:px-6">
          <div className="mb-8 flex items-end justify-between">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E0E7FF] px-3 py-1 text-sm font-medium text-[#3730A3]">
                <Star size={14} /> Community
              </span>
              <h2 className="mt-3 text-2xl font-bold text-content-primary md:text-3xl">
                Sản phẩm được đánh giá cao
              </h2>
              <p className="mt-1 text-content-tertiary">
                Xếp hạng theo số sao và độ tin cậy từ người mua.
              </p>
            </div>
          </div>
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {topRated.map((product) => (
              <ProductCard
                key={`top-rated-${product.id}`}
                product={product}
                onAddToCart={onAddToCart}
                onAddToWishlist={onAddToWishlist}
                onQuickView={onQuickView}
              />
            ))}
          </div>
        </div>
      </section>

      {/* Most liked products */}
      <section className="py-12 md:py-16 bg-surface-secondary/30">
        <div className="mx-auto max-w-7xl px-4 md:px-6">
          <div className="mb-8 flex items-end justify-between">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#DCFCE7] px-3 py-1 text-sm font-medium text-[#166534]">
                <Heart size={14} /> Nổi bật
              </span>
              <h2 className="mt-3 text-2xl font-bold text-content-primary md:text-3xl">
                Sản phẩm được yêu thích nhiều nhất
              </h2>
              <p className="mt-1 text-content-tertiary">
                Danh sách sản phẩm có lượt thích cao nhất từ cộng đồng.
              </p>
            </div>
          </div>
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {mostLiked.map((product) => (
              <ProductCard
                key={`most-liked-${product.id}`}
                product={product}
                onAddToCart={onAddToCart}
                onAddToWishlist={onAddToWishlist}
                onQuickView={onQuickView}
              />
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
