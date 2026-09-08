import { useEffect, useMemo, useState } from "react";
import { Heart, Loader2, Sparkles } from "lucide-react";
import { getCartRecommendations, getHomeRecommendations } from "../../../api/recommendationApi";
import ProductCard from "../../../shared/components/UI/ProductCard";
import { useApp } from "../../../app/providers/useApp";

export default function FavoritesRecommendations({ favoriteProductIds = [] }) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const { addToCart, addToFavorites } = useApp();

  const ids = useMemo(
    () => (Array.isArray(favoriteProductIds) ? favoriteProductIds.filter(Boolean) : []),
    [favoriteProductIds]
  );

  useEffect(() => {
    if (ids.length === 0) {
      setItems([]);
      return;
    }

    const load = async () => {
      setLoading(true);
      try {
        const recRes = await getCartRecommendations(ids);
        let recommendations = Array.isArray(recRes?.data) ? recRes.data : [];

        if (!recommendations.length) {
          const homeRes = await getHomeRecommendations(6);
          recommendations = Array.isArray(homeRes?.data) ? homeRes.data : [];
        }

        const idSet = new Set(ids);
        const filtered = recommendations.filter((product) => !idSet.has(product?.id));
        setItems(filtered.slice(0, 4));
      } catch (error) {
        console.warn("Favorites recommendations unavailable", error);
        setItems([]);
      } finally {
        setLoading(false);
      }
    };

    load();
  }, [ids]);

  if (ids.length === 0) {
    return null;
  }

  if (loading) {
    return (
      <div className="neo-panel rounded-2xl p-6">
        <div className="mb-3 flex items-center gap-2 text-slate-700">
          <Sparkles size={18} className="text-amber-500" />
          <h3 className="text-lg font-bold">Gợi ý theo sản phẩm yêu thích</h3>
        </div>
        <div className="flex items-center gap-2 py-4 text-sm text-slate-500">
          <Loader2 size={16} className="animate-spin" />
          Đang tải gợi ý...
        </div>
      </div>
    );
  }

  if (!items.length) {
    return null;
  }

  return (
    <div className="neo-panel rounded-2xl p-6">
      <div className="mb-3 flex items-center gap-2 text-slate-700">
        <Heart size={18} className="text-rose-500" />
        <h3 className="text-lg font-bold">Bạn có thể thích thêm</h3>
      </div>
      <p className="mb-4 text-sm text-slate-500">Gợi ý dựa trên danh sách yêu thích hiện tại của bạn.</p>

      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        {items.map((product) => (
          <ProductCard
            key={product.id}
            product={product}
            onAddToCart={addToCart}
            onAddToWishlist={addToFavorites}
          />
        ))}
      </div>
    </div>
  );
}
