import { useEffect, useMemo, useState } from "react";
import { getProducts, getBestSellers, getNewArrivals } from "../../../features/products/api/productApi";
import { getActiveBanners } from "../../../features/admin/api/bannerApi";
import { getCategories } from "../../../features/products/api/categoryApi";
import { getPersonalizedRecommendations } from "../../../api/recommendationApi";
import { getMostLikedProducts, getTopRatedProducts } from "../../../api/communityApi";
import ProductModal from "../../../features/products/components/ProductModal";
import HomeBanner from "../../../components/home/HomeBanner";
import HomeTrustBadges from "../../../components/home/HomeTrustBadges";
import HomeFlashSale from "../../../components/home/HomeFlashSale";
import HomeNewArrivals from "../../../components/home/HomeNewArrivals";
import HomeCategories from "../../../components/home/HomeCategories";
import HomeBestSellers from "../../../components/home/HomeBestSellers";
import HomeCommunitySection from "../../../components/home/HomeCommunitySection";
import HomePersonalizedFeed from "../../../components/home/HomePersonalizedFeed";
import { useApp } from "../../../app/providers/useApp";

export default function Home() {
  const [products, setProducts] = useState([]);
  const [newArrivalProducts, setNewArrivalProducts] = useState([]);
  const [banners, setBanners] = useState([]);
  const [recommended, setRecommended] = useState([]);
  const [bestSellerProducts, setBestSellerProducts] = useState([]);
  const [topRatedProducts, setTopRatedProducts] = useState([]);
  const [mostLikedProducts, setMostLikedProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [recLoading, setRecLoading] = useState(false);
  const { addToCart, addToFavorites } = useApp();
  const [quickViewProduct, setQuickViewProduct] = useState(null);

  useEffect(() => {
    const fetchHomeData = async () => {
      try {
        setLoading(true);
        setRecLoading(true);
        const [
          productData,
          newArrivalsData,
          bannerData,
          bestSellerData,
          categoryData,
          topRatedData,
          mostLikedData
        ] = await Promise.all([
          getProducts({ page: 0, size: 12 }),
          getNewArrivals(8),
          getActiveBanners(),
          getBestSellers(8),
          getCategories(),
          getTopRatedProducts(8),
          getMostLikedProducts(8),
        ]);

        const productPayload = productData?.data || productData;
        const productList = Array.isArray(productPayload) ? productPayload : productPayload?.content || [];
        setProducts(productList);

        const newArrivalsPayload = newArrivalsData?.data || newArrivalsData || [];
        setNewArrivalProducts(Array.isArray(newArrivalsPayload) ? newArrivalsPayload : []);

        const bannerList = Array.isArray(bannerData) ? bannerData : (bannerData?.data ?? []);
        setBanners(Array.isArray(bannerList) ? bannerList : []);

        const catList = Array.isArray(categoryData) ? categoryData : (categoryData?.data ?? []);
        setCategories(Array.isArray(catList) ? catList : []);

        const bsPayload = bestSellerData?.data || bestSellerData || [];
        setBestSellerProducts(Array.isArray(bsPayload) ? bsPayload : []);

        const normalizeRanked = (items) => {
          if (!Array.isArray(items)) return [];
          return items
            .map((entry) => {
              const product = entry?.product;
              if (!product?.id) return null;
              return {
                ...product,
                rating: Number(entry?.averageRating || 0),
                reviews: Number(entry?.ratingCount || 0),
                likes: Number(entry?.likeCount || 0),
              };
            })
            .filter(Boolean);
        };

        setTopRatedProducts(normalizeRanked(topRatedData));
        setMostLikedProducts(normalizeRanked(mostLikedData));

        // Load personalized recommendations (AI / FP-Growth / Behavior)
        try {
          const recRes = await getPersonalizedRecommendations(8);
          const recItems = Array.isArray(recRes?.data) ? recRes.data : [];

          if (recItems.length > 0) {
            setRecommended(recItems.slice(0, 8));
          } else {
            const fallback = (Array.isArray(bsPayload) ? bsPayload : [])
              .concat(productList)
              .filter(Boolean)
              .slice(0, 8);
            setRecommended(fallback);
          }
        } catch (e) {
          console.warn("Personalized recommendations unavailable:", e);
          const fallback = (Array.isArray(bsPayload) ? bsPayload : [])
            .concat(productList)
            .filter(Boolean)
            .slice(0, 8);
          setRecommended(fallback);
        }
      } catch (error) {
        console.error("Fetch home data failed", error);
        setProducts([]);
        setNewArrivalProducts([]);
        setBanners([]);
        setRecommended([]);
        setTopRatedProducts([]);
        setMostLikedProducts([]);
      } finally {
        setLoading(false);
        setRecLoading(false);
      }
    };

    fetchHomeData();
  }, []);

  const newArrivals = useMemo(() => newArrivalProducts.slice(0, 4), [newArrivalProducts]);

  const handleAddToCart = (product) => addToCart(product, 1);
  const handleAddToWishlist = (product) => addToFavorites(product);
  const handleQuickView = (product) => setQuickViewProduct(product);

  return (
    <div className="min-h-screen bg-slate-50/50">
      {/* 1. Hero Banner */}
      <HomeBanner banners={banners} products={products} />

      {/* 2. Trust Badges */}
      <HomeTrustBadges />

      {/* 3. Flash Sale (Hot Deals with Countdown) */}
      <HomeFlashSale
        products={products}
        loading={loading}
        onAddToCart={handleAddToCart}
        onAddToWishlist={handleAddToWishlist}
        onQuickView={handleQuickView}
      />

      {/* 4. Categories Capsule Grid */}
      <HomeCategories categories={categories} />

      {/* 5. Best Sellers with Anime Series Tabs */}
      <HomeBestSellers
        bestSellerProducts={bestSellerProducts}
        products={products}
        loading={loading}
        onAddToCart={handleAddToCart}
        onAddToWishlist={handleAddToWishlist}
        onQuickView={handleQuickView}
      />

      {/* 6. New Arrivals */}
      <HomeNewArrivals
        newArrivals={newArrivals}
        loading={loading}
        onAddToCart={handleAddToCart}
        onAddToWishlist={handleAddToWishlist}
        onQuickView={handleQuickView}
      />

      {/* 7. Personalized AI Feed */}
      <HomePersonalizedFeed
        recommended={recommended}
        loading={recLoading}
        onAddToCart={handleAddToCart}
        onAddToWishlist={handleAddToWishlist}
        onQuickView={handleQuickView}
      />

      {/* 8. Community Section: Top Rated & Most Liked */}
      <HomeCommunitySection
        topRatedProducts={topRatedProducts}
        mostLikedProducts={mostLikedProducts}
        products={products}
        onAddToCart={handleAddToCart}
        onAddToWishlist={handleAddToWishlist}
        onQuickView={handleQuickView}
      />

      {/* Quick View Modal */}
      {quickViewProduct && (
        <ProductModal
          product={quickViewProduct}
          onClose={() => setQuickViewProduct(null)}
          onAddToCart={handleAddToCart}
          onAddToWishlist={handleAddToWishlist}
        />
      )}
    </div>
  );
}

