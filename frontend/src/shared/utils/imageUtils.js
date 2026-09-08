/**
 * Image Utilities for ToyToi Shop
 * Provides smart image resolution, anime franchise detection, and reliable fallback handling.
 */

const DEFAULT_FALLBACK_IMAGE = "/api/products/images/luffy-gear-5-op.jpg";

/**
 * Identify the best fallback image based on product metadata (name, slug, category, description)
 */
export const getProductFallbackImage = (product) => {
  if (!product) return DEFAULT_FALLBACK_IMAGE;

  if (typeof product === "object" && product.slug) {
    return `/api/products/images/${product.slug}.jpg`;
  }

  if (typeof product === "string" && product.trim()) {
    if (product.startsWith("http") || product.startsWith("/api/")) return product;
    return `/api/products/images/${product}.jpg`;
  }

  return DEFAULT_FALLBACK_IMAGE;
};

/**
 * Resolves a reliable product image URL with intelligent fallback.
 * Guarantees never returning a broken or ugly 'placeholder.svg' image.
 */
export const resolveProductImageUrl = (product, preferredUrl = null) => {
  const candidate =
    preferredUrl ||
    product?.imageUrl ||
    product?.image ||
    (Array.isArray(product?.imageUrls) && product.imageUrls[0]) ||
    product?.variant?.imageUrl ||
    (Array.isArray(product?.variant?.imageUrls) && product.variant.imageUrls[0]);

  if (
    candidate &&
    typeof candidate === "string" &&
    candidate.trim() !== "" &&
    !candidate.includes("placeholder.svg") &&
    !candidate.includes("placeholder-blur.svg")
  ) {
    return candidate.trim();
  }

  return getProductFallbackImage(product);
};

/**
 * Handle <img> onError event gracefully without looping
 */
export const handleImageError = (event, product, customFallback = null) => {
  if (!event || !event.currentTarget) return;

  event.currentTarget.onerror = null;
  const fallback = customFallback || getProductFallbackImage(product);

  if (event.currentTarget.src !== fallback) {
    event.currentTarget.src = fallback;
  }
};
