import { useEffect, useState, useMemo, useCallback } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { Filter, SortAsc, AlertTriangle, Package, Search, Sparkles, X } from "lucide-react";
import { useSearchParams } from "react-router-dom";
import { getProducts, getProductById, getProductsByCategoryId, searchProducts } from "../api/productApi";
import { getCategories } from "../api/categoryApi";
import ProductCard from "../components/ProductCard";
import ProductModal from "../components/ProductModal";
import Pagination from "../../../shared/components/Pagination";
import { useDebounce } from "../../../shared/hooks/useDebounce";

function ProductListPage() {
  const [products, setProducts] = useState([]);
  const [allCategories, setAllCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [sortBy, setSortBy] = useState("newest");
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [onlyInStock, setOnlyInStock] = useState(false);
  const [onlyOnSale, setOnlyOnSale] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [page, setPage] = useState(0);
  const [totalElements, setTotalElements] = useState(0);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [searchParams, setSearchParams] = useSearchParams();
  const [searchInput, setSearchInput] = useState(searchParams.get("q") || "");
  const debouncedSearch = useDebounce(searchInput, 500);
  const prefersReducedMotion = useReducedMotion();

  const size = 12;
  const resolvePreviewProduct = useCallback((product) => product, []);

  useEffect(() => {
    const catId = searchParams.get("categoryId");
    setSelectedCategory(catId || "all");
  }, [searchParams]);

  useEffect(() => {
    getCategories()
      .then((data) => {
        const list = Array.isArray(data) ? data : data?.data ?? [];
        setAllCategories(list);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    setLoading(true);
    setError(null);

    const keyword = (searchParams.get("q") || debouncedSearch || "").trim();
    const categoryId = searchParams.get("categoryId");

    const requester = categoryId
      ? getProductsByCategoryId(categoryId, { page, size })
      : keyword
        ? searchProducts({ keyword, page, size })
        : getProducts({ page, size });

    requester
      .then((data) => {
        if (!data) {
          setProducts([]);
          setTotalElements(0);
          return;
        }

        if (Array.isArray(data)) {
          setProducts(data);
          setTotalElements(data.length);
          return;
        }

        setProducts(data.content || []);
        setTotalElements(data.totalElements || data.total || 0);
      })
      .catch((err) => {
        console.error(err);
        setError("Không thể tải sản phẩm. Vui lòng thử lại.");
        setProducts([]);
        setTotalElements(0);
      })
      .finally(() => setLoading(false));
  }, [page, searchParams, debouncedSearch]);

  useEffect(() => {
    const productId = searchParams.get("productId");
    if (!productId) {
      setSelectedProduct(null);
      return;
    }

    const found = products.find((item) => String(item.id) === productId);
    if (found) {
      setSelectedProduct(resolvePreviewProduct(found));
      return;
    }

    getProductById(productId)
      .then((payload) => {
        setSelectedProduct(payload ? resolvePreviewProduct(payload) : null);
      })
      .catch(() => setSelectedProduct(null));
  }, [products, searchParams, resolvePreviewProduct]);

  const openQuickView = useCallback((product) => {
    setSelectedProduct(product || null);
  }, []);

  const closeDeepLinkModal = useCallback(() => {
    setSelectedProduct(null);
    if (!searchParams.get("productId")) return;
    const next = new URLSearchParams(searchParams);
    next.delete("productId");
    setSearchParams(next, { replace: true });
  }, [searchParams, setSearchParams]);

  const handleCategoryChange = useCallback((categoryId) => {
    setSelectedCategory(categoryId);
    setPage(0);
    const next = new URLSearchParams(searchParams);
    if (categoryId === "all") {
      next.delete("categoryId");
    } else {
      next.set("categoryId", categoryId);
    }
    next.delete("q");
    setSearchParams(next, { replace: true });
  }, [searchParams, setSearchParams]);

  const handleSortChange = useCallback((sort) => {
    setSortBy(sort);
    setPage(0);
  }, []);

  const getDisplayPrice = useCallback((product) => {
    const price = Number(product?.salePrice ?? product?.currentPrice ?? product?.price ?? product?.variant?.price ?? 0);
    return Number.isFinite(price) ? price : 0;
  }, []);

  const getBasePrice = useCallback((product) => {
    const price = Number(product?.price ?? product?.variant?.price ?? getDisplayPrice(product));
    return Number.isFinite(price) ? price : 0;
  }, [getDisplayPrice]);

  const getStockQuantity = useCallback((product) => {
    const stock = Number(product?.stockQuantity ?? product?.stock ?? product?.variant?.stockQuantity ?? 0);
    return Number.isFinite(stock) ? stock : 0;
  }, []);

  const visibleProducts = useMemo(() => {
    const min = minPrice === "" ? null : Number(minPrice);
    const max = maxPrice === "" ? null : Number(maxPrice);
    return products
      .map(resolvePreviewProduct)
      .filter((product) => {
        const price = getDisplayPrice(product);
        const basePrice = getBasePrice(product);
        if (min != null && Number.isFinite(min) && price < min) return false;
        if (max != null && Number.isFinite(max) && price > max) return false;
        if (onlyInStock && getStockQuantity(product) <= 0) return false;
        if (onlyOnSale && !(basePrice > price)) return false;
        return true;
      });
  }, [getBasePrice, getDisplayPrice, getStockQuantity, maxPrice, minPrice, onlyInStock, onlyOnSale, products, resolvePreviewProduct]);

  const sortedProducts = useMemo(() => {
    const list = [...visibleProducts];
    if (sortBy === "price-low") return list.sort((a, b) => getDisplayPrice(a) - getDisplayPrice(b));
    if (sortBy === "price-high") return list.sort((a, b) => getDisplayPrice(b) - getDisplayPrice(a));
    if (sortBy === "name") return list.sort((a, b) => (a.name || "").localeCompare(b.name || ""));
    return list;
  }, [getDisplayPrice, sortBy, visibleProducts]);

  const activeLocalFilterCount = [
    minPrice !== "",
    maxPrice !== "",
    onlyInStock,
    onlyOnSale,
  ].filter(Boolean).length;

  const clearLocalFilters = useCallback(() => {
    setMinPrice("");
    setMaxPrice("");
    setOnlyInStock(false);
    setOnlyOnSale(false);
  }, []);

  const queryParam = searchParams.get("q");

  useEffect(() => {
    setPage(0);
  }, [queryParam]);

  const categoryOptions = useMemo(() => {
    if (allCategories.length === 0) {
      const names = [...new Set(products.map((p) => p.category?.name || p.category).filter(Boolean))];
      return [{ id: "all", name: "Tất cả" }, ...names.map((name) => ({ id: String(name), name: String(name) }))];
    }

    return [
      { id: "all", name: "Tất cả" },
      ...allCategories.map((c) => ({ id: c.id, name: c.name })),
    ];
  }, [allCategories, products]);

  const selectedCategoryName = useMemo(() => {
    if (selectedCategory === "all") return "Tất cả sản phẩm";
    const found = allCategories.find((c) => c.id === selectedCategory);
    return found?.name || selectedCategory;
  }, [selectedCategory, allCategories]);

  return (
    <div className="min-h-screen bg-gray-50 py-10 sm:py-12">
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-8 px-4 sm:px-6">
        <motion.section
          initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
          animate={prefersReducedMotion ? { opacity: 1 } : { opacity: 1, y: 0 }}
          transition={{ duration: prefersReducedMotion ? 0 : 0.35 }}
          className="relative overflow-hidden rounded-2xl border border-gray-200 bg-white p-7 shadow-md sm:p-9"
        >
          <div className="pointer-events-none absolute -right-8 -top-16 h-44 w-44 rounded-full bg-blue-100 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-16 left-24 h-40 w-40 rounded-full bg-cyan-100 blur-3xl" />

          <div className="relative flex flex-col gap-4">
            <span className="badge badge-primary inline-flex w-fit items-center gap-2">
              <Sparkles size={13} /> {selectedCategoryName}
            </span>
            <h1 className="text-3xl font-extrabold leading-tight text-gray-900 sm:text-4xl">Danh sách sản phẩm</h1>
            <p className="max-w-2xl text-gray-600 sm:text-base">
              Khám phá các sản phẩm đồ chơi, figure và collectibles chất lượng cao.
            </p>
            {/* Search bar */}
            <div className="relative mt-2 max-w-xl">
              <Search size={18} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    const kw = e.target.value.trim();
                    setPage(0);
                    const next = new URLSearchParams(searchParams);
                    if (kw) {
                      next.set("q", kw);
                    } else {
                      next.delete("q");
                    }
                    setSearchParams(next);
                  }
                }}
                placeholder="Tìm kiếm sản phẩm..."
                className="w-full rounded-xl border border-gray-200 bg-white py-3 pl-11 pr-12 text-sm text-gray-900 shadow-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />
              {searchInput && (
                <button
                  onClick={() => {
                    setSearchInput("");
                    setPage(0);
                    const next = new URLSearchParams(searchParams);
                    next.delete("q");
                    setSearchParams(next);
                  }}
                  className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-600"
                >
                  <X size={14} />
                </button>
              )}
            </div>
          </div>
        </motion.section>

        <div className="grid grid-cols-1 gap-8 md:grid-cols-4">
          <aside className="md:col-span-1">
            <div className="sticky top-24 rounded-2xl border border-gray-200 bg-white p-5 shadow-md sm:p-6">
              <div className="mb-5 flex items-center gap-2 border-b border-gray-100 pb-4">
                <Filter size={18} className="text-blue-600" />
                <h3 className="text-base font-bold text-gray-900">Bộ lọc</h3>
              </div>

              <div className="mb-6">
                <h4 className="mb-3 text-sm font-semibold text-gray-700">Danh mục</h4>
                <div className="space-y-2">
                  {categoryOptions.map((cat) => (
                    <label key={cat.id} className="group flex cursor-pointer items-center gap-2">
                      <input
                        type="radio"
                        name="category"
                        value={cat.id}
                        checked={selectedCategory === cat.id}
                        onChange={() => handleCategoryChange(cat.id)}
                        className="h-4 w-4 cursor-pointer accent-blue-600"
                      />
                      <span className="text-sm capitalize text-gray-600 transition group-hover:text-blue-600">
                        {cat.name}
                      </span>
                    </label>
                  ))}
                </div>
              </div>

              <div>
                <h4 className="mb-3 flex items-center gap-2 text-sm font-semibold text-gray-700">
                  <SortAsc size={16} className="text-blue-600" />
                  Sắp xếp
                </h4>
                <select
                  value={sortBy}
                  onChange={(e) => handleSortChange(e.target.value)}
                  className="w-full rounded-xl border border-gray-200 bg-gray-50 px-3 py-2.5 text-sm text-gray-700 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                >
                  <option value="newest">Mới nhất</option>
                  <option value="name">Tên A-Z</option>
                  <option value="price-low">Giá: Thấp đến cao</option>
                  <option value="price-high">Giá: Cao đến thấp</option>
                </select>
              </div>

              <div className="mt-6 border-t border-gray-100 pt-5">
                <div className="mb-3 flex items-center justify-between">
                  <h4 className="text-sm font-semibold text-gray-700">Loc nhanh</h4>
                  {activeLocalFilterCount > 0 && (
                    <button
                      type="button"
                      onClick={clearLocalFilters}
                      className="text-xs font-semibold text-blue-600 hover:text-blue-700"
                    >
                      Xoa loc
                    </button>
                  )}
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="number"
                    min="0"
                    value={minPrice}
                    onChange={(e) => setMinPrice(e.target.value)}
                    placeholder="Gia tu"
                    className="rounded-xl border border-gray-200 bg-gray-50 px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  />
                  <input
                    type="number"
                    min="0"
                    value={maxPrice}
                    onChange={(e) => setMaxPrice(e.target.value)}
                    placeholder="Gia den"
                    className="rounded-xl border border-gray-200 bg-gray-50 px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  />
                </div>
                <label className="mt-3 flex cursor-pointer items-center gap-2 text-sm text-gray-600">
                  <input
                    type="checkbox"
                    checked={onlyInStock}
                    onChange={(e) => setOnlyInStock(e.target.checked)}
                    className="h-4 w-4 rounded accent-blue-600"
                  />
                  Chi hien thi con hang
                </label>
                <label className="mt-2 flex cursor-pointer items-center gap-2 text-sm text-gray-600">
                  <input
                    type="checkbox"
                    checked={onlyOnSale}
                    onChange={(e) => setOnlyOnSale(e.target.checked)}
                    className="h-4 w-4 rounded accent-blue-600"
                  />
                  Chi san pham dang giam gia
                </label>
              </div>
            </div>
          </aside>

          <section className="md:col-span-3">
            {loading ? (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 md:gap-6">
                {Array.from({ length: 6 }).map((_, index) => (
                  <div key={index} className="overflow-hidden rounded-2xl border border-gray-100 bg-white p-3 shadow-md">
                    <div className="skeleton h-48 w-full rounded-xl" />
                    <div className="mt-3 space-y-2">
                      <div className="skeleton h-4 w-2/3" />
                      <div className="skeleton h-4 w-1/2" />
                      <div className="skeleton h-9 w-full rounded-xl" />
                    </div>
                  </div>
                ))}
              </div>
            ) : error ? (
              <div className="flex flex-col items-center justify-center rounded-2xl border border-gray-200 bg-white py-16 md:py-24 shadow-md">
                <AlertTriangle size={48} className="mb-4 text-yellow-500" />
                <h3 className="mb-2 text-xl font-bold text-gray-900 md:text-2xl">Không thể tải sản phẩm</h3>
                <p className="mb-4 text-gray-600">{error}</p>
                <button onClick={() => window.location.reload()} className="btn-primary px-6 py-2 text-sm">
                  Thử lại
                </button>
              </div>
            ) : sortedProducts.length > 0 ? (
              <>
                <div className="mb-5 flex items-center justify-between">
                  <p className="text-sm text-gray-600">
                    Hiển thị <span className="font-bold text-gray-900">{sortedProducts.length}</span> sản phẩm
                    {totalElements > size && (
                      <span className="ml-1">/ {totalElements} tổng cộng</span>
                    )}
                    {activeLocalFilterCount > 0 && (
                      <span className="ml-1 text-blue-600">sau {activeLocalFilterCount} bo loc</span>
                    )}
                  </p>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 md:gap-6">
                  {sortedProducts.map((p) => (
                    <ProductCard key={p.id} product={p} onQuickView={openQuickView} />
                  ))}
                </div>

                <div className="mt-8">
                  <Pagination page={page} size={size} total={totalElements} onChange={(nextPage) => setPage(nextPage)} />
                </div>
              </>
            ) : products.length === 0 ? (
              <div className="flex flex-col items-center justify-center rounded-2xl border border-gray-200 bg-white py-16 md:py-24 shadow-md">
                <Package size={48} className="mb-4 text-gray-300" />
                <h3 className="mb-2 text-xl font-bold text-gray-900 md:text-2xl">Chưa có sản phẩm</h3>
                <p className="max-w-md text-center text-gray-500">Cửa hàng đang cập nhật sản phẩm mới. Vui lòng quay lại sau.</p>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center rounded-2xl border border-gray-200 bg-white py-16 md:py-24 shadow-md">
                <Search size={48} className="mb-4 text-gray-300" />
                <h3 className="mb-2 text-xl font-bold text-gray-900 md:text-2xl">Không tìm thấy sản phẩm</h3>
                <p className="max-w-md text-center text-gray-500">Không có sản phẩm nào phù hợp với bộ lọc hiện tại.</p>
              </div>
            )}
          </section>
        </div>
      </div>

      {selectedProduct && (
        <ProductModal product={selectedProduct} onClose={closeDeepLinkModal} />
      )}
    </div>
  );
}

export default ProductListPage;
