import { useCallback, useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { Eye, Heart, ShoppingCart, Star, Check } from "lucide-react";
import { formatCurrency } from "../../../shared/utils/formatters";
import { resolveProductImageUrl, handleImageError } from "../../../shared/utils/imageUtils";
import { useApp } from "../../../app/providers/useApp";
import ProductModal from "./ProductModal";
import PromotionBadge from "./PromotionBadge";
import { getProductPromotions } from "../api/promotionApi";
import "./ProductCard.css";

// Global cache for promotions to prevent duplicate requests
const PROMOTIONS_CACHE = new Map();
const PENDING_REQUESTS = new Map();
const REQUEST_DELAY = 100; // milliseconds between requests

const ProductCard = ({ product = {}, onQuickView: externalQuickView }) => {
  const navigate = useNavigate();
  const { addToCart, addToFavorites, removeFromFavorites, isFavorite } = useApp();
  const [open, setOpen] = useState(false);
  const [cartAdded, setCartAdded] = useState(false);
  const [promotions, setPromotions] = useState([]);
  const retryCountRef = useRef(0);
  const isMountedRef = useRef(true);
  
  const isWishlisted = isFavorite(product.id);
  const resolvedVariantId = product.variantId || product.defaultVariantId || product.variant?.id;
  const stockQuantity = Number(product.stockQuantity ?? product.stock ?? product.variant?.stockQuantity ?? 0);
  const isOutOfStock = stockQuantity <= 0 || !resolvedVariantId;
  const parseNumber = (value) => {
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : 0;
  };
  const pickDisplayPrice = (...candidates) => {
    const positives = candidates
      .map(parseNumber)
      .filter((value) => value > 0);

    if (positives.length > 0) {
      return positives[0];
    }

    return parseNumber(candidates.find((value) => Number.isFinite(Number(value))) ?? 0);
  };

  const fallbackVariantPrice = pickDisplayPrice(
    product.variant?.salePrice,
    product.variant?.currentPrice,
    product.variant?.price
  );
  const finalPrice = pickDisplayPrice(
    product.salePrice,
    product.currentPrice,
    product.price,
    fallbackVariantPrice
  );
  const basePrice = pickDisplayPrice(
    product.price,
    product.currentPrice,
    product.variant?.price,
    finalPrice
  );
  const imageSrc = resolveProductImageUrl(product);

  // Load promotions for this product with request deduplication and retry
  useEffect(() => {
    isMountedRef.current = true;
    const abortController = new AbortController();
    let timeoutId;
    
    if (product.id) {
      // Check cache first
      if (PROMOTIONS_CACHE.has(product.id)) {
        const cached = PROMOTIONS_CACHE.get(product.id);
        if (isMountedRef.current) setPromotions(cached);
        return;
      }

      // Check if request already pending
      if (PENDING_REQUESTS.has(product.id)) {
        PENDING_REQUESTS.get(product.id).push(() => {
          if (isMountedRef.current && PROMOTIONS_CACHE.has(product.id)) {
            setPromotions(PROMOTIONS_CACHE.get(product.id));
          }
        });
        return;
      }

      // Initialize pending callbacks array
      PENDING_REQUESTS.set(product.id, []);

      // Add staggered delay to prevent simultaneous requests
      const delay = Math.random() * REQUEST_DELAY;
      timeoutId = setTimeout(() => {
        getProductPromotions(product.id, abortController.signal)
          .then(res => {
            const promoList = Array.isArray(res) ? res : res?.data || [];
            PROMOTIONS_CACHE.set(product.id, promoList);
            
            if (isMountedRef.current) {
              setPromotions(promoList);
            }

            // Call all pending callbacks
            const callbacks = PENDING_REQUESTS.get(product.id) || [];
            callbacks.forEach(cb => cb());
            PENDING_REQUESTS.delete(product.id);
          })
          .catch(err => {
            if (err?.name !== 'AbortError') {
              // Retry on 429 with exponential backoff
              if (err?.response?.status === 429 && retryCountRef.current < 3) {
                retryCountRef.current++;
                const retryDelay = Math.pow(2, retryCountRef.current) * 1000;
                setTimeout(() => {
                  if (isMountedRef.current) {
                    // Retry by removing from pending so next useEffect runs
                    PENDING_REQUESTS.delete(product.id);
                  }
                }, retryDelay);
              } else {
                if (isMountedRef.current) {
                  setPromotions([]);
                }
                PENDING_REQUESTS.delete(product.id);
              }
            }
          });
      }, delay);
    }
    
    return () => {
      isMountedRef.current = false;
      abortController.abort();
      if (timeoutId) clearTimeout(timeoutId);
    };
  }, [product.id]);

  const handleViewClick = useCallback(() => {
    if (externalQuickView) {
      externalQuickView(product);
    } else {
      setOpen(true);
    }
  }, [externalQuickView, product]);

  const handleWishlistClick = useCallback(() => {
    if (!isWishlisted) {
      const added = addToFavorites(product);
      if (added) {
        window.dispatchEvent(new CustomEvent("toytoi-mascot-action", { detail: { type: "add_favorite" } }));
      }
    } else {
      removeFromFavorites(product.id);
      window.dispatchEvent(new CustomEvent("toytoi-mascot-action", { detail: { type: "remove_favorite" } }));
    }
  }, [isWishlisted, product, addToFavorites, removeFromFavorites]);

  const handleCartClick = useCallback(() => {
    if (isOutOfStock) {
      return;
    }

    const added = addToCart(product, 1);
    if (added) {
      setCartAdded(true);
      window.dispatchEvent(new CustomEvent("toytoi-mascot-action", { detail: { type: "add_cart" } }));
      setTimeout(() => setCartAdded(false), 1800);
    }
  }, [product, addToCart, isOutOfStock]);

  const discountPercent =
    basePrice > finalPrice ? Math.round(((basePrice - finalPrice) / basePrice) * 100) : 0;

  const starCount = Math.min(5, Math.max(1, Math.round(product.rating || 4.5)));
  const categoryName = product.category?.name || product.category || "Mô hình Anime";

  return (
    <>
      <div className="product-card group relative flex flex-col h-full overflow-hidden rounded-2xl border border-slate-100/90 bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-indigo-200 hover:shadow-xl">
        {/* Top Image Section */}
        <div className="relative aspect-square w-full overflow-hidden bg-gradient-to-b from-slate-50/80 to-slate-100/60">
          <img
            src={imageSrc}
            alt={product.name}
            loading="lazy"
            onError={(e) => handleImageError(e, product)}
            className="h-full w-full object-contain p-2.5 transition-transform duration-500 group-hover:scale-105"
          />

          {/* Discount Badge */}
          {discountPercent > 0 && (
            <span className="absolute left-2.5 top-2.5 z-10 rounded-lg bg-gradient-to-r from-red-500 to-rose-600 px-2 py-0.5 text-[11px] font-black text-white shadow-sm">
              -{discountPercent}%
            </span>
          )}

          {/* Wishlist Button */}
          <button
            onClick={handleWishlistClick}
            className={`absolute right-2.5 top-2.5 z-10 rounded-full p-2 shadow-sm transition-all duration-200 ${
              isWishlisted
                ? "bg-rose-500 text-white shadow-rose-200"
                : "bg-white/90 text-slate-400 hover:bg-rose-500 hover:text-white"
            }`}
            title="Yêu thích"
          >
            <Heart size={14} fill={isWishlisted ? "currentColor" : "none"} />
          </button>

          {/* Promotion badge */}
          {promotions.length > 0 && (
            <div className="absolute bottom-2 left-2 z-10">
              <PromotionBadge promotions={promotions} />
            </div>
          )}

          {/* Quick view & Add to cart on hover */}
          <div className="absolute inset-0 z-20 flex items-end justify-center gap-2 bg-gradient-to-t from-black/60 via-black/20 to-transparent p-3 opacity-0 transition-opacity duration-300 group-hover:opacity-100">
            <button
              onClick={handleViewClick}
              className="flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-white/95 py-2 text-xs font-bold text-slate-800 shadow-md backdrop-blur-sm transition hover:bg-white hover:text-indigo-600"
            >
              <Eye size={14} /> Xem nhanh
            </button>
            <button
              onClick={handleCartClick}
              disabled={isOutOfStock}
              className={`flex flex-1 items-center justify-center gap-1.5 rounded-xl py-2 text-xs font-bold shadow-md transition ${
                isOutOfStock
                  ? "cursor-not-allowed bg-slate-300 text-slate-500"
                  : "bg-blue-600 text-white hover:bg-blue-700"
              }`}
            >
              <ShoppingCart size={14} /> {isOutOfStock ? "Hết hàng" : "Mua ngay"}
            </button>
          </div>
        </div>

        {/* Info Body Section */}
        <div className="flex flex-1 flex-col justify-between p-3.5 sm:p-4">
          <div>
            {/* Category Pill */}
            <span className="inline-block text-[11px] font-bold uppercase tracking-wider text-indigo-600 mb-1">
              {categoryName}
            </span>

            {/* Title (fixed 2-line height for 100% vertical symmetry across cards) */}
            <h3 className="h-10 text-sm font-bold leading-snug text-slate-800 line-clamp-2 hover:text-blue-600 transition-colors">
              <button
                type="button"
                onClick={() => navigate(`/products/${product.id}`)}
                className="text-left leading-snug hover:text-blue-600"
              >
                {product.name}
              </button>
            </h3>

            {/* Rating and Reviews */}
            <div className="mt-1.5 flex items-center gap-1.5">
              <div className="flex gap-0.5">
                {[...Array(5)].map((_, i) => (
                  <Star
                    key={i}
                    size={12}
                    className={i < starCount ? "fill-amber-400 text-amber-400" : "fill-slate-200 text-slate-200"}
                  />
                ))}
              </div>
              <span className="text-[11px] font-medium text-slate-400">({product.reviews || 0})</span>
            </div>

            {/* Price Section */}
            <div className="mt-2.5 flex items-baseline gap-2">
              <span className="text-base sm:text-lg font-black text-blue-600">
                {formatCurrency(finalPrice)}
              </span>
              {basePrice > finalPrice && (
                <span className="text-xs font-medium text-slate-400 line-through">
                  {formatCurrency(basePrice)}
                </span>
              )}
            </div>

            {/* Stock status indicator */}
            <div className="mt-2 flex items-center justify-between text-[11px] font-medium text-slate-500">
              <span>{isOutOfStock ? "Tạm hết hàng" : `Còn ${stockQuantity} sản phẩm`}</span>
              {!isOutOfStock && stockQuantity <= 5 && (
                <span className="text-amber-600 font-bold">⚡ Sắp hết!</span>
              )}
            </div>
          </div>

          {/* Bottom Action Button (always pinned to bottom) */}
          <div className="mt-3.5 pt-1">
            <button
              onClick={handleCartClick}
              disabled={isOutOfStock}
              className={`flex w-full items-center justify-center gap-1.5 rounded-xl py-2.5 text-xs sm:text-sm font-bold transition-all duration-200 shadow-sm ${
                cartAdded
                  ? "bg-emerald-600 text-white shadow-emerald-200"
                  : isOutOfStock
                    ? "cursor-not-allowed bg-slate-100 text-slate-400"
                    : "bg-blue-600 text-white shadow-blue-200 hover:bg-blue-700 hover:shadow-md active:scale-98"
              }`}
            >
              {cartAdded ? (
                <>
                  <Check size={16} /> Đã thêm vào giỏ!
                </>
              ) : (
                <>
                  <ShoppingCart size={15} /> {isOutOfStock ? "Hết hàng" : "Thêm vào giỏ"}
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {open && <ProductModal product={product} onClose={() => setOpen(false)} />}
    </>
  );
};

export default ProductCard;
