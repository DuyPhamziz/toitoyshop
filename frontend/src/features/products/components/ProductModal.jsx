import { formatCurrency } from "../../../shared/utils/formatters";
import { resolveProductImageUrl, getProductFallbackImage } from "../../../shared/utils/imageUtils";
import { X, Heart, ShoppingCart, Package, Shield, Truck, Star, Zap } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import { useApp } from "../../../app/providers/useApp";
import LazyImage from "../../../shared/components/Media/LazyImage";
import { getPublicProductVariants } from "../api/productApi";
import "./ProductModal.css";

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

export default function ProductModal({ product, onClose }) {
  const { addToCart, addToFavorites, removeFromFavorites, isFavorite } = useApp();
  const [quantity, setQuantity] = useState(1);
  const [isWishlisted, setIsWishlisted] = useState(false);
  const [imageLoaded, setImageLoaded] = useState(false);
  const [variants, setVariants] = useState([]);
  const [selectedVariantId, setSelectedVariantId] = useState("");
  const categoryLabel = typeof product.category === "string" ? product.category : product.category?.name || "Sản phẩm";
  const quantityInputId = `quantity-${product.id || "product"}`;
  const selectedVariant = useMemo(
    () => variants.find((item) => String(item.id) === String(selectedVariantId)) || null,
    [variants, selectedVariantId]
  );
  const variantOptions = useMemo(() => {
    if (variants.length > 0) {
      return variants;
    }

    const fallbackVariantId = product.variantId || product.defaultVariantId || product.variant?.id;
    if (!fallbackVariantId) {
      return [];
    }

    return [
      {
        id: fallbackVariantId,
        sku: product.sku || "DEFAULT",
        color: product.variant?.color,
        size: product.variant?.size,
        version: product.variant?.version,
        price: pickDisplayPrice(product.price, product.currentPrice, 0),
        salePrice: pickDisplayPrice(product.salePrice, 0),
        stockQuantity: parseNumber(product.stockQuantity ?? product.stock ?? 0),
        imageUrl: product.imageUrl || product.image,
        imageUrls: product.imageUrls || [],
        isActive: true,
      },
    ];
  }, [variants, product]);
  const resolvedVariantId = selectedVariant?.id || product.variantId || product.defaultVariantId || product.variant?.id;
  const stockQuantity = Number(
    selectedVariant?.stockQuantity ?? product.stockQuantity ?? product.stock ?? product.variant?.stockQuantity ?? 0
  );
  const isOutOfStock = stockQuantity <= 0 || !resolvedVariantId;
  const finalPrice = pickDisplayPrice(
    selectedVariant?.salePrice,
    selectedVariant?.price,
    product.salePrice,
    product.currentPrice,
    product.price,
    0
  );
  const basePrice = pickDisplayPrice(
    selectedVariant?.price,
    product.price,
    product.currentPrice,
    finalPrice
  );
  const imageSrc = resolveProductImageUrl(product, selectedVariant?.imageUrl || selectedVariant?.imageUrls?.[0]);

  const handleAddToCart = () => {
    if (isOutOfStock) {
      return;
    }

    const cartPayload = {
      ...product,
      variantId: resolvedVariantId,
      defaultVariantId: resolvedVariantId,
      price: finalPrice,
      salePrice: selectedVariant?.salePrice ?? product.salePrice,
      stockQuantity,
      imageUrl: imageSrc,
      image: imageSrc,
      variant: selectedVariant || product.variant,
    };

    const added = addToCart(cartPayload, quantity);
    if (added) {
      window.dispatchEvent(new CustomEvent("toytoi-mascot-action", { detail: { type: "add_cart" } }));
      onClose();
    }
  };

  const handleWishlist = () => {
    if (!isWishlisted) {
      const added = addToFavorites(product);
      if (added) {
        setIsWishlisted(true);
        window.dispatchEvent(new CustomEvent("toytoi-mascot-action", { detail: { type: "add_favorite" } }));
      }
    } else {
      removeFromFavorites(product.id);
      setIsWishlisted(false);
      window.dispatchEvent(new CustomEvent("toytoi-mascot-action", { detail: { type: "remove_favorite" } }));
    }
  };

  useEffect(() => {
    setIsWishlisted(isFavorite(product.id));
  }, [product.id, isFavorite]);

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, []);

  useEffect(() => {
    setImageLoaded(false);
  }, [product?.id, imageSrc]);

  useEffect(() => {
    let mounted = true;
    setVariants([]);
    setSelectedVariantId("");
    setQuantity(1);

    if (!product?.id) {
      return () => {
        mounted = false;
      };
    }

    getPublicProductVariants(product.id)
      .then((payload) => {
        if (!mounted) return;
        const list = Array.isArray(payload) ? payload : payload?.data || [];
        const normalized = Array.isArray(list) ? list : [];
        setVariants(normalized);

        const defaultId = product.defaultVariantId || product.variantId;
        const preferred = normalized.find((item) => String(item.id) === String(defaultId));
        const firstActive = normalized.find((item) => item.isActive);
        const fallback = preferred || firstActive || normalized[0];
        setSelectedVariantId(fallback?.id || defaultId || "");
      })
      .catch(() => {
        if (!mounted) return;
        setVariants([]);
      });

    return () => {
      mounted = false;
    };
  }, [product?.id, product?.defaultVariantId, product?.variantId]);

  const modalContent = (
    <div
      className="modal-overlay"
      onClick={onClose}
      onKeyDown={(e) => e.key === "Escape" && onClose()}
      role="button"
      tabIndex={0}
      aria-label="Đóng modal sản phẩm"
    >
      <div
        className="modal-container"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label={product.name}
      >
        <button className="modal-close" onClick={onClose} title="Đóng">
          <X size={24} />
        </button>

        <div className="modal-grid">
          <div className="modal-image-container">
            {!imageLoaded && <div className="modal-image-skeleton" aria-hidden="true" />}
            <LazyImage
              src={imageSrc}
              alt={product.name}
              placeholder={getProductFallbackImage(product)}
              className={`modal-image ${imageLoaded ? "is-loaded" : "is-loading"}`}
              onLoad={() => setImageLoaded(true)}
            />
            <div className="modal-badge">
              <ShoppingCart size={16} /> Bán lẻ
            </div>
          </div>

          <div className="modal-info">
            <span className="modal-category">{categoryLabel}</span>
            <h2 className="modal-title">{product.name}</h2>

            <div className="mb-4 flex items-center gap-2">
              <div className="flex gap-1">
                {[...Array(Math.round(product.rating || 4.5))].map((_, i) => (
                  <Star key={`${product.id || product.name}-star-${i}`} size={18} className="fill-orange-400 text-orange-400" />
                ))}
              </div>
              <span className="text-sm text-gray-500">({product.reviews || 0} đánh giá)</span>
            </div>

            <div className="modal-price-section">
              <p className="modal-price">{formatCurrency(finalPrice)}</p>
              {basePrice > finalPrice && (
                <p className="text-sm text-gray-400 line-through">{formatCurrency(basePrice)}</p>
              )}
              {basePrice > finalPrice && (
                <span className="flex items-center gap-1 text-sm font-bold text-green-600">
                  <Zap size={16} /> Tiết kiệm {Math.round((1 - finalPrice/basePrice) * 100)}%
                </span>
              )}
            </div>

            <p className="modal-description">
              {product.description || "Sản phẩm đồ chơi chất lượng cao với vật liệu đã được kiểm tra và hỗ trợ giao hàng nhanh chóng."}
            </p>

            <div className="modal-trust-badges">
              <div className="trust-item"><Shield size={18} /><span>Kiểm tra chất lượng</span></div>
              <div className="trust-item"><Truck size={18} /><span>Giao hàng nhanh</span></div>
              <div className="trust-item"><Package size={18} /><span>Hỗ trợ 12 tháng</span></div>
            </div>

            <hr className="my-4 border-gray-200" />

            <div className="quantity-section">
              {variantOptions.length > 0 && (
                <div className="mb-4">
                  <label htmlFor={`variant-${product.id || "product"}`}>Biến thể:</label>
                  <select
                    id={`variant-${product.id || "product"}`}
                    value={selectedVariantId}
                    onChange={(e) => {
                      setSelectedVariantId(e.target.value);
                      setQuantity(1);
                    }}
                    className="w-full rounded-lg border border-gray-300 px-3 py-2"
                  >
                    {variantOptions.map((variant) => {
                      const label = [variant.color, variant.size, variant.version].filter(Boolean).join(" / ") || variant.sku;
                      const variantPrice = Number(variant.salePrice ?? variant.price ?? 0);
                      return (
                        <option key={variant.id} value={variant.id}>
                          {label} - {formatCurrency(variantPrice)} - Tồn {variant.stockQuantity ?? 0}
                        </option>
                      );
                    })}
                  </select>
                </div>
              )}
              <label htmlFor={quantityInputId}>Số lượng:</label>
              <div className="flex items-center gap-3 flex-wrap">
                <button onClick={() => setQuantity(Math.max(1, quantity - 1))} aria-label="Giảm số lượng" className="quantity-btn">-</button>
                <input
                  id={quantityInputId}
                  type="number"
                  min="1"
                  value={quantity}
                  onChange={(e) => setQuantity(Math.max(1, Math.min(stockQuantity || 1, parseInt(e.target.value, 10) || 1)))}
                  className="quantity-input"
                />
                <button onClick={() => setQuantity(Math.min(stockQuantity || quantity + 1, quantity + 1))} aria-label="Tăng số lượng" className="quantity-btn">+</button>
                <span className="text-sm text-gray-600">
                  Tổng: <span className="font-bold text-gray-900">{formatCurrency(finalPrice * quantity)}</span>
                </span>
              </div>
            </div>

            <div className="modal-actions flex-col gap-3 sm:flex-row">
              <button
                onClick={handleWishlist}
                className={`flex flex-1 items-center justify-center gap-2 rounded-xl border-2 px-4 py-3 transition ${
                  isWishlisted ? "border-pink-500 bg-pink-50 text-pink-600" : "border-gray-200 text-gray-600 hover:border-pink-300 hover:bg-pink-50"
                }`}
              >
                <Heart size={20} fill={isWishlisted ? "currentColor" : "none"} />
                <span>{isWishlisted ? "Đã yêu thích" : "Yêu thích"}</span>
              </button>

              <button
                onClick={handleAddToCart}
                disabled={isOutOfStock}
                className={`flex flex-1 items-center justify-center gap-2 rounded-xl px-4 py-3 font-bold transition ${
                  isOutOfStock
                    ? "cursor-not-allowed bg-gray-300 text-gray-500"
                    : "bg-blue-600 text-white hover:bg-blue-700"
                }`}
              >
                <ShoppingCart size={20} />
                <span>{isOutOfStock ? "Hết hàng" : "Thêm vào giỏ"}</span>
              </button>
            </div>

            <div className="mt-4 flex items-center justify-center gap-2 rounded-xl border border-gray-200 bg-gray-50 p-3 text-center text-sm text-gray-600">
              <Zap size={16} className="text-orange-500" />
              <p>Còn lại: {stockQuantity} sản phẩm</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  return createPortal(modalContent, document.body);
}
