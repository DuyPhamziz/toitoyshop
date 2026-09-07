import React from "react";
import { Star, Minus, Plus, ShoppingCart, Heart, ShieldCheck, Truck, RotateCcw } from "lucide-react";

export default function ProductPurchaseSection({
  product,
  commentSummary,
  finalPrice,
  basePrice,
  stockQuantity,
  isOutOfStock,
  selectedVariant,
  variants,
  selectedVariantId,
  onSelectVariant,
  selectedColor,
  onSelectColor,
  colorOptions,
  selectedSize,
  onSelectSize,
  sizeOptions,
  selectedVersion,
  onSelectVersion,
  versionOptions,
  quantity,
  onQuantityChange,
  onAddToCart,
  onToggleLike,
  isLiked,
  likeCount,
}) {
  const hasVariants = variants.length > 0;

  return (
    <div className="space-y-6">
      {/* Category & Title */}
      <div>
        <p className="text-sm font-semibold uppercase tracking-wider text-blue-600">
          {product.category?.name || product.category || "Sản phẩm"}
        </p>
        <h1 className="mt-2 text-3xl font-extrabold leading-tight text-slate-900 md:text-4xl">
          {product.name}
        </h1>
        <div className="mt-3 flex items-center gap-2">
          {[...Array(5)].map((_, i) => (
            <Star
              key={i}
              size={16}
              className={
                i < Math.round(commentSummary.averageRating || 0)
                  ? "fill-[#1E40AF] text-[#1E40AF]"
                  : "text-[#334155]"
              }
            />
          ))}
          <span className="text-sm text-slate-600">
            {(commentSummary.averageRating || 0).toFixed(1)} ({commentSummary.ratingCount} đánh giá)
          </span>
        </div>
      </div>

      {/* Price Box */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <p className="text-sm text-slate-600">Giá hiện tại</p>
        <p className="text-3xl font-black text-blue-700">
          {finalPrice.toLocaleString("vi-VN")} đ
        </p>
        {basePrice > finalPrice && (
          <p className="mt-1 text-sm text-slate-400 line-through">
            {basePrice.toLocaleString("vi-VN")} đ
          </p>
        )}
      </div>

      <p className="leading-relaxed text-slate-700">
        {product.description ||
          "Thiết kế độc đáo lấy cảm hứng từ anime, phù hợp trưng bày và làm quà tặng cho fan sưu tầm."}
      </p>

      {/* Selected Variant Summary */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4 text-sm text-slate-600">
        <p className="font-semibold text-slate-900">Biến thể đang chọn</p>
        <p className="mt-1">
          Tồn kho: {stockQuantity > 0 ? `${stockQuantity} sản phẩm` : "Hết hàng"}
        </p>
        {selectedVariant && (
          <p className="mt-1">
            Thuộc tính:{" "}
            {[selectedVariant.color, selectedVariant.size, selectedVariant.version]
              .filter(Boolean)
              .join(" / ") || selectedVariant.sku}
          </p>
        )}
      </div>

      {/* Variant Selector Filters */}
      {hasVariants && (
        <div className="grid gap-3 rounded-2xl border border-slate-200 bg-white p-4 sm:grid-cols-3">
          {colorOptions.length > 0 && (
            <div>
              <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-slate-500">Màu sắc</p>
              <select
                value={selectedColor}
                onChange={(e) => onSelectColor(e.target.value)}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-800"
              >
                <option value="">Tất cả</option>
                {colorOptions.map((color) => (
                  <option key={color} value={color}>{color}</option>
                ))}
              </select>
            </div>
          )}

          {sizeOptions.length > 0 && (
            <div>
              <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-slate-500">Kích thước</p>
              <select
                value={selectedSize}
                onChange={(e) => onSelectSize(e.target.value)}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-800"
              >
                <option value="">Tất cả</option>
                {sizeOptions.map((size) => (
                  <option key={size} value={size}>{size}</option>
                ))}
              </select>
            </div>
          )}

          {versionOptions.length > 0 && (
            <div>
              <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-slate-500">Phiên bản</p>
              <select
                value={selectedVersion}
                onChange={(e) => onSelectVersion(e.target.value)}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-800"
              >
                <option value="">Tất cả</option>
                {versionOptions.map((version) => (
                  <option key={version} value={version}>{version}</option>
                ))}
              </select>
            </div>
          )}

          <div className="sm:col-span-3">
            <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-slate-500">Danh sách biến thể</p>
            <select
              value={selectedVariantId}
              onChange={(e) => onSelectVariant(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-800"
            >
              {variants.map((v) => (
                <option key={v.id} value={v.id}>
                  {[v.color, v.size, v.version].filter(Boolean).join(" / ") || v.sku} -{" "}
                  {(v.salePrice || v.price || 0).toLocaleString("vi-VN")} đ
                </option>
              ))}
            </select>
          </div>
        </div>
      )}

      {/* Quantity Selector */}
      <div>
        <p className="mb-2 text-sm font-semibold text-slate-800">Số lượng</p>
        <div className="inline-flex items-center rounded-xl border border-slate-300 bg-white">
          <button
            onClick={() => onQuantityChange(Math.max(1, quantity - 1))}
            className="p-2.5 text-slate-600 hover:text-blue-600"
          >
            <Minus size={16} />
          </button>
          <span className="min-w-[44px] text-center text-sm font-bold text-slate-900">{quantity}</span>
          <button
            onClick={() => onQuantityChange(Math.min(stockQuantity || quantity + 1, quantity + 1))}
            className="p-2.5 text-slate-600 hover:text-blue-600"
          >
            <Plus size={16} />
          </button>
        </div>
        <p className="mt-2 text-xs text-slate-500">
          {isOutOfStock ? "Tạm hết hàng" : `Có thể đặt tối đa ${stockQuantity} sản phẩm`}
        </p>
      </div>

      {/* Action Buttons */}
      <div className="grid gap-3 sm:grid-cols-2">
        <button
          onClick={onAddToCart}
          disabled={isOutOfStock}
          className={`w-full py-3 ${
            isOutOfStock
              ? "cursor-not-allowed rounded-xl bg-slate-600 font-bold text-slate-300"
              : "btn-primary"
          }`}
        >
          <ShoppingCart size={18} /> {isOutOfStock ? "Hết hàng" : "Thêm vào giỏ"}
        </button>

        <button
          onClick={onToggleLike}
          className={`w-full rounded-xl border px-6 py-3 font-bold transition ${
            isLiked
              ? "border-blue-600 bg-blue-600 text-white"
              : "border-slate-300 bg-white text-slate-700 hover:border-blue-600 hover:text-blue-600"
          }`}
        >
          <span className="inline-flex items-center gap-2">
            <Heart size={18} className={isLiked ? "fill-[#2563EB]" : ""} />
            {isLiked ? "Đã thích" : "Yêu thích"} ({likeCount})
          </span>
        </button>
      </div>

      {/* Trust Badges */}
      <div className="grid gap-3 rounded-2xl border border-slate-200 bg-white p-4 text-sm text-slate-700 sm:grid-cols-3">
        <div className="flex items-center gap-2">
          <ShieldCheck size={16} className="text-blue-600" /> Chính hãng
        </div>
        <div className="flex items-center gap-2">
          <Truck size={16} className="text-blue-600" /> Giao nhanh
        </div>
        <div className="flex items-center gap-2">
          <RotateCcw size={16} className="text-blue-600" /> Đổi trả 7 ngày
        </div>
      </div>
    </div>
  );
}
