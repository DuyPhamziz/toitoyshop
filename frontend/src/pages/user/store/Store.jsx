import { useState, useEffect } from "react";
import { Filter, Grid, List, Star, ShoppingCart, TrendingUp } from "lucide-react";
import { getProducts } from "../../../features/products/api/productApi";
import { formatCurrency } from "../../../shared/utils/formatters";
import { resolveProductImageUrl, getProductFallbackImage } from "../../../shared/utils/imageUtils";
import { useApp } from "../../../app/providers/useApp";
import ProductModal from "../../../features/products/components/ProductModal";
import LazyImage from "../../../shared/components/Media/LazyImage";

export default function Store() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState("grid");
  const [sortBy, setSortBy] = useState("latest");
  const [priceRange, setPriceRange] = useState([0, 5000000]);
  const [activeProduct, setActiveProduct] = useState(null);
  const { addToCart, searchQuery } = useApp();

  useEffect(() => {
    loadProducts();
  }, []);

  const loadProducts = async () => {
    try {
      const response = await getProducts();
      const payload = Array.isArray(response)
        ? response
        : response?.content || response?.data || [];
      setProducts(payload);
    } catch (error) {
      console.error("Error loading products:", error);
      setProducts([]);
    } finally {
      setLoading(false);
    }
  };

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const filteredProducts = products.filter((product) => {
    const categoryLabel =
      typeof product.category === "string" ? product.category : product.category?.name;
    const priceValue = Number(product.price || 0);
    const matchesSearch =
      !normalizedQuery ||
      product.name?.toLowerCase().includes(normalizedQuery) ||
      categoryLabel?.toLowerCase().includes(normalizedQuery) ||
      product.description?.toLowerCase().includes(normalizedQuery);
    const matchesPrice = priceValue >= priceRange[0] && priceValue <= priceRange[1];
    return matchesSearch && matchesPrice;
  });

  const sortedProducts = [...filteredProducts].sort((a, b) => {
    switch (sortBy) {
      case "price-low":
        return a.price - b.price;
      case "price-high":
        return b.price - a.price;
      default:
        return 0;
    }
  });

  const handleOpenProduct = (product) => {
    setActiveProduct(product);
  };

  const handleCloseProduct = () => {
    setActiveProduct(null);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-white to-gray-50 py-20 flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-amber-500 mb-4"></div>
            <p className="text-gray-600 font-medium">Đang tải sản phẩm...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-white via-amber-50 to-gray-50 py-8 md:py-16">
      <div className="max-w-7xl mx-auto px-4 md:px-6">
        {/* Header */}
        <div className="mb-12">
          <div className="inline-block mb-4">
            <span className="bg-gradient-to-r from-amber-500 to-blue-600 text-white px-4 py-2 rounded-full text-sm font-bold">
              ✨ Kho sản phẩm
            </span>
          </div>
          <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
            Cửa Hàng Đồ Chơi
          </h1>
          <p className="text-gray-600 text-lg">
            Khám phá bộ sưu tập đồ chơi đa dạng, an toàn và chất lượng cao
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Sidebar Filters */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 sticky top-32 h-fit">
              <h2 className="text-lg font-bold text-gray-900 mb-6 flex items-center gap-2">
                <Filter size={20} className="text-amber-500" />
                Bộ lọc
              </h2>

              <div className="space-y-6">
                {/* Sort */}
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-3">
                    Sắp xếp theo
                  </label>
                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value)}
                    className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-transparent bg-white font-medium transition"
                  >
                    <option value="latest">🆕 Mới nhất</option>
                    <option value="price-low">💰 Giá: Thấp → Cao</option>
                    <option value="price-high">💎 Giá: Cao → Thấp</option>
                  </select>
                </div>

                {/* Price Range */}
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-3">
                    Khoảng giá
                  </label>
                  <div className="space-y-3">
                    <input
                      type="range"
                      min="0"
                      max="5000000"
                      step="100000"
                      value={priceRange[1]}
                      onChange={(e) => setPriceRange([0, parseInt(e.target.value)])}
                      className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-amber-500"
                    />
                    <div className="flex justify-between items-center bg-amber-50 p-3 rounded-lg">
                      <span className="text-xs text-gray-600">Từ: 0 đ</span>
                      <span className="text-sm font-bold text-amber-600">
                        Đến: {priceRange[1].toLocaleString("vi-VN")} đ
                      </span>
                    </div>
                  </div>
                </div>

                {/* Reset Filters */}
                <button className="w-full px-4 py-2.5 border-2 border-gray-300 text-gray-700 font-semibold rounded-lg hover:border-amber-500 hover:text-amber-600 transition">
                  Đặt lại bộ lọc
                </button>
              </div>
            </div>
          </div>

          {/* Products Section */}
          <div className="lg:col-span-3">
            {/* Top Controls */}
            <div className="flex flex-col sm:flex-row items-center justify-between mb-8 bg-white p-4 rounded-xl shadow-sm border border-gray-200">
              <div className="flex items-center gap-2 text-gray-600">
                <span className="text-sm">Tìm thấy</span>
                <span className="font-bold text-lg text-amber-600">{sortedProducts.length}</span>
                <span className="text-sm">sản phẩm</span>
              </div>
              
              <div className="flex gap-2 mt-4 sm:mt-0">
                <button
                  onClick={() => setViewMode("grid")}
                  className={`p-2.5 rounded-lg transition-all font-medium ${
                    viewMode === "grid"
                      ? "bg-gradient-to-r from-amber-500 to-blue-600 text-white shadow-lg"
                      : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                  }`}
                  title="Chế độ lưới"
                >
                  <Grid size={20} />
                </button>
                <button
                  onClick={() => setViewMode("list")}
                  className={`p-2.5 rounded-lg transition-all font-medium ${
                    viewMode === "list"
                      ? "bg-gradient-to-r from-amber-500 to-blue-600 text-white shadow-lg"
                      : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                  }`}
                  title="Chế độ danh sách"
                >
                  <List size={20} />
                </button>
              </div>
            </div>

            {/* Products Grid/List */}
            {sortedProducts.length > 0 ? (
              <div
                className={`${
                  viewMode === "grid"
                    ? "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
                    : "space-y-4"
                }`}
              >
                  {sortedProducts.map((product) => (
                    <div
                      key={product.id}
                      className="group bg-white rounded-xl shadow-sm hover:shadow-xl border border-gray-200 hover:border-amber-400 transition-all duration-300 overflow-hidden transform hover:-translate-y-1"
                    >
                    {/* Image Container */}
                    <div className="relative aspect-square overflow-hidden bg-gradient-to-br from-gray-100 to-gray-200">
                      <LazyImage
                        src={resolveProductImageUrl(product)}
                        alt={product.name}
                        placeholder={getProductFallbackImage(product)}
                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500 cursor-pointer"
                        onClick={() => handleOpenProduct(product)}
                      />
                      {(product.salePrice || product.discount) && (
                        <div className="absolute top-0 right-0 bg-gradient-to-r from-red-500 to-pink-500 text-white px-3 py-1.5 rounded-bl-lg font-bold text-xs flex items-center gap-1">
                          <TrendingUp size={12} /> Bán chạy
                        </div>
                      )}
                    </div>

                    {/* Content */}
                    <div className="p-5">
                      <h3
                        className="font-bold text-gray-900 mb-2 line-clamp-2 cursor-pointer hover:text-amber-600 transition group-hover:text-amber-500"
                        onClick={() => handleOpenProduct(product)}
                      >
                        {product.name}
                      </h3>

                      {/* Rating */}
                      <div className="flex items-center gap-1 mb-3">
                        {[...Array(5)].map((_, i) => (
                          <Star
                            key={i}
                            size={14}
                            className={i < Math.round(Number(product.rating || 0)) ? "fill-yellow-400 text-yellow-400" : "fill-gray-200 text-gray-200"}
                          />
                        ))}
                        <span className="text-xs text-gray-600 ml-0.5">({product.reviewCount || product.reviews || 0})</span>
                      </div>

                      {/* Price */}
                      <div className="mb-4">
                        {product.salePrice ? (
                          <>
                            <p className="text-2xl font-black bg-gradient-to-r from-amber-500 to-blue-600 bg-clip-text text-transparent">
                              {formatCurrency(product.salePrice)}
                            </p>
                            <div className="flex items-baseline gap-2 mt-0.5">
                              <span className="text-xs text-gray-400 line-through">
                                {formatCurrency(product.price)}
                              </span>
                              <span className="text-xs font-bold text-red-500">
                                −{Math.round((1 - product.salePrice / product.price) * 100)}%
                              </span>
                            </div>
                          </>
                        ) : (
                          <p className="text-2xl font-black bg-gradient-to-r from-amber-500 to-blue-600 bg-clip-text text-transparent">
                            {formatCurrency(product.price || 0)}
                          </p>
                        )}
                      </div>

                      {/* CTA Button */}
                      <button
                        onClick={() => addToCart(product)}
                        className="w-full bg-gradient-to-r from-amber-500 to-blue-600 text-white py-3 rounded-lg hover:shadow-xl transition-all transform hover:scale-105 font-bold flex items-center justify-center gap-2 group"
                      >
                        <ShoppingCart size={18} className="group-hover:scale-110 transition" />
                        Thêm vào giỏ
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-16">
                <div className="text-6xl mb-4">😢</div>
                <h3 className="text-xl font-bold text-gray-900 mb-2">Không tìm thấy sản phẩm</h3>
                <p className="text-gray-600">Thử tìm kiếm với từ khóa khác hoặc điều chỉnh bộ lọc</p>
              </div>
            )}
          </div>
        </div>
      </div>
      {activeProduct && (
        <ProductModal product={activeProduct} onClose={handleCloseProduct} />
      )}
    </div>
  );
}