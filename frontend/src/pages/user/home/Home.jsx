import { useEffect, useMemo, useState } from "react";
import { Truck, RotateCcw, Shield, Headphones, ArrowRight, Sparkles, Loader2, TrendingUp, Star, Heart } from "lucide-react";
import { getProducts, getBestSellers, getNewArrivals } from "../../../features/products/api/productApi";
import { getActiveBanners } from "../../../features/admin/api/bannerApi";
import { getCategories } from "../../../features/products/api/categoryApi";
import { getHomeRecommendations } from "../../../api/recommendationApi";
import { getMostLikedProducts, getTopRatedProducts } from "../../../api/communityApi";
import ProductCard from "../../../features/products/components/ProductCard";
import ProductModal from "../../../features/products/components/ProductModal";
import HomeBanner from "../../../components/home/HomeBanner";
import { useApp } from "../../../app/providers/useApp";

/**
 * Modern Home Page - Clean & Professional Design
 */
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
        const [productData, newArrivalsData, bannerData, bestSellerData, categoryData, topRatedData, mostLikedData] = await Promise.all([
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
        const newArrivalsList = Array.isArray(newArrivalsPayload) ? newArrivalsPayload : [];
        setNewArrivalProducts(newArrivalsList);

        // bannerData is already unwrapped by axios interceptor → ApiResponse or array
        const bannerList = Array.isArray(bannerData) ? bannerData : (bannerData?.data ?? []);
        setBanners(Array.isArray(bannerList) ? bannerList : []);

        const catList = Array.isArray(categoryData) ? categoryData : (categoryData?.data ?? []);
        setCategories(Array.isArray(catList) ? catList : []);

        // Best sellers: interceptor unwraps axios, so res = ApiResponse → res.data = List
        const bsPayload = bestSellerData?.data || bestSellerData || [];
        setBestSellerProducts(Array.isArray(bsPayload) ? bsPayload : []);

        const normalizeRanked = (items) => {
          if (!Array.isArray(items)) {
            return [];
          }
          return items
            .map((entry) => {
              const product = entry?.product;
              if (!product?.id) {
                return null;
              }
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

        // Load homepage recommendations using dedicated endpoint
        try {
          const recRes = await getHomeRecommendations(8);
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
          console.warn("Home recommendations unavailable:", e);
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

  // Product sections
  // Sản phẩm mới: dựa theo updatedAt (fallback createdAt) từ backend
  const newArrivals = useMemo(() => newArrivalProducts.slice(0, 4), [newArrivalProducts]);

  const handleAddToCart = (product) => {
    addToCart(product, 1);
  };

  const handleAddToWishlist = (product) => {
    addToFavorites(product);
  };

  const handleQuickView = (product) => {
    setQuickViewProduct(product);
  };

  return (
    <div className="min-h-screen bg-surface-primary">
      {/* Hero Banner - Using HomeBanner Component */}
      <HomeBanner banners={banners} products={products} />

      {/* Features Bar */}
      <section className="border-b border-border bg-white">
        <div className="mx-auto max-w-7xl px-4 py-4 md:px-6">
          <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10">
                <Truck className="text-primary" size={20} />
              </div>
              <div>
                <p className="font-semibold text-content-primary text-sm">Miễn phí vận chuyển</p>
                <p className="text-xs text-content-tertiary">Đơn từ 500K</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-brand-success/10">
                <Shield className="text-brand-success" size={20} />
              </div>
              <div>
                <p className="font-semibold text-content-primary text-sm">Hàng chính hãng</p>
                <p className="text-xs text-content-tertiary">100% chính hãng</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-accent/10">
                <RotateCcw className="text-accent" size={20} />
              </div>
              <div>
                <p className="font-semibold text-content-primary text-sm">Đổi trả dễ dàng</p>
                <p className="text-xs text-content-tertiary">Trong 7 ngày</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-secondary/10">
                <Headphones className="text-secondary" size={20} />
              </div>
              <div>
                <p className="font-semibold text-content-primary text-sm">Hỗ trợ 24/7</p>
                <p className="text-xs text-content-tertiary">Luôn sẵn sàng</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Categories from DB — rendered inline below */}

      {/* New Arrivals */}
      <section className="py-12 md:py-16">
        <div className="mx-auto max-w-7xl px-4 md:px-6">
          <div className="mb-8 flex items-end justify-between">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-3 py-1 text-sm font-medium text-primary">
                <Sparkles size={14} />
                Mới về
              </span>
              <h2 className="mt-3 text-2xl font-bold text-content-primary md:text-3xl">
                Sản phẩm mới
              </h2>
              <p className="mt-1 text-content-tertiary">
                Những sản phẩm mới nhất của cửa hàng
              </p>
            </div>
            <a
              href="/products"
              className="hidden items-center gap-1 text-sm font-medium text-primary transition hover:underline md:flex"
            >
              Xem tất cả
              <ArrowRight size={16} />
            </a>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {[...Array(4)].map((_, i) => (
                <div key={i} className="animate-pulse">
                  <div className="aspect-square rounded-2xl bg-surface-secondary" />
                  <div className="mt-4 h-4 w-3/4 rounded bg-surface-secondary" />
                  <div className="mt-2 h-4 w-1/2 rounded bg-surface-secondary" />
                </div>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {newArrivals.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  onAddToCart={handleAddToCart}
                  onAddToWishlist={handleAddToWishlist}
                  onQuickView={handleQuickView}
                />
              ))}
            </div>
          )}

          <div className="mt-8 text-center md:hidden">
            <a
              href="/products"
              className="inline-flex items-center gap-1 text-sm font-medium text-primary"
            >
              Xem tất cả sản phẩm
              <ArrowRight size={16} />
            </a>
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="bg-white py-12 md:py-16">
        <div className="mx-auto max-w-7xl px-4 md:px-6">
          <div className="mb-8 text-center">
            <h2 className="text-2xl font-bold text-content-primary md:text-3xl">
              Danh mục sản phẩm
            </h2>
            <p className="mt-1 text-content-tertiary">
              Khám phá các bộ sưu tập theo chủ đề
            </p>
          </div>

          <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
            {categories.length > 0 ? (
              categories.slice(0, 4).map((cat) => (
                <a
                  key={cat.id}
                  href={`/products?categoryId=${cat.id}`}
                  className="group relative aspect-[4/5] overflow-hidden rounded-2xl"
                >
                  <img
                    src={cat.imageUrl || "https://images.unsplash.com/photo-1607604276583-eef5d076aa5f?w=400"}
                    alt={cat.name}
                    className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
                  <div className="absolute bottom-0 left-0 right-0 p-4">
                    <h3 className="text-lg font-bold text-white">{cat.name}</h3>
                    {cat.description && (
                      <p className="text-sm text-white/80 line-clamp-1">{cat.description}</p>
                    )}
                  </div>
                </a>
              ))
            ) : (
              <p className="col-span-4 text-center text-content-tertiary py-8">Chưa có danh mục nào</p>
            )}
          </div>
        </div>
      </section>

      {/* Best Sellers */}
      <section className="py-12 md:py-16 bg-surface-secondary/30">
        <div className="mx-auto max-w-7xl px-4 md:px-6">
          <div className="mb-8 flex items-end justify-between">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-red-50 px-3 py-1 text-sm font-medium text-red-500">
                <TrendingUp size={14} />
                Top
              </span>
              <h2 className="mt-3 text-2xl font-bold text-content-primary md:text-3xl">
                Sản phẩm bán chạy
              </h2>
              <p className="mt-1 text-content-tertiary">
                Những sản phẩm được khách hàng yêu thích nhất
              </p>
            </div>
            <a
              href="/products"
              className="hidden items-center gap-1 text-sm font-medium text-primary hover:underline md:flex"
            >
              Xem tất cả
              <ArrowRight size={16} />
            </a>
          </div>

          {bestSellerProducts.length === 0 && !loading ? (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {products.slice(0, 4).map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  onAddToCart={handleAddToCart}
                  onAddToWishlist={handleAddToWishlist}
                  onQuickView={handleQuickView}
                />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {bestSellerProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  onAddToCart={handleAddToCart}
                  onAddToWishlist={handleAddToWishlist}
                  onQuickView={handleQuickView}
                />
              ))}
            </div>
          )}
        </div>
      </section>

      <section className="bg-white py-12 md:py-16">
        <div className="mx-auto max-w-7xl px-4 md:px-6">
          <div className="mb-8 flex items-end justify-between">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E0E7FF] px-3 py-1 text-sm font-medium text-[#3730A3]">
                <Star size={14} /> Community
              </span>
              <h2 className="mt-3 text-2xl font-bold text-content-primary md:text-3xl">Sản phẩm được đánh giá cao</h2>
              <p className="mt-1 text-content-tertiary">Xếp hạng theo số sao và độ tin cậy từ người mua.</p>
            </div>
          </div>
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {(topRatedProducts.length ? topRatedProducts : products.slice(0, 4)).map((product) => (
              <ProductCard
                key={`top-rated-${product.id}`}
                product={product}
                onAddToCart={handleAddToCart}
                onAddToWishlist={handleAddToWishlist}
                onQuickView={handleQuickView}
              />
            ))}
          </div>
        </div>
      </section>

      <section className="py-12 md:py-16 bg-surface-secondary/30">
        <div className="mx-auto max-w-7xl px-4 md:px-6">
          <div className="mb-8 flex items-end justify-between">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#DCFCE7] px-3 py-1 text-sm font-medium text-[#166534]">
                <Heart size={14} /> Nổi bật
              </span>
              <h2 className="mt-3 text-2xl font-bold text-content-primary md:text-3xl">Sản phẩm được yêu thích nhiều nhất</h2>
              <p className="mt-1 text-content-tertiary">Danh sách sản phẩm có lượt thích cao nhất từ cộng đồng.</p>
            </div>
          </div>
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {(mostLikedProducts.length ? mostLikedProducts : products.slice(4, 8)).map((product) => (
              <ProductCard
                key={`most-liked-${product.id}`}
                product={product}
                onAddToCart={handleAddToCart}
                onAddToWishlist={handleAddToWishlist}
                onQuickView={handleQuickView}
              />
            ))}
          </div>
        </div>
      </section>

      {/* Recommended For You */}
      {recLoading ? (
        <section className="py-12 md:py-16 bg-white">
          <div className="mx-auto max-w-7xl px-4 md:px-6">
            <div className="mb-8 flex items-end justify-between">
              <div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-accent/10 px-3 py-1 text-sm font-medium text-accent">
                  <Sparkles size={14} />
                  Gợi ý
                </span>
                <h2 className="mt-3 text-2xl font-bold text-content-primary md:text-3xl">
                  Sản phẩm gợi ý cho bạn
                </h2>
                <p className="mt-1 text-content-tertiary">
                  Dựa trên hành vi mua sắm của cộng đồng
                </p>
              </div>
            </div>
            <div className="flex items-center justify-center py-16">
              <Loader2 className="animate-spin text-primary" size={32} />
              <span className="ml-3 text-content-tertiary">Đang tải gợi ý...</span>
            </div>
          </div>
        </section>
      ) : recommended.length > 0 ? (
        <section className="py-12 md:py-16 bg-white">
          <div className="mx-auto max-w-7xl px-4 md:px-6">
            <div className="mb-8 flex items-end justify-between">
              <div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-accent/10 px-3 py-1 text-sm font-medium text-accent">
                  <Sparkles size={14} />
                  Gợi ý
                </span>
                <h2 className="mt-3 text-2xl font-bold text-content-primary md:text-3xl">
                  Sản phẩm gợi ý cho bạn
                </h2>
                <p className="mt-1 text-content-tertiary">
                  Dựa trên hành vi mua sắm của cộng đồng
                </p>
              </div>
              <a
                href="/products"
                className="hidden items-center gap-1 text-sm font-medium text-primary transition hover:underline md:flex"
              >
                Xem tất cả
                <ArrowRight size={16} />
              </a>
            </div>
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {recommended.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  onAddToCart={handleAddToCart}
                  onAddToWishlist={handleAddToWishlist}
                  onQuickView={handleQuickView}
                />
              ))}
            </div>
          </div>
        </section>
      ) : null}

      {/* Newsletter */}
      <section className="bg-gradient-to-r from-primary to-primary-dark py-12 md:py-16">
        <div className="mx-auto max-w-7xl px-4 text-center md:px-6">
          <h2 className="text-2xl font-bold text-white md:text-3xl">
            Đăng ký nhận tin khuyến mãi
          </h2>
          <p className="mt-2 text-white/80">
            Nhận thông tin về sản phẩm mới và ưu đãi đặc biệt
          </p>
          <form
            className="mx-auto mt-6 flex max-w-md gap-2"
            onSubmit={(e) => {
              e.preventDefault();
              const email = e.target.email.value;
              if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return;
              e.target.email.value = "";
              // TODO: wire up to backend subscription endpoint when available
              window.alert("Cảm ơn bạn! Chúng tôi sẽ gửi tin khuyến mãi đến " + email);
            }}
          >
            <input
              type="email"
              name="email"
              placeholder="Nhập email của bạn"
              className="flex-1 rounded-full px-5 py-3 text-content-primary"
              required
            />
            <button
              type="submit"
              className="rounded-full bg-white px-6 py-3 font-semibold text-primary transition hover:bg-surface-primary"
            >
              Đăng ký
            </button>
          </form>
        </div>
      </section>

      {quickViewProduct && (
        <ProductModal product={quickViewProduct} onClose={() => setQuickViewProduct(null)} />
      )}
    </div>
  );
}
