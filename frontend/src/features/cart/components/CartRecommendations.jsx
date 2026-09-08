import { useEffect, useMemo, useState } from "react";
import { Sparkles, Loader2, ShoppingCart, X } from "lucide-react";
import { getCartRecommendations, getHomeRecommendations } from "../../../api/recommendationApi";
import ProductCard from "../../../shared/components/UI/ProductCard";
import { useApp } from "../../../app/providers/useApp";

/**
 * CartRecommendations - Hiển thị gợi ý sản phẩm dựa trên giỏ hàng.
 * Xuất hiện khi người dùng đã đăng nhập và có sản phẩm trong giỏ.
 */
export default function CartRecommendations({ cartProductIds = [] }) {
  const [recommendations, setRecommendations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [visible, setVisible] = useState(true);
  const { addToCart, addToFavorites } = useApp();

  const getProductId = (product) =>
    String(product?.productId ?? product?.id ?? product?.product_id ?? "");
  const cartProductKey = useMemo(() => cartProductIds.map((id) => String(id)).join(","), [cartProductIds]);

  useEffect(() => {
    const ids = cartProductKey ? cartProductKey.split(",").filter(Boolean) : [];
    if (ids.length === 0) {
      setRecommendations([]);
      setLoading(false);
      return;
    }

    const fetchRecommendations = async () => {
      try {
        setLoading(true);
        const cartIdSet = new Set(ids);

        const normalizeAndFilter = (list) => {
          const source = Array.isArray(list) ? list : [];
          const seen = new Set();

          return source.filter((item) => {
            const id = getProductId(item);
            if (!id) return false;
            if (cartIdSet.has(id)) return false;
            if (seen.has(id)) return false;
            seen.add(id);
            return true;
          });
        };

        const res = await getCartRecommendations(ids);
        let items = normalizeAndFilter(res?.data);

        if (items.length < 4) {
          const homeRes = await getHomeRecommendations(4);
          const fallback = normalizeAndFilter(homeRes?.data);
          const existingIds = new Set(items.map((item) => getProductId(item)));

          for (const candidate of fallback) {
            const id = getProductId(candidate);
            if (!existingIds.has(id)) {
              items.push(candidate);
              existingIds.add(id);
            }
            if (items.length >= 4) break;
          }
        }

        setRecommendations(items.slice(0, 4));
      } catch (error) {
        console.warn("Cart recommendations unavailable:", error);
        setRecommendations([]);
      } finally {
        setLoading(false);
      }
    };

    fetchRecommendations();
  }, [cartProductKey]);

  const handleAddToCart = (product) => {
    addToCart(product, 1);
  };

  const handleAddToWishlist = (product) => {
    addToFavorites(product);
  };

  if (loading) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="mb-4 flex items-center gap-2">
          <Sparkles size={20} className="text-accent animate-pulse" />
          <h3 className="font-bold text-content-primary">Gợi ý cho bạn</h3>
        </div>
        <div className="flex items-center justify-center py-8">
          <Loader2 className="animate-spin text-primary" size={24} />
          <span className="ml-2 text-sm text-content-tertiary">Đang tải gợi ý...</span>
        </div>
      </div>
    );
  }

  if (!visible || recommendations.length === 0) {
    return null;
  }

  return (
    <div className="rounded-2xl border border-accent/30 bg-gradient-to-br from-white to-accent/5 p-6 shadow-sm">
      {/* Header */}
      <div className="mb-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Sparkles size={20} className="text-accent animate-pulse" />
          <h3 className="font-bold text-content-primary">
            Thường mua cùng với giỏ hàng
          </h3>
        </div>
        <button
          onClick={() => setVisible(false)}
          className="rounded-full p-1 text-content-tertiary hover:bg-surface-secondary hover:text-content-primary"
          title="Ẩn gợi ý"
        >
          <X size={16} />
        </button>
      </div>

      <p className="mb-4 text-sm text-content-tertiary">
        Dựa trên các sản phẩm bạn đã chọn, đây là những gợi ý dành cho bạn:
      </p>

      {/* Product grid */}
      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        {recommendations.map((product) => (
          <div key={product.id} className="relative">
            <ProductCard
              product={product}
              onAddToCart={handleAddToCart}
              onAddToWishlist={handleAddToWishlist}
            />
          </div>
        ))}
      </div>

      {/* Footer hint */}
      <div className="mt-4 flex items-center justify-center gap-2 text-xs text-content-tertiary">
        <ShoppingCart size={12} />
        <span>Gợi ý từ thuật toán FP-Growth — sản phẩm thường mua cùng nhau</span>
      </div>
    </div>
  );
}
