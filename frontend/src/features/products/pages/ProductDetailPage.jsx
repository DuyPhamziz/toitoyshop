import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowLeft, Heart, ShoppingCart, Star, ShieldCheck, Truck, RotateCcw, Plus, Minus, MessageSquareText, Send, AlertCircle, Tag, Clock, TrendingDown, Zap } from "lucide-react";
import { getProductById, getProducts, getPublicProductVariants } from "../api/productApi";
import {
  createComment,
  createRating,
  deleteComment,
  getCommentSummary,
  getCommentsByProduct,
  getRatingsByProduct,
  isProductLikedByUser,
  likeProduct,
  unlikeProduct,
} from "../../../api/communityApi";
import { getProductPromotions } from "../api/promotionApi";
import { useApp } from "../../../app/providers/useApp";
import ProductCard from "../components/ProductCard";
import RelatedProducts from "../../../shared/components/RelatedProducts";
import { API_BASE_URL } from "../../../app/axiosInstance";

const toNumber = (value) => {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : 0;
};

const pickDisplayPrice = (...candidates) => {
  const normalized = candidates
    .map(toNumber)
    .filter((value) => value > 0);
  if (normalized.length > 0) {
    return normalized[0];
  }
  return toNumber(candidates.find((value) => Number.isFinite(Number(value))) ?? 0);
};

