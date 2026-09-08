import { useEffect, useState, useRef } from "react";
import { ChevronLeft, ChevronRight, Sparkles, Loader2 } from "lucide-react";
import { getProductRecommendations } from "../../api/recommendationApi";
import ProductCard from "../components/UI/ProductCard";
import { useApp } from "../../app/providers/useApp";

/**
 * RelatedProducts Component - Hiển thị sản phẩm gợi ý
 *
 * Lấy dữ liệu từ endpoint /api/products/{id}/recommendations
 * Sử dụng Tailwind CSS với phong cách Anime/Otaku
 */
export default function RelatedProducts({ productId }) {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const scrollRef = useRef(null);
  const { addToCart, addToFavorites } = useApp();

  const itemsPerPage = {
    mobile: 1,
    tablet: 2,
    desktop: 4,
  };

  const [screenSize, setScreenSize] = useState("desktop");

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth < 640) setScreenSize("mobile");
      else if (window.innerWidth < 1024) setScreenSize("tablet");
      else setScreenSize("desktop");
    };

    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  useEffect(() => {
    if (!productId) return;

    const fetchRecommendations = async () => {
      try {
        setLoading(true);
        setError(null);
        const response = await getProductRecommendations(productId);
        const recommendedProducts = Array.isArray(response?.data) ? response.data : [];
        setProducts(recommendedProducts);
      } catch (err) {
        console.error("Failed to fetch recommendations:", err);
        setError("Không thể tải sản phẩm gợi ý");
        setProducts([]);
      } finally {
        setLoading(false);
      }
    };

    fetchRecommendations();
  }, [productId]);

  const handleScroll = (direction) => {
    if (!scrollRef.current) return;

    const scrollAmount = scrollRef.current.offsetWidth;
    scrollRef.current.scrollBy({
      left: direction === "left" ? -scrollAmount : scrollAmount,
      behavior: "smooth",
    });
  };

  const handleAddToCart = (product) => {
    addToCart(product, 1);
  };

  const handleAddToWishlist = (product) => {
    addToFavorites(product);
  };

  if (loading) {
    return (
      <div className="py-8">
        <div className="flex items-center gap-2 mb-6">
          <Sparkles className="text-accent" size={24} />
          <h2 className="text-2xl font-bold text-content-primary">Sản phẩm thường mua cùng</h2>
        </div>
        <div className="flex items-center justify-center py-12">
          <Loader2 className="animate-spin text-primary" size={32} />
          <span className="ml-3 text-content-tertiary">Đang tải gợi ý...</span>
        </div>
      </div>
    );
  }

  if (error || products.length === 0) {
    return (
      <div className="py-8">
        <div className="flex items-center gap-2 mb-6">
          <Sparkles className="text-accent" size={24} />
          <h2 className="text-2xl font-bold text-content-primary">Sản phẩm thường mua cùng</h2>
        </div>
        <div className="text-center py-8 bg-surface-primary rounded-2xl border border-border">
          <p className="text-content-tertiary">
            {error || "Chưa có sản phẩm gợi ý cho sản phẩm này"}
          </p>
        </div>
      </div>
    );
  }

  const visibleProducts = products.slice(0, 8);

  return (
    <div className="py-8">
      {/* Header */}
      <div className="flex items-center gap-2 mb-6">
        <Sparkles className="text-accent animate-pulse" size={24} />
        <h2 className="text-2xl font-bold text-content-primary">
          Sản phẩm thường mua cùng
        </h2>
      </div>

      {/* Slider Controls */}
      <div className="relative">
        {/* Navigation Buttons */}
        {visibleProducts.length > itemsPerPage[screenSize] && (
          <>
            <button
              onClick={() => handleScroll("left")}
              className="absolute left-0 top-1/2 -translate-y-1/2 z-10 -ml-3 w-10 h-10 rounded-full bg-white border border-border shadow-lg flex items-center justify-center text-content-primary hover:bg-primary hover:text-white hover:border-primary transition-all duration-200"
            >
              <ChevronLeft size={20} />
            </button>
            <button
              onClick={() => handleScroll("right")}
              className="absolute right-0 top-1/2 -translate-y-1/2 z-10 -mr-3 w-10 h-10 rounded-full bg-white border border-border shadow-lg flex items-center justify-center text-content-primary hover:bg-primary hover:text-white hover:border-primary transition-all duration-200"
            >
              <ChevronRight size={20} />
            </button>
          </>
        )}

        {/* Products Scroll Container */}
        <div
          ref={scrollRef}
          className="flex gap-4 overflow-x-auto scrollbar-hide pb-4 px-2 snap-x snap-mandatory"
          style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
        >
          {visibleProducts.map((product, index) => (
            <div
              key={product.id || index}
              className={`flex-shrink-0 snap-center ${
                screenSize === "mobile"
                  ? "w-full"
                  : screenSize === "tablet"
                  ? "w-1/2"
                  : "w-1/4 w-[280px]"
              }`}
            >
              <ProductCard
                product={product}
                onAddToCart={handleAddToCart}
                onAddToWishlist={handleAddToWishlist}
              />
            </div>
          ))}
        </div>

        {/* Dot Indicators */}
        <div className="flex justify-center gap-2 mt-4">
          {Array.from({ length: Math.ceil(visibleProducts.length / itemsPerPage[screenSize]) }).map(
            (_, i) => (
              <button
                key={i}
                onClick={() => {
                  setCurrentIndex(i);
                  if (scrollRef.current) {
                    const scrollAmount = scrollRef.current.offsetWidth;
                    scrollRef.current.scrollTo({
                      left: i * scrollAmount,
                      behavior: "smooth",
                    });
                  }
                }}
                className={`w-2 h-2 rounded-full transition-all duration-200 ${
                  currentIndex === i
                    ? "bg-primary w-6"
                    : "bg-border hover:bg-primary/50"
                }`}
              />
            )
          )}
        </div>
      </div>

      {/* Anime Style Decorations */}
      <div className="mt-8 flex justify-center gap-2">
        <span className="px-3 py-1 bg-gradient-to-r from-accent to-primary rounded-full text-xs font-medium text-white">
          ✨ Thường mua cùng nhau
        </span>
        <span className="px-3 py-1 bg-surface-secondary rounded-full text-xs font-medium text-content-tertiary">
          {products.length} sản phẩm
        </span>
      </div>
    </div>
  );
}
