import React from "react";
import { Tag, Zap, Clock } from "lucide-react";
import { resolveProductImageUrl, handleImageError } from "../../../../shared/utils/imageUtils";

export default function ProductGallery({
  product,
  galleryImages,
  selectedImage,
  onSelectImage,
  productPromotions = [],
}) {
  const currentImageSrc = resolveProductImageUrl(product, galleryImages[selectedImage]);

  return (
    <div className="space-y-3">
      {/* Main Image */}
      <div className="group relative overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
        <div className="aspect-square overflow-hidden bg-white">
          <img
            src={currentImageSrc}
            alt={product?.name || "Product image"}
            onError={(e) => handleImageError(e, product)}
            className="h-full w-full cursor-zoom-in object-cover transition-transform duration-500 group-hover:scale-110"
          />
        </div>
      </div>

      {/* Thumbnails */}
      {galleryImages.length > 1 && (
        <div className="grid grid-cols-3 gap-3">
          {galleryImages.map((image, index) => {
            const thumbSrc = resolveProductImageUrl(product, image);
            return (
              <button
                key={`${image}-${index}`}
                onClick={() => onSelectImage(index)}
                className={`overflow-hidden rounded-xl border bg-white ${
                  selectedImage === index ? "border-blue-500" : "border-slate-200"
                }`}
              >
                <img
                  src={thumbSrc}
                  alt={`Preview ${index + 1}`}
                  onError={(e) => handleImageError(e, product)}
                  className="h-24 w-full object-cover"
                />
              </button>
            );
          })}
        </div>
      )}

      {/* Promotions under gallery */}
      {productPromotions.length > 0 && (
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="mb-3 flex items-center gap-2">
            <Tag size={16} className="text-rose-500" />
            <p className="text-sm font-bold text-slate-800">Khuyến mãi áp dụng</p>
          </div>
          <div className="space-y-2">
            {productPromotions.map((promo) => {
              const isActive = promo.status === "ACTIVE";
              const isExpired = promo.status === "EXPIRED";
              const isInactive = promo.status === "INACTIVE";
              const isUpcoming = promo.status === "UPCOMING";
              const showReopen = (isExpired || isInactive) && promo.plannedReopenAt;

              return (
                <div
                  key={promo.id}
                  className={`rounded-xl border p-3 ${
                    isActive
                      ? "border-rose-200 bg-rose-50"
                      : isUpcoming
                      ? "border-amber-200 bg-amber-50"
                      : "border-slate-200 bg-slate-50 opacity-75"
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-xs font-bold uppercase tracking-wider text-slate-700 font-mono">
                          {promo.code}
                        </span>
                        {promo.type === "PERCENT" && promo.percent > 0 && (
                          <span className="inline-flex items-center gap-0.5 rounded-full bg-rose-100 px-2 py-0.5 text-[10px] font-bold text-rose-600">
                            −{promo.percent}%
                          </span>
                        )}
                        {promo.type === "FREESHIP" && (
                          <span className="inline-flex items-center gap-0.5 rounded-full bg-teal-100 px-2 py-0.5 text-[10px] font-bold text-teal-600">
                            <Zap size={8} /> FREESHIP
                          </span>
                        )}
                        {promo.type === "FIXED_AMOUNT" && (
                          <span className="inline-flex items-center gap-0.5 rounded-full bg-blue-100 px-2 py-0.5 text-[10px] font-bold text-blue-600">
                            −{promo.percent?.toLocaleString("vi-VN")}đ
                          </span>
                        )}
                        <span
                          className={`text-[10px] font-medium px-1.5 py-0.5 rounded-full ${
                            isActive
                              ? "bg-emerald-100 text-emerald-700"
                              : isUpcoming
                              ? "bg-amber-100 text-amber-700"
                              : "bg-slate-200 text-slate-500"
                          }`}
                        >
                          {isActive
                            ? "Đang áp dụng"
                            : isUpcoming
                            ? "Sắp ra mắt"
                            : isInactive
                            ? "Đã tắt"
                            : "Hết hạn"}
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-slate-600">{promo.discountPreview}</p>
                      {promo.minOrderAmount > 0 && (
                        <p className="mt-0.5 text-[10px] text-slate-400">
                          Đơn tối thiểu {promo.minOrderAmount.toLocaleString("vi-VN")}đ
                        </p>
                      )}
                    </div>
                  </div>
                  {showReopen && (
                    <div className="mt-2 flex items-center gap-1.5 rounded-lg border border-amber-200 bg-amber-50 px-2.5 py-1.5">
                      <Clock size={11} className="text-amber-500 flex-shrink-0" />
                      <p className="text-[11px] font-medium text-amber-700">
                        Dự kiến mở lại:{" "}
                        {new Date(promo.plannedReopenAt).toLocaleString("vi-VN", {
                          day: "2-digit",
                          month: "short",
                          year: "numeric",
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </p>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
