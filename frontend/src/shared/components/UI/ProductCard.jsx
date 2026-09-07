import { useState } from "react";
import { Heart, ShoppingCart, Eye, Star, Check } from "lucide-react";
import { formatCurrency } from "../../../shared/utils/formatters";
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
  const imageSrc = product.imageUrl || product.image || "/images/placeholder.svg";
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

  return (
    <div className="group bg-white rounded-2xl border border-border overflow-hidden shadow-card transition-all duration-300 hover:shadow-card-hover hover:-translate-y-1">
      {/* Image Section */}
      <div className="relative aspect-square bg-surface-secondary overflow-hidden">
        <img
          src={imageSrc}
          alt={product.name || "Product"}
          onError={(e) => {
            e.currentTarget.onerror = null;
            e.currentTarget.src = "/images/placeholder.svg";
          }}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
          loading="lazy"
        />

        {/* Category Badge */}
        <span className="absolute top-3 left-3 px-2.5 py-1 bg-white/90 backdrop-blur-sm rounded-full text-xs font-medium text-content-secondary shadow-sm">
          {categoryName}
        </span>

        {/* Wishlist Button */}
        <button
          onClick={handleWishlist}
          className={`absolute top-3 right-3 p-2 rounded-full transition-all duration-200 shadow-md ${
            isWishlisted
              ? "bg-accent text-white"
              : "bg-white text-content-tertiary hover:bg-accent hover:text-white"
          }`}
          title={isWishlisted ? "Remove from wishlist" : "Add to wishlist"}
        >
          <Heart size={16} fill={isWishlisted ? "currentColor" : "none"} />
        </button>

        {/* Quick View Overlay */}
        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center gap-2">
          <button
            onClick={handleQuickView}
            className="px-4 py-2 bg-white text-content-primary rounded-xl font-medium text-sm hover:bg-surface-secondary transition-colors flex items-center gap-2"
          >
            <Eye size={16} />
            Xem nhanh
          </button>
        </div>

        {/* Out of Stock Overlay */}
        {isOutOfStock && (
          <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
            <span className="px-4 py-2 bg-brand-error text-white rounded-xl font-semibold">
              Hết hàng
            </span>
          </div>
        )}
      </div>

      {/* Content Section */}
      <div className="p-4">
        {/* Title */}
        <h3 className="font-semibold text-content-primary line-clamp-2 min-h-[3rem] mb-2 hover:text-primary transition-colors cursor-pointer">
          {product.name || "Unnamed Product"}
        </h3>

        {/* Rating */}
        <div className="flex items-center gap-2 mb-3">
          <div className="flex items-center gap-0.5">
            {[...Array(5)].map((_, i) => (
              <Star
                key={i}
                size={14}
                className={i < Math.round(rating) ? "fill-secondary text-secondary" : "fill-gray-200 text-gray-200"}
              />
            ))}
          </div>
          <span className="text-sm text-content-tertiary">({reviewCount})</span>
        </div>

        {/* Price */}
        <div className="flex items-baseline gap-2 mb-3">
          <span className="text-xl font-bold text-primary">
            {formatCurrency(finalPrice)}
          </span>
          {basePrice > finalPrice && (
            <span className="text-sm text-content-tertiary line-through">
              {formatCurrency(basePrice)}
            </span>
          )}
          {basePrice > finalPrice && (
            <span className="px-2 py-0.5 bg-brand-error/10 text-brand-error text-xs font-semibold rounded-full">
              -{Math.round((1 - finalPrice / basePrice) * 100)}%
            </span>
          )}
        </div>

        {/* Stock Status */}
        <p className={`text-sm mb-4 ${isOutOfStock ? "text-brand-error" : "text-content-tertiary"}`}>
          {isOutOfStock ? "Tạm hết hàng" : `Còn ${stockQuantity || "nhiều"} sản phẩm`}
        </p>

        {/* Add to Cart Button */}
        <button
          onClick={handleAddToCart}
          disabled={isOutOfStock}
          className={`w-full py-2.5 px-4 rounded-xl font-semibold flex items-center justify-center gap-2 transition-all duration-200 ${
            isAdded
              ? "bg-brand-success text-white"
              : isOutOfStock
                ? "bg-surface-tertiary text-content-tertiary cursor-not-allowed"
                : "bg-blue-600 text-white hover:bg-blue-700 shadow-md hover:shadow-lg"
          }`}
        >
          {isAdded ? (
            <>
              <Check size={18} />
              Đã thêm!
            </>
          ) : (
            <>
              <ShoppingCart size={18} />
              {isOutOfStock ? "Hết hàng" : "Thêm vào giỏ"}
            </>
          )}
        </button>
      </div>
    </div>
  );
}
