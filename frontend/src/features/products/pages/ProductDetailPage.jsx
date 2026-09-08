import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowLeft } from "lucide-react";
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
import { getProductFallbackImage } from "../../../shared/utils/imageUtils";

import ProductGallery from "../components/detail/ProductGallery";
import ProductPurchaseSection from "../components/detail/ProductPurchaseSection";
import ProductReviewSection from "../components/detail/ProductReviewSection";
import ProductCommentSection from "../components/detail/ProductCommentSection";

const toNumber = (value) => {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : 0;
};

const pickDisplayPrice = (...candidates) => {
  const normalized = candidates.map(toNumber).filter((value) => value > 0);
  if (normalized.length > 0) return normalized[0];
  return toNumber(candidates.find((value) => Number.isFinite(Number(value))) ?? 0);
};

export default function ProductDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const {
    addToCart,
    favorites,
    addToFavorites,
    removeFromFavorites,
    isLoggedIn,
    isCustomer,
    user,
  } = useApp();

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
  const [productPromotions, setProductPromotions] = useState([]);

  const currentUserId = user?.id || user?.userId || user?.u_id;
  const isFavorite = favorites.some((fav) => String(fav.id) === String(product?.id));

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
        }

        const relatedListRaw = Array.isArray(relatedPayload)
          ? relatedPayload
          : relatedPayload?.content || relatedPayload?.data || [];
        const relatedList = Array.isArray(relatedListRaw) ? relatedListRaw : [];
        setRelatedProducts(relatedList.filter((item) => String(item.id) !== String(id)).slice(0, 4));

        await refreshCommentData();

        if (isLoggedIn && isCustomer && currentUserId) {
          try {
            const liked = await isProductLikedByUser({ userId: currentUserId, productId: id });
            setLikedByCurrentUser(Boolean(liked?.liked ?? liked));
          } catch {
            setLikedByCurrentUser(false);
          }
        }
      } catch (err) {
        setError(err?.message || "Không thể tải chi tiết sản phẩm.");
      } finally {
        setLoading(false);
      }
    };

    fetchProduct();
  }, [id, currentUserId, isLoggedIn, isCustomer]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!id) return;
    getProductPromotions(id)
      .then((promos) => setProductPromotions(Array.isArray(promos) ? promos : []))
      .catch(() => setProductPromotions([]));
  }, [id]);

  const selectedVariant = useMemo(() => {
    if (!variants.length) return null;
    return variants.find((item) => String(item.id) === String(selectedVariantId)) || variants[0] || null;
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
    if (!variants.length) return;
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
    const merged = [...fromVariant, ...fromProduct]
      .filter(Boolean)
      .filter((u) => !u.includes("placeholder.svg") && !u.includes("placeholder-blur.svg"));
    return merged.length ? merged : [getProductFallbackImage(product)];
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
    if (url.startsWith("/images/") || url.startsWith("/assets/") || url.startsWith("data:") || url.startsWith("blob:")) {
      return url;
    }
    try {
      new URL(url);
      return url;
    } catch {
      const baseOrigin = API_BASE_URL.replace(/\/api\/?$/, "");
      return url.startsWith("/") ? baseOrigin + url : baseOrigin + "/" + url;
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
      await createComment({ productId: id, content: commentText.trim() });
      setCommentText("");
      await refreshCommentData();
    } catch (err) {
      setCommentError(err?.message || "Không thể gửi bình luận lúc này.");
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
      setRatingError(err?.message || "Không thể gửi đánh giá lúc này.");
    } finally {
      setRatingSubmitting(false);
    }
  };

  const handleDeleteComment = async (commentId) => {
    if (!commentId || !currentUserId) return;
    try {
      await deleteComment({ commentId, userId: currentUserId });
      await refreshCommentData();
    } catch (err) {
      setCommentError(err?.message || "Không thể xóa bình luận.");
    }
  };

  const handleToggleLike = async () => {
    if (!isLoggedIn || !isCustomer || !currentUserId) {
      navigate("/login");
      return;
    }
    if (likeBusy) return;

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

  const handleAddToCart = () => {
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
          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35 }}>
            <ProductGallery
              product={product}
              galleryImages={galleryImages}
              selectedImage={selectedImage}
              onSelectImage={setSelectedImage}
              productPromotions={productPromotions}
            />
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35, delay: 0.06 }}>
            <ProductPurchaseSection
              product={product}
              commentSummary={commentSummary}
              finalPrice={finalPrice}
              basePrice={basePrice}
              stockQuantity={stockQuantity}
              isOutOfStock={isOutOfStock}
              selectedVariant={selectedVariant}
              variants={variants}
              selectedVariantId={selectedVariantId}
              onSelectVariant={(nextId) => {
                setSelectedVariantId(nextId);
                const v = variants.find((item) => String(item.id) === String(nextId));
                setSelectedColor(v?.color || "");
                setSelectedSize(v?.size || "");
                setSelectedVersion(v?.version || "");
                setQuantity(1);
                setSelectedImage(0);
              }}
              selectedColor={selectedColor}
              onSelectColor={setSelectedColor}
              colorOptions={colorOptions}
              selectedSize={selectedSize}
              onSelectSize={setSelectedSize}
              sizeOptions={sizeOptions}
              selectedVersion={selectedVersion}
              onSelectVersion={setSelectedVersion}
              versionOptions={versionOptions}
              quantity={quantity}
              onQuantityChange={setQuantity}
              onAddToCart={handleAddToCart}
              onToggleLike={() => (isCustomer ? handleToggleLike() : isFavorite ? removeFromFavorites(product.id) : addToFavorites(product))}
              isLiked={isCustomer ? likedByCurrentUser : isFavorite}
              likeCount={commentSummary.likeCount}
            />
          </motion.div>
        </div>

        {/* Reviews and Comments Section */}
        <section className="mt-14 space-y-8">
          <ProductReviewSection
            commentSummary={commentSummary}
            hasUserRated={hasUserRated}
            isLoggedIn={isLoggedIn}
            isCustomer={isCustomer}
            commentRating={commentRating}
            onSelectStar={setCommentRating}
            onSubmitRating={handleSubmitRating}
            ratingSubmitting={ratingSubmitting}
            ratingError={ratingError}
            ratings={ratings}
            currentUserId={currentUserId}
            onDeleteReview={handleDeleteComment}
            onNavigateLogin={() => navigate("/login")}
            resolveApiUrl={resolveApiUrl}
          />

          <ProductCommentSection
            comments={comments}
            commentText={commentText}
            onCommentTextChange={setCommentText}
            onSubmitComment={handleSubmitComment}
            commentSubmitting={commentSubmitting}
            commentError={commentError}
            isLoggedIn={isLoggedIn}
            isCustomer={isCustomer}
            currentUserId={currentUserId}
            onDeleteComment={handleDeleteComment}
            onNavigateLogin={() => navigate("/login")}
            resolveApiUrl={resolveApiUrl}
          />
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

        <RelatedProducts productId={id} />
      </div>
    </div>
  );
}
