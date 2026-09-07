import { useCallback, useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { Eye, Heart, ShoppingCart, Star, Check } from "lucide-react";
import { formatCurrency } from "../../../shared/utils/formatters";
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
  const imageSrc = product.imageUrl || product.image || "/images/placeholder.svg";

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

  const starCount = Math.min(5, Math.max(1, Math.round(product.rating || 4)));

  return (
    <>
      <div className="product-card group relative overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-md transition-all duration-300 hover:-translate-y-1 hover:shadow-xl">
        <div className="relative h-48 overflow-hidden bg-gray-100 sm:h-52">
          <img
            src={imageSrc}
            alt={product.name}
            loading="lazy"
            onError={(e) => {
              e.currentTarget.onerror = null;
              e.currentTarget.src = "/images/placeholder.svg";
            }}
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
          />

          {/* Category badge */}
          <span className="absolute left-3 top-3 rounded-full bg-white/95 px-2.5 py-1 text-[11px] font-semibold text-gray-700 shadow-sm">
            {product.category?.name || product.category || "Đồ chơi"}
          </span>

          {/* Wishlist button */}
          <button
            onClick={handleWishlistClick}
            className={`absolute right-3 top-3 rounded-full p-2 shadow-sm transition ${
              isWishlisted
                ? "bg-pink-500 text-white"
                : "bg-white/95 text-gray-400 hover:bg-pink-500 hover:text-white"
            }`}
            title="Yêu thích"
          >
            <Heart size={15} fill={isWishlisted ? "currentColor" : "none"} />
          </button>

          {/* Promotion badge */}
          {promotions.length > 0 && (
            <div className="absolute bottom-2 left-2">
              <PromotionBadge promotions={promotions} />
            </div>
          )}

          {/* Quick view & Add to cart on hover */}
          <div className="absolute inset-0 z-20 flex items-end justify-center gap-2 bg-gradient-to-t from-black/50 via-transparent to-transparent p-3 opacity-0 transition-opacity duration-300 group-hover:opacity-100">
            <button
              onClick={handleViewClick}
              className="flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-white py-2 text-xs font-semibold text-gray-700 transition hover:bg-gray-50"
            >
              <Eye size={14} /> Xem nhanh
            </button>
            <button
              onClick={handleCartClick}
              disabled={isOutOfStock}
              className={`flex flex-1 items-center justify-center gap-1.5 rounded-xl py-2 text-xs font-semibold transition ${
                isOutOfStock
                  ? "cursor-not-allowed bg-gray-300 text-gray-500"
                  : "bg-blue-600 text-white hover:bg-blue-700"
              }`}
            >
              <ShoppingCart size={14} /> {isOutOfStock ? "Hết hàng" : "Thêm vào giỏ"}
            </button>
          </div>
        </div>

        <div className="p-4">
          <h3 className="mb-2 line-clamp-2 text-sm font-bold leading-snug text-gray-900 sm:text-[15px]">
            <button
              type="button"
              onClick={() => navigate(`/products/${product.id}`)}
              className="text-left hover:text-blue-600"
            >
              {product.name}
            </button>
          </h3>

          {/* Rating */}
          <div className="mb-2.5 flex items-center gap-1.5">
            <div className="flex gap-0.5">
              {[...Array(5)].map((_, i) => (
                <Star
                  key={i}
                  size={13}
                  className={i < starCount ? "fill-orange-400 text-orange-400" : "fill-gray-200 text-gray-200"}
                />
              ))}
            </div>
            <span className="text-[11px] text-gray-500">({product.reviews || 0})</span>
          </div>

          {/* Price */}
          <div className="mb-4 flex items-baseline gap-2">
            <span className="text-lg font-extrabold text-blue-600">{formatCurrency(finalPrice)}</span>
            {basePrice > finalPrice && (
              <span className="text-xs text-gray-400 line-through">{formatCurrency(basePrice)}</span>
            )}
          </div>

          {/* Stock status */}
          <p className="mb-4 text-xs font-medium text-gray-500">
            {isOutOfStock ? "Tạm hết hàng" : `Còn ${stockQuantity} sản phẩm`}
          </p>

          {/* Add to cart button */}
          <button
            onClick={handleCartClick}
            disabled={isOutOfStock}
            className={`flex w-full items-center justify-center gap-2 rounded-xl py-2.5 text-sm font-semibold transition-all duration-200 ${
              cartAdded
                ? "bg-green-500 text-white"
                : isOutOfStock
                  ? "cursor-not-allowed bg-gray-200 text-gray-500"
                  : "bg-blue-600 text-white shadow-md hover:bg-blue-700 hover:shadow-lg"
            }`}
          >
            {cartAdded ? (
              <>
                <Check size={16} /> Đã thêm!
              </>
            ) : (
              <>
                <ShoppingCart size={16} /> {isOutOfStock ? "Hết hàng" : "Thêm vào giỏ"}
              </>
            )}
          </button>
        </div>
      </div>

      {open && <ProductModal product={product} onClose={() => setOpen(false)} />}
    </>
  );
};

export default ProductCard;