export default function ProductDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart, favorites, addToFavorites, removeFromFavorites, isLoggedIn, isCustomer, user } = useApp();

  const [product, setProduct] = useState(null);
  const [relatedProducts, setRelatedProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [comments, setComments] = useState([]);
  const [ratings, setRatings] = useState([]);
  const [commentSummary, setCommentSummary] = useState({ averageRating: 0, ratingCount: 0, likeCount: 0 });
  const [commentSubmitting, setCommentSubmitting] = useState(false);
  const [ratingSubmitting, setRatingSubmitting] = useState(false);
  const [commentError, setCommentError] = useState("");
  const [ratingError, setRatingError] = useState("");
  const [commentText, setCommentText] = useState("");
  const [commentRating, setCommentRating] = useState(0);
  const [hasUserRated, setHasUserRated] = useState(false);
  const [likedByCurrentUser, setLikedByCurrentUser] = useState(false);
  const [likeBusy, setLikeBusy] = useState(false);

  const [selectedImage, setSelectedImage] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [variants, setVariants] = useState([]);
  const [selectedVariantId, setSelectedVariantId] = useState("");
  const [selectedColor, setSelectedColor] = useState("");
  const [selectedSize, setSelectedSize] = useState("");
  const [selectedVersion, setSelectedVersion] = useState("");

  // Promotions for this product
  const [productPromotions, setProductPromotions] = useState([]);

  const currentUserId = user?.id || user?.userId || user?.u_id;

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        setLoading(true);
        setError("");

        const [payload, relatedPayload] = await Promise.all([
          getProductById(id),
          getProducts({ page: 0, size: 8 }),
        ]);
        if (!payload) {
          setError("Không tìm thấy sản phẩm.");
          setProduct(null);
          setRelatedProducts([]);
          return;
        }

        setProduct(payload);

        const variantPayload = await getPublicProductVariants(id);
        const variantListRaw = Array.isArray(variantPayload) ? variantPayload : variantPayload?.data || [];
        const variantList = Array.isArray(variantListRaw) ? variantListRaw : [];
        setVariants(variantList);

        const defaultId = payload.defaultVariantId || payload.variantId;
        const preferred = variantList.find((item) => String(item.id) === String(defaultId));
        const firstActive = variantList.find((item) => item.isActive);
        const chosen = preferred || firstActive || variantList[0] || null;

        if (chosen) {
          setSelectedVariantId(chosen.id);
          setSelectedColor(chosen.color || "");
          setSelectedSize(chosen.size || "");
          setSelectedVersion(chosen.version || "");
        } else {
          setSelectedVariantId(defaultId || "");
          setSelectedColor("");
          setSelectedSize("");
          setSelectedVersion("");
        }

        const relatedItems = Array.isArray(relatedPayload)
          ? relatedPayload
          : relatedPayload?.content || relatedPayload?.data || [];

        setRelatedProducts(
          relatedItems
            .filter((item) => String(item.id) !== String(payload.id))
            .slice(0, 4)
        );

        let commentsPayload = [];
        let ratingsPayload = [];
        let summaryPayload = { averageRating: 0, ratingCount: 0, likeCount: 0 };

        // Avoid guest 401 -> interceptor redirect while still allowing product detail view.
        if (isLoggedIn) {
          [commentsPayload, ratingsPayload, summaryPayload] = await Promise.all([
            getCommentsByProduct(id),
            getRatingsByProduct(id),
            getCommentSummary(id),
          ]);
        }

        // Fetch promotions for this product
        try {
          const promoPayload = await getProductPromotions(id);
          setProductPromotions(Array.isArray(promoPayload) ? promoPayload : []);
        } catch {
          setProductPromotions([]);
        }
        setComments(Array.isArray(commentsPayload) ? commentsPayload : []);
        setRatings(Array.isArray(ratingsPayload) ? ratingsPayload : []);
        setCommentSummary({
          averageRating: Number(summaryPayload?.averageRating || 0),
          ratingCount: Number(summaryPayload?.ratingCount || 0),
          likeCount: Number(summaryPayload?.likeCount || 0),
        });

        // Check if current user has already rated this product
        if (isLoggedIn && isCustomer && currentUserId && Array.isArray(ratingsPayload)) {
          const userRated = ratingsPayload.some((r) => String(r.userId) === String(currentUserId));
          setHasUserRated(userRated);
        }

        if (isLoggedIn && isCustomer && currentUserId) {
          try {
            const liked = await isProductLikedByUser({ userId: currentUserId, productId: id });
            setLikedByCurrentUser(Boolean(liked));
          } catch {
            setLikedByCurrentUser(false);
          }
        } else {
          setLikedByCurrentUser(false);
        }
      } catch (err) {
        console.error(err);
        setError("Không thể tải sản phẩm. Vui lòng thử lại.");
        setProduct(null);
        setVariants([]);
        setComments([]);
        setRatings([]);
        setCommentSummary({ averageRating: 0, ratingCount: 0, likeCount: 0 });
        setHasUserRated(false);
      } finally {
        setLoading(false);
      }
    };

    fetchProduct();
  }, [id, currentUserId, isCustomer, isLoggedIn]);

  const isFavorite = useMemo(
    () => favorites.some((item) => String(item.id) === String(product?.id)),
    [favorites, product]
  );

  const selectedVariant = useMemo(() => {
    if (!Array.isArray(variants) || variants.length === 0) {
      return null;
    }
    return variants.find((item) => String(item.id) === String(selectedVariantId)) || null;
  }, [variants, selectedVariantId]);

  const colorOptions = useMemo(
    () => [...new Set(variants.map((item) => item.color).filter(Boolean))],
    [variants]
  );
  const sizeOptions = useMemo(
    () => [...new Set(variants.map((item) => item.size).filter(Boolean))],
    [variants]
  );
  const versionOptions = useMemo(
    () => [...new Set(variants.map((item) => item.version).filter(Boolean))],
    [variants]
  );

  useEffect(() => {
    if (!variants.length) {
      return;
    }

    const found = variants.find((item) => {
      const colorOk = selectedColor ? item.color === selectedColor : true;
      const sizeOk = selectedSize ? item.size === selectedSize : true;
      const versionOk = selectedVersion ? item.version === selectedVersion : true;
      return colorOk && sizeOk && versionOk;
    });

    if (found && String(found.id) !== String(selectedVariantId)) {
      setSelectedVariantId(found.id);
      setQuantity(1);
      setSelectedImage(0);
    }
  }, [variants, selectedColor, selectedSize, selectedVersion, selectedVariantId]);

  const galleryImages = useMemo(() => {
    const fromVariant = selectedVariant?.imageUrls?.length
      ? selectedVariant.imageUrls
      : selectedVariant?.imageUrl
        ? [selectedVariant.imageUrl]
        : [];
    const fromProduct = product?.imageUrls?.length
      ? product.imageUrls
      : product?.imageUrl || product?.image
        ? [product.imageUrl || product.image]
        : [];
    const merged = [...fromVariant, ...fromProduct].filter(Boolean);
    return merged.length ? merged : ["/images/placeholder.svg"];
  }, [selectedVariant, product]);

  const finalPrice = pickDisplayPrice(
    selectedVariant?.salePrice,
    selectedVariant?.price,
    product?.salePrice,
    product?.currentPrice,
    product?.price
  );
  const basePrice = pickDisplayPrice(selectedVariant?.price, product?.price, product?.currentPrice, finalPrice);

  const resolvedVariantId = selectedVariant?.id || product?.variantId || product?.defaultVariantId || product?.variant?.id;
  const stockQuantity = Number(selectedVariant?.stockQuantity ?? product?.stockQuantity ?? product?.stock ?? product?.variant?.stockQuantity ?? 0);
  const isOutOfStock = stockQuantity <= 0 || !resolvedVariantId;

  const hasVariants = variants.length > 0;

  const refreshCommentData = async () => {
    const [commentsPayload, ratingsPayload, summaryPayload] = await Promise.all([
      getCommentsByProduct(id),
      getRatingsByProduct(id),
      getCommentSummary(id),
    ]);
    setComments(Array.isArray(commentsPayload) ? commentsPayload : []);
    setRatings(Array.isArray(ratingsPayload) ? ratingsPayload : []);
    setCommentSummary({
      averageRating: Number(summaryPayload?.averageRating || 0),
      ratingCount: Number(summaryPayload?.ratingCount || 0),
      likeCount: Number(summaryPayload?.likeCount || 0),
    });
    if (isLoggedIn && isCustomer && currentUserId && Array.isArray(ratingsPayload)) {
      setHasUserRated(ratingsPayload.some((r) => String(r.userId) === String(currentUserId)));
    }
  };

  const resolveApiUrl = (url) => {
    if (!url) return null;
    try {
      new URL(url);
      return url;
    } catch {
      const baseOrigin = API_BASE_URL.replace(/\/api\/?$/, '');
      return url.startsWith('/') ? baseOrigin + url : baseOrigin + '/' + url;
    }
  };

  const handleSubmitComment = async () => {
    if (!isLoggedIn || !isCustomer || !currentUserId) {
      navigate("/login");
      return;
    }
    if (!commentText.trim()) {
      setCommentError("Vui lòng nhập nội dung bình luận.");
      return;
    }

    try {
      setCommentSubmitting(true);
      setCommentError("");
      await createComment({
        productId: id,
        content: commentText.trim(),
      });
      setCommentText("");
      await refreshCommentData();
    } catch (err) {
      const message = err?.message || "Không thể gửi bình luận lúc này.";
      setCommentError(message);
    } finally {
      setCommentSubmitting(false);
    }
  };

  const handleSubmitRating = async (ratingValue) => {
    if (!isLoggedIn || !isCustomer || !currentUserId) {
      navigate("/login");
      return;
    }
    if (!ratingValue || ratingValue < 1 || ratingValue > 5) {
      setRatingError("Vui lòng chọn từ 1 đến 5 sao.");
      return;
    }

    try {
      setRatingSubmitting(true);
      setRatingError("");
      await createRating({ productId: id, rating: ratingValue });
      setCommentRating(0);
      await refreshCommentData();
    } catch (err) {
      const message = err?.message || "Không thể gửi đánh giá lúc này.";
      setRatingError(message);
    } finally {
      setRatingSubmitting(false);
    }
  };

  const handleDeleteComment = async (commentId) => {
    if (!commentId || !currentUserId) {
      return;
    }
    try {
      await deleteComment({ commentId, userId: currentUserId });
      await refreshCommentData();
    } catch (err) {
      const message = err?.message || "Không thể xóa bình luận.";
      setCommentError(message);
    }
  };

  const handleToggleLike = async () => {
    if (!isLoggedIn || !isCustomer || !currentUserId) {
      navigate("/login");
      return;
    }
    if (likeBusy) {
      return;
    }

    try {
      setLikeBusy(true);
      if (likedByCurrentUser) {
        await unlikeProduct({ userId: currentUserId, productId: id });
        setLikedByCurrentUser(false);
      } else {
        await likeProduct({ userId: currentUserId, productId: id });
        setLikedByCurrentUser(true);
      }
      await refreshCommentData();
    } finally {
      setLikeBusy(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-transparent py-12">
        <div className="mx-auto max-w-6xl px-4 md:px-6">
          <div className="grid gap-8 md:grid-cols-2">
            <div className="skeleton h-[420px] rounded-3xl" />
            <div className="space-y-4">
              <div className="skeleton h-6 w-1/2" />
              <div className="skeleton h-10 w-3/4" />
              <div className="skeleton h-24 w-full" />
              <div className="skeleton h-12 w-1/2" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-screen bg-slate-50 py-12">
        <div className="mx-auto max-w-4xl px-4 text-center">
          <p className="mb-6 text-lg text-slate-700">{error || "Không tìm thấy sản phẩm."}</p>
          <button onClick={() => navigate("/products")} className="btn-primary px-7 py-3">
            Quay về cửa hàng
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 py-10 md:py-14">
      <div className="mx-auto max-w-6xl px-4 md:px-6">
        <button
          onClick={() => navigate(-1)}
          className="mb-8 inline-flex items-center gap-2 text-sm font-semibold text-slate-600 transition hover:text-blue-600"
        >
          <ArrowLeft size={16} /> Quay lại
        </button>

        <div className="grid gap-8 md:grid-cols-2">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35 }}
            className="space-y-3"
          >
            <div className="group relative overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
              <div className="aspect-square overflow-hidden bg-white">
                <img
                  src={galleryImages[selectedImage]}
                  alt={product.name}
                  onError={(e) => {
                    e.currentTarget.onerror = null;
                    e.currentTarget.src = "/images/placeholder.svg";
                  }}
                  className="h-full w-full cursor-zoom-in object-cover transition-transform duration-500 group-hover:scale-110"
                />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3">
              {galleryImages.map((image, index) => (
                <button
                  key={`${image}-${index}`}
                  onClick={() => setSelectedImage(index)}
                  className={`overflow-hidden rounded-xl border bg-white ${
                    selectedImage === index ? "border-blue-500" : "border-slate-200"
                  }`}
                >
                  <img
                    src={image}
                    alt={`Preview ${index + 1}`}
                    onError={(e) => {
                      e.currentTarget.onerror = null;
                      e.currentTarget.src = "/images/placeholder.svg";
                    }}
                    className="h-24 w-full object-cover"
                  />
                </button>
              ))}
            </div>

            {/* Promotions for this product - displayed below images */}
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
                              <span className={`text-[10px] font-medium px-1.5 py-0.5 rounded-full ${
                                isActive ? "bg-emerald-100 text-emerald-700" :
                                isUpcoming ? "bg-amber-100 text-amber-700" :
                                isInactive ? "bg-slate-200 text-slate-500" :
                                "bg-slate-200 text-slate-400"
                              }`}>
                                {isActive ? "Đang áp dụng" :
                                 isUpcoming ? "Sắp ra mắt" :
                                 isInactive ? "Đã tắt" : "Hết hạn"}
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
                              Dự kiến mở lại: {new Date(promo.plannedReopenAt).toLocaleString("vi-VN", { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" })}
                            </p>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, delay: 0.06 }}
            className="space-y-6"
          >
            <div>
              <p className="text-sm font-semibold uppercase tracking-wider text-blue-600">
                {product.category?.name || product.category || "Sản phẩm"}
              </p>
              <h1 className="mt-2 text-3xl font-extrabold leading-tight text-slate-900 md:text-4xl">{product.name}</h1>
              <div className="mt-3 flex items-center gap-2">
                {[...Array(5)].map((_, i) => (
                  <Star
                    key={i}
                    size={16}
                    className={i < Math.round(commentSummary.averageRating || 0) ? "fill-[#1E40AF] text-[#1E40AF]" : "text-[#334155]"}
                  />
                ))}
                <span className="text-sm text-slate-600">
                  {(commentSummary.averageRating || 0).toFixed(1)} ({commentSummary.ratingCount} đánh giá)
                </span>
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
              <p className="text-sm text-slate-600">Giá hiện tại</p>
              <p className="text-3xl font-black text-blue-700">
                {finalPrice.toLocaleString("vi-VN")} đ
              </p>
              {basePrice > finalPrice && (
                <p className="mt-1 text-sm text-slate-400 line-through">{basePrice.toLocaleString("vi-VN")} đ</p>
              )}
            </div>

            <p className="leading-relaxed text-slate-700">
              {product.description ||
                "Thiết kế độc đáo lấy cảm hứng từ anime, phù hợp trưng bày và làm quà tặng cho fan sưu tầm."}
            </p>

            <div className="rounded-2xl border border-slate-200 bg-white p-4 text-sm text-slate-600">
              <p className="font-semibold text-slate-900">Biến thể đang chọn</p>
              <p className="mt-1">Tồn kho: {stockQuantity > 0 ? `${stockQuantity} sản phẩm` : "Hết hàng"}</p>
              {selectedVariant && (
                <p className="mt-1">Thuộc tính: {[selectedVariant.color, selectedVariant.size, selectedVariant.version].filter(Boolean).join(" / ") || selectedVariant.sku}</p>
              )}
            </div>

            {hasVariants && (
              <div className="grid gap-3 rounded-2xl border border-slate-200 bg-white p-4 sm:grid-cols-3">
                <div>
                  <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-slate-500">Màu sắc</p>
                  <select
                    value={selectedColor}
                    onChange={(e) => setSelectedColor(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-800"
                  >
                    <option value="">Tất cả</option>
                    {colorOptions.map((color) => (
                      <option key={color} value={color}>{color}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-slate-500">Kích thước</p>
                  <select
                    value={selectedSize}
                    onChange={(e) => setSelectedSize(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-800"
                  >
                    <option value="">Tất cả</option>
                    {sizeOptions.map((size) => (
                      <option key={size} value={size}>{size}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-slate-500">Phiên bản</p>
                  <select
                    value={selectedVersion}
                    onChange={(e) => setSelectedVersion(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-800"
                  >
                    <option value="">Tất cả</option>
                    {versionOptions.map((version) => (
                      <option key={version} value={version}>{version}</option>
                    ))}
                  </select>
                </div>

                <div className="sm:col-span-3">
                  <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-slate-500">Chọn biến thể</p>
                  <select
                    value={selectedVariantId}
                    onChange={(e) => {
                      const nextId = e.target.value;
                      setSelectedVariantId(nextId);
                      const variant = variants.find((item) => String(item.id) === String(nextId));
                      setSelectedColor(variant?.color || "");
                      setSelectedSize(variant?.size || "");
                      setSelectedVersion(variant?.version || "");
                      setQuantity(1);
                      setSelectedImage(0);
                    }}
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-800"
                  >
                    {variants.map((variant) => (
                      <option key={variant.id} value={variant.id}>
                        {[variant.color, variant.size, variant.version].filter(Boolean).join(" / ") || variant.sku} - {pickDisplayPrice(variant.salePrice, variant.price).toLocaleString("vi-VN")} đ
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            )}

            <div>
              <p className="mb-2 text-sm font-semibold text-slate-800">Số lượng</p>
              <div className="inline-flex items-center rounded-xl border border-slate-300 bg-white">
                <button
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className="p-2.5 text-slate-600 hover:text-blue-600"
                >
                  <Minus size={16} />
                </button>
                <span className="min-w-[44px] text-center text-sm font-bold text-slate-900">{quantity}</span>
                <button
                  onClick={() => setQuantity((q) => Math.min(stockQuantity || q + 1, q + 1))}
                  className="p-2.5 text-slate-600 hover:text-blue-600"
                >
                  <Plus size={16} />
                </button>
              </div>
              <p className="mt-2 text-xs text-slate-500">{isOutOfStock ? "Tạm hết hàng" : `Có thể đặt tối đa ${stockQuantity} sản phẩm`}</p>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <button
                onClick={() => {
                  const cartPayload = {
                    ...product,
                    variantId: resolvedVariantId,
                    defaultVariantId: resolvedVariantId,
                    price: finalPrice,
                    salePrice: selectedVariant?.salePrice ?? product?.salePrice,
                    stockQuantity,
                    imageUrl: selectedVariant?.imageUrl || selectedVariant?.imageUrls?.[0] || product?.imageUrl || product?.image,
                    image: selectedVariant?.imageUrl || selectedVariant?.imageUrls?.[0] || product?.imageUrl || product?.image,
                    variant: selectedVariant || product?.variant,
                  };
                  addToCart(cartPayload, quantity);
                }}
                disabled={isOutOfStock}
                className={`w-full py-3 ${isOutOfStock ? "cursor-not-allowed rounded-xl bg-slate-600 font-bold text-slate-300" : "btn-primary"}`}
              >
                <ShoppingCart size={18} /> {isOutOfStock ? "Hết hàng" : "Thêm vào giỏ"}
              </button>

              <button
                onClick={() => {
                  if (isCustomer) {
                    handleToggleLike();
                  } else {
                    isFavorite ? removeFromFavorites(product.id) : addToFavorites(product);
                  }
                }}
                className={`w-full rounded-xl border px-6 py-3 font-bold transition ${
                  (isCustomer ? likedByCurrentUser : isFavorite)
                    ? "border-blue-600 bg-blue-600 text-white"
                    : "border-slate-300 bg-white text-slate-700 hover:border-blue-600 hover:text-blue-600"
                }`}
              >
                <span className="inline-flex items-center gap-2">
                  <Heart size={18} className={(isCustomer ? likedByCurrentUser : isFavorite) ? "fill-[#2563EB]" : ""} />
                  {isCustomer
                    ? `${likedByCurrentUser ? "Đã thích" : "Thích"} (${commentSummary.likeCount})`
                    : isFavorite
                      ? "Đã yêu thích"
                      : "Yêu thích"}
                </span>
              </button>
            </div>

            <div className="grid gap-3 rounded-2xl border border-slate-200 bg-white p-4 text-sm text-slate-700 sm:grid-cols-3">
              <div className="flex items-center gap-2"><ShieldCheck size={16} className="text-blue-600" /> Chính hãng</div>
              <div className="flex items-center gap-2"><Truck size={16} className="text-blue-600" /> Giao nhanh</div>
              <div className="flex items-center gap-2"><RotateCcw size={16} className="text-blue-600" /> Đổi trả 7 ngày</div>
            </div>
          </motion.div>
        </div>

        <section className="mt-14 space-y-8">

          {/* ══ ĐÁNH GIÁ SAO ══════════════════════════════════════════ */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="mb-5 flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50">
                <Star size={20} className="text-amber-500 fill-amber-500" />
              </div>
              <div>
                <h3 className="text-xl font-bold text-slate-900">Đánh giá sao</h3>
                <p className="text-sm text-slate-500">Cần đã nhận được hàng mới được đánh giá</p>
              </div>
            </div>

            {/* Rating summary + submit form */}
            <div className="grid gap-6 md:grid-cols-[auto_1fr] items-start">
              {/* Left: summary */}
              <div className="flex flex-col items-center justify-center rounded-2xl border border-slate-100 bg-slate-50 p-5 text-center min-w-[160px]">
                <p className="text-5xl font-black text-slate-900">
                  {(commentSummary.averageRating || 0).toFixed(1)}
                </p>
                <div className="mt-1.5 flex gap-0.5">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <Star key={star} size={14}
                      className={star <= Math.round(commentSummary.averageRating || 0) ? "fill-amber-400 text-amber-400" : "text-slate-300"} />
                  ))}
                </div>
                <p className="mt-1 text-sm text-slate-500">{commentSummary.ratingCount} đánh giá</p>
              </div>

              {/* Right: rating form */}
              <div className="space-y-4">
                {hasUserRated ? (
                  <div className="flex items-center gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3">
                    <div className="flex h-8 w-8 items-center justify-center rounded-full bg-emerald-500 text-white text-sm font-bold">✓</div>
                    <p className="text-sm font-semibold text-emerald-700">Bạn đã đánh giá sản phẩm này. Cảm ơn bạn!</p>
                  </div>
                ) : (
                  <>
                    <div className="space-y-2">
                      <p className="text-sm font-semibold text-slate-700">
                        {isLoggedIn && isCustomer ? "Chọn số sao để đánh giá sản phẩm:" : "Đăng nhập để đánh giá sản phẩm"}
                      </p>
                      {!isLoggedIn && (
                        <button
                          type="button"
                          onClick={() => navigate("/login")}
                          className="inline-flex items-center gap-2 rounded-lg border border-blue-200 bg-blue-50 px-3 py-1.5 text-xs font-semibold text-blue-700 transition hover:border-blue-300 hover:bg-blue-100"
                        >
                          Đăng nhập để đánh giá
                        </button>
                      )}
                      <div className="flex items-center gap-2">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <button
                            key={`rating-star-${star}`}
                            type="button"
                            onClick={() => isLoggedIn && isCustomer ? setCommentRating(star) : navigate("/login")}
                            disabled={!isLoggedIn || !isCustomer || ratingSubmitting}
                            className={`rounded-lg p-1 transition ${!isLoggedIn || !isCustomer || ratingSubmitting ? "cursor-not-allowed opacity-60" : "hover:scale-110 cursor-pointer"}`}
                          >
                            <Star
                              size={32}
                              className={star <= commentRating ? "fill-amber-400 text-amber-400" : "text-slate-300"}
                            />
                          </button>
                        ))}
                        {commentRating > 0 && (
                          <span className="ml-2 rounded-full bg-amber-50 border border-amber-200 px-3 py-1 text-sm font-semibold text-amber-700">
                            {commentRating} / 5 sao
                          </span>
                        )}
                      </div>
                    </div>
                    <button
                      onClick={() => handleSubmitRating(commentRating)}
                      disabled={ratingSubmitting || commentRating === 0}
                      className={`rounded-xl px-6 py-2.5 text-sm font-bold transition ${
                        ratingSubmitting || commentRating === 0
                          ? "cursor-not-allowed bg-slate-200 text-slate-400"
                          : "bg-amber-500 hover:bg-amber-600 text-white shadow-sm"
                      }`}
                    >
                      {ratingSubmitting ? "Đang gửi..." : "Gửi đánh giá"}
                    </button>
                    {ratingError && (
                      <p className="text-sm text-rose-500">{ratingError}</p>
                    )}
                  </>
                )}
              </div>
            </div>

            {/* Rating list */}
            {ratings.length > 0 ? (
              <div className="mt-6 space-y-3">
                <h4 className="text-sm font-bold text-slate-600 uppercase tracking-wide">Danh sách đánh giá</h4>
                {ratings.map((rating) => (
                  <div key={rating.id} className="flex items-start gap-3 rounded-xl border border-slate-100 bg-slate-50/50 p-3">
                    {rating.userAvatar ? (
                      <img src={resolveApiUrl(rating.userAvatar)} alt="" className="h-9 w-9 rounded-full object-cover" onError={(e) => { e.currentTarget.onerror = null; e.currentTarget.style.display = "none"; }} />
                    ) : (
                      <div className="h-9 w-9 rounded-full bg-indigo-100 text-indigo-600 flex items-center justify-center text-sm font-bold flex-shrink-0">
                        {(rating.userName || "U")[0]?.toUpperCase()}
                      </div>
                    )}
                    <div className="flex-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-sm font-semibold text-slate-800">{rating.userName || "Khách hàng"}</span>
                        <div className="flex gap-0.5">
                          {[...Array(5)].map((_, i) => (
                            <Star key={`${rating.id}-s-${i}`} size={11}
                              className={i < Number(rating.rating || 0) ? "fill-amber-400 text-amber-400" : "text-slate-300"} />
                          ))}
                        </div>
                        <span className="text-xs text-slate-400">
                          {rating.createDate ? new Date(rating.createDate).toLocaleString("vi-VN") : ""}
                        </span>
                        {String(rating.userId) === String(currentUserId) && rating.canDelete && (
                          <button type="button" onClick={() => handleDeleteComment(rating.id)}
                            className="text-xs font-semibold text-rose-400 hover:text-rose-600 ml-auto">Xóa</button>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="mt-5 text-center text-sm text-slate-400 py-4 border-t border-slate-100">
                Chưa có đánh giá sao nào cho sản phẩm này.
              </p>
            )}
          </div>

          {/* ══ BÌNH LUẬN ══════════════════════════════════════════════ */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="mb-5 flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50">
                <MessageSquareText size={20} className="text-blue-600" />
              </div>
              <div>
                <h3 className="text-xl font-bold text-slate-900">Bình luận</h3>
                <p className="text-sm text-slate-500">Không cần mua hàng — bình luận thoải mái</p>
              </div>
            </div>

            {/* Comment form */}
            <div className="space-y-3">
              <textarea
                value={commentText}
                onChange={(e) => { setCommentText(e.target.value); setCommentError(""); }}
                rows={3}
                placeholder={isLoggedIn && isCustomer ? "Chia sẻ cảm nhận, câu hỏi hoặc góp ý của bạn..." : "Đăng nhập để viết bình luận"}
                disabled={!isLoggedIn || !isCustomer || commentSubmitting}
                className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-800 outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-200 transition resize-none"
              />
              {!isLoggedIn && (
                <div className="rounded-xl border border-blue-200 bg-blue-50 px-3 py-2">
                  <p className="text-xs text-blue-800">
                    Bạn cần đăng nhập để gửi bình luận.
                  </p>
                  <button
                    type="button"
                    onClick={() => navigate("/login")}
                    className="mt-2 inline-flex items-center gap-2 rounded-lg border border-blue-200 bg-white px-3 py-1.5 text-xs font-semibold text-blue-700 transition hover:bg-blue-100"
                  >
                    Đăng nhập để bình luận
                  </button>
                </div>
              )}
              {commentError && (
                <p className="text-sm text-rose-500 flex items-center gap-1">
                  <AlertCircle size={14} /> {commentError}
                </p>
              )}
              <div className="flex items-center justify-between">
                <p className="text-xs text-slate-400">Bình luận không giới hạn — ai cũng có thể bình luận.</p>
                <button
                  onClick={handleSubmitComment}
                  disabled={commentSubmitting || !commentText.trim()}
                  className={`rounded-xl px-5 py-2 text-sm font-bold transition flex items-center gap-2 ${
                    commentSubmitting || !commentText.trim()
                      ? "cursor-not-allowed bg-slate-200 text-slate-400"
                      : "bg-blue-600 hover:bg-blue-700 text-white shadow-sm"
                  }`}
                >
                  <Send size={14} />
                  {commentSubmitting ? "Đang gửi..." : "Gửi bình luận"}
                </button>
              </div>
            </div>
          </div>

          {/* ══ DANH SÁCH BÌNH LUẬN ══════════════════════════════════ */}
          {comments.length > 0 && (
            <div className="space-y-3">
              <h4 className="text-base font-bold text-slate-700">{comments.length} bình luận</h4>
              <div className="grid gap-3">
                {comments.map((review) => (
                  <article key={review.id} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
                    <div className="mb-2 flex items-start justify-between gap-2">
                      <div className="flex items-start gap-3">
                        {review.userAvatar ? (
                          <img src={resolveApiUrl(review.userAvatar)} alt={review.userName || "Avatar"}
                            className="h-10 w-10 rounded-full object-cover"
                            onError={(e) => { e.currentTarget.onerror = null; e.currentTarget.style.display = "none"; }} />
                        ) : (
                          <div className="h-10 w-10 flex items-center justify-center rounded-full bg-blue-100 text-blue-600 font-bold flex-shrink-0">
                            {(review.userName || "U")[0]?.toUpperCase()}
                          </div>
                        )}
                        <div>
                          <p className="font-semibold text-slate-900">{review.userName || "Khách hàng"}</p>
                          <p className="text-xs text-slate-400">{review.createDate ? new Date(review.createDate).toLocaleString("vi-VN") : ""}</p>
                        </div>
                      </div>
                      {review.canDelete && (
                        <button type="button" onClick={() => handleDeleteComment(review.id)}
                          className="text-xs font-semibold text-rose-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg px-2 py-1 transition">
                          Xóa
                        </button>
                      )}
                    </div>
                    <p className="text-sm text-slate-700 whitespace-pre-wrap">{review.content}</p>
                    {review.staffReply && (
                      <div className="mt-3 rounded-xl border border-sky-200 bg-sky-50 px-3 py-2">
                        <p className="text-xs font-semibold text-sky-700">
                          Phản hồi từ shop{review.staffRepliedBy ? ` (${review.staffRepliedBy})` : ""}
                          {review.staffRepliedAt ? ` • ${new Date(review.staffRepliedAt).toLocaleString("vi-VN")}` : ""}
                        </p>
                        <p className="mt-1 text-sm text-sky-900">{review.staffReply}</p>
                      </div>
                    )}
                  </article>
                ))}
              </div>
            </div>
          )}

          {comments.length === 0 && (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center">
              <MessageSquareText size={32} className="text-slate-300 mx-auto mb-2" />
              <p className="text-slate-400 text-sm">Chưa có bình luận nào. Hãy là người đầu tiên!</p>
            </div>
          )}
        </section>

        {relatedProducts.length > 0 && (
          <section className="mt-14">
            <h2 className="mb-5 text-2xl font-extrabold text-slate-900">Sản phẩm liên quan</h2>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 md:gap-6">
              {relatedProducts.map((item) => (
                <ProductCard key={item.id} product={item} />
              ))}
            </div>
          </section>
        )}

        {/* Related Products - Frequently Bought Together */}
        <RelatedProducts productId={id} />
      </div>
    </div>
  );
}

