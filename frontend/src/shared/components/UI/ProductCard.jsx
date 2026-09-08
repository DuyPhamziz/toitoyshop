import { useState } from "react";
import { Heart, ShoppingCart, Eye, Star, Check } from "lucide-react";
import { formatCurrency } from "../../../shared/utils/formatters";
import { resolveProductImageUrl, handleImageError } from "../../../shared/utils/imageUtils";
import "./ProductCard.css";

/**
 * Modern Product Card - Clean & Visible Design
 *
 * Features:
 * - Clear typography with proper contrast
 * - Visible buttons and actions
 * - Proper hover effects
 * - Stock status indicator
 */
export default function ProductCard({ product = {}, onAddToCart, onAddToWishlist, onQuickView }) {
  const [isWishlisted, setIsWishlisted] = useState(false);
  const [isAdded, setIsAdded] = useState(false);

  // Product data with fallbacks
  const imageSrc = resolveProductImageUrl(product);
  const finalPrice = Number(product.salePrice ?? product.currentPrice ?? product.price ?? 0);
  const basePrice = Number(product.price ?? product.currentPrice ?? finalPrice);
  const resolvedVariantId = product.variantId || product.defaultVariantId || product.variant?.id;
  const stockQuantity = Number(product.stockQuantity ?? product.stock ?? product.variant?.stockQuantity ?? 0);
  const isOutOfStock = stockQuantity <= 0 || !resolvedVariantId;
  const categoryName = product.category?.name || product.category || "Toy & Figure";
  const rating = product.rating || 4;
  const reviewCount = product.reviews || 0;

  const handleWishlist = () => {
    setIsWishlisted(!isWishlisted);
    onAddToWishlist?.(product);
  };

  const handleAddToCart = () => {
    if (isOutOfStock) return;
    setIsAdded(true);
    onAddToCart?.(product, 1);
    setTimeout(() => setIsAdded(false), 2000);
  };

  const handleQuickView = () => {
    onQuickView?.(product);
  };

  const discountPercent =
    basePrice > finalPrice ? Math.round(((basePrice - finalPrice) / basePrice) * 100) : 0;

  return (
    <div className="group relative flex flex-col h-full bg-white rounded-2xl border border-slate-100/90 overflow-hidden shadow-sm transition-all duration-300 hover:shadow-xl hover:-translate-y-1 hover:border-indigo-200">
      {/* Image Section */}
      <div className="relative aspect-square w-full bg-gradient-to-b from-slate-50/80 to-slate-100/60 overflow-hidden flex items-center justify-center">
        <img
          src={imageSrc}
          alt={product.name || "Product"}
          onError={(e) => handleImageError(e, product)}
          className="w-full h-full object-contain p-2.5 transition-transform duration-500 group-hover:scale-105"
          loading="lazy"
        />

        {/* Discount Badge */}
        {discountPercent > 0 && (
          <span className="absolute top-2.5 left-2.5 z-10 rounded-lg bg-gradient-to-r from-red-500 to-rose-600 px-2 py-0.5 text-[11px] font-black text-white shadow-sm">
            -{discountPercent}%
          </span>
        )}

        {/* Wishlist Button */}
        <button
          onClick={handleWishlist}
          className={`absolute top-2.5 right-2.5 z-10 p-2 rounded-full transition-all duration-200 shadow-sm ${
            isWishlisted
              ? "bg-rose-500 text-white shadow-rose-200"
              : "bg-white/90 text-slate-400 hover:bg-rose-500 hover:text-white"
          }`}
          title={isWishlisted ? "Bỏ yêu thích" : "Yêu thích"}
        >
          <Heart size={14} fill={isWishlisted ? "currentColor" : "none"} />
        </button>

        {/* Quick View Overlay */}
        <div className="absolute inset-0 z-20 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center gap-2">
          <button
            onClick={handleQuickView}
            className="px-4 py-2 bg-white/95 text-slate-800 rounded-xl font-bold text-xs hover:bg-white transition-colors flex items-center gap-1.5 shadow-md"
          >
            <Eye size={14} />
            Xem nhanh
          </button>
        </div>

        {/* Out of Stock Overlay */}
        {isOutOfStock && (
          <div className="absolute inset-0 z-20 bg-black/60 backdrop-blur-[2px] flex items-center justify-center">
            <span className="px-3 py-1.5 bg-rose-600 text-white text-xs rounded-xl font-bold shadow-lg">
              Tạm hết hàng
            </span>
          </div>
        )}
      </div>

      {/* Content Section */}
      <div className="flex flex-1 flex-col justify-between p-3.5 sm:p-4">
        <div>
          {/* Category */}
          <span className="inline-block text-[11px] font-bold uppercase tracking-wider text-indigo-600 mb-1">
            {categoryName}
          </span>

          {/* Title (fixed 2-line height) */}
          <h3
            onClick={handleQuickView}
            className="h-10 text-sm font-bold leading-snug text-slate-800 line-clamp-2 hover:text-blue-600 transition-colors cursor-pointer"
          >
            {product.name || "Sản phẩm"}
          </h3>

          {/* Rating */}
          <div className="flex items-center gap-1.5 mt-1.5">
            <div className="flex items-center gap-0.5">
              {[...Array(5)].map((_, i) => (
                <Star
                  key={i}
                  size={12}
                  className={i < Math.round(rating) ? "fill-amber-400 text-amber-400" : "fill-slate-200 text-slate-200"}
                />
              ))}
            </div>
            <span className="text-[11px] font-medium text-slate-400">({reviewCount})</span>
          </div>

          {/* Price */}
          <div className="flex items-baseline gap-2 mt-2.5">
            <span className="text-base sm:text-lg font-black text-blue-600">
              {formatCurrency(finalPrice)}
            </span>
            {basePrice > finalPrice && (
              <span className="text-xs font-medium text-slate-400 line-through">
                {formatCurrency(basePrice)}
              </span>
            )}
          </div>

          {/* Stock Status */}
          <div className="mt-2 flex items-center justify-between text-[11px] font-medium text-slate-500">
            <span>{isOutOfStock ? "Tạm hết hàng" : `Còn ${stockQuantity} sản phẩm`}</span>
            {!isOutOfStock && stockQuantity <= 5 && (
              <span className="text-amber-600 font-bold">⚡ Sắp hết!</span>
            )}
          </div>
        </div>

        {/* Add to Cart Button (pinned to bottom) */}
        <div className="mt-3.5 pt-1">
          <button
            onClick={handleAddToCart}
            disabled={isOutOfStock}
            className={`w-full py-2.5 px-4 rounded-xl font-bold text-xs sm:text-sm flex items-center justify-center gap-1.5 transition-all duration-200 shadow-sm ${
              isAdded
                ? "bg-emerald-600 text-white shadow-emerald-200"
                : isOutOfStock
                  ? "bg-slate-100 text-slate-400 cursor-not-allowed"
                  : "bg-blue-600 text-white shadow-blue-200 hover:bg-blue-700 hover:shadow-md active:scale-98"
            }`}
          >
            {isAdded ? (
              <>
                <Check size={16} />
                Đã thêm!
              </>
            ) : (
              <>
                <ShoppingCart size={15} />
                {isOutOfStock ? "Hết hàng" : "Thêm vào giỏ"}
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
