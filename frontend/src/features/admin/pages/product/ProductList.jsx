import { useEffect, useState, useCallback, useRef, useMemo } from "react";
import { createProductVariant, deleteProduct, deactivateProduct, getAdminProducts, getProductVariants, uploadProductImage } from "../../../products/api/productApi";
import { Link, useLocation } from "react-router-dom";
import {
  Plus,
  Search,
  Edit,
  PauseCircle,
  Trash2,
  Package,
  Layers3,
  AlertTriangle,
  X,
  Sparkles,
  Filter,
  RotateCcw,
  Boxes,
  CheckCircle2,
  AlertCircle,
  Eye,
} from "lucide-react";
import Pagination from "../../../../shared/components/Pagination";
import VariantModal from "../../components/VariantModal";

function ProductList() {
  const location = useLocation();
  const routeBase = location.pathname.startsWith("/staff") ? "/staff" : "/admin";

  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [currentPage, setCurrentPage] = useState(0);
  const [pageSize] = useState(15);
  const [totalElements, setTotalElements] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [deleteConfirm, setDeleteConfirm] = useState(null);
  const [deleteErrorModal, setDeleteErrorModal] = useState(null);
  const [products, setProducts] = useState([]);
  const [variantsByProduct, setVariantsByProduct] = useState({});
  const [error, setError] = useState(null);
  const [quickVariantTarget, setQuickVariantTarget] = useState(null);
  const [quickVariantSubmitting, setQuickVariantSubmitting] = useState(false);
  
  // Filter States
  const [variantColorFilter, setVariantColorFilter] = useState("");
  const [variantSizeFilter, setVariantSizeFilter] = useState("");
  const [variantVersionFilter, setVariantVersionFilter] = useState("");
  const [stockFilter, setStockFilter] = useState("all");

  const variantsCacheRef = useRef(new Map());
  const loadGuardRef = useRef(new Set());

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchTerm);
      setCurrentPage(0);
    }, 350);
    return () => clearTimeout(timer);
  }, [searchTerm]);

  const loadVariantsForProducts = useCallback(async (productList) => {
    if (!Array.isArray(productList) || productList.length === 0) {
      setVariantsByProduct({});
      return;
    }

    const missingIds = productList
      .map((product) => product.id)
      .filter((id) => !variantsCacheRef.current.has(id));

    const chunkSize = 4;
    for (let i = 0; i < missingIds.length; i += chunkSize) {
      const chunkIds = missingIds.slice(i, i + chunkSize);
      const chunkResults = await Promise.all(
        chunkIds.map(async (productId) => {
          try {
            const res = await getProductVariants(productId);
            const variants = Array.isArray(res) ? res : res?.data || [];
            return [productId, Array.isArray(variants) ? variants : []];
          } catch {
            return [productId, []];
          }
        })
      );

      chunkResults.forEach(([productId, variants]) => {
        variantsCacheRef.current.set(productId, variants);
      });
    }

    const nextVariantsByProduct = {};
    productList.forEach((product) => {
      nextVariantsByProduct[product.id] = variantsCacheRef.current.get(product.id) || [];
    });

    setVariantsByProduct(nextVariantsByProduct);
  }, []);

  const refreshSingleProductVariants = useCallback(async (productId) => {
    try {
      const res = await getProductVariants(productId);
      const variants = Array.isArray(res) ? res : res?.data || [];
      const safeVariants = Array.isArray(variants) ? variants : [];
      variantsCacheRef.current.set(productId, safeVariants);
      setVariantsByProduct((prev) => ({ ...prev, [productId]: safeVariants }));
    } catch {
      setVariantsByProduct((prev) => ({ ...prev, [productId]: [] }));
    }
  }, []);

  const loadProducts = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const params = {
        page: currentPage,
        size: pageSize,
        ...(debouncedSearch ? { keyword: debouncedSearch } : {}),
      };
      const response = await getAdminProducts(params);

      const pageData = response?.content !== undefined ? response : response?.data || response;
      const content = Array.isArray(pageData?.content)
        ? pageData.content
        : Array.isArray(pageData)
          ? pageData
          : [];

      setProducts(content);
      setTotalElements(pageData?.totalElements ?? content.length);
      setTotalPages(pageData?.totalPages ?? 1);
      await loadVariantsForProducts(content);
    } catch (err) {
      console.error("Lỗi tải sản phẩm:", err);
      setError("Không thể tải danh sách sản phẩm. Vui lòng kiểm tra kết nối mạng.");
    } finally {
      setLoading(false);
    }
  }, [currentPage, pageSize, debouncedSearch, loadVariantsForProducts]);

  useEffect(() => {
    const key = `${currentPage}|${pageSize}|${debouncedSearch}`;
    if (loadGuardRef.current.has(key)) {
      return;
    }
    loadGuardRef.current.add(key);
    loadProducts();
  }, [loadProducts, currentPage, pageSize, debouncedSearch]);

  const handlePageChange = (page) => {
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDelete = async (id) => {
    try {
      await deleteProduct(id);
      setDeleteConfirm(null);
      loadProducts();
    } catch (err) {
      console.error("Lỗi xóa sản phẩm:", err);
      const backendCode = err?.response?.data?.code;
      const backendMessage = err?.response?.data?.message || "Không thể xóa sản phẩm. Vui lòng thử lại!";
      const isSoldError =
        backendCode === "PRODUCT_HAS_SOLD_VARIANTS" ||
        /đã được bán|đã từng bán|has been sold/i.test(backendMessage);

      setDeleteConfirm(null);
      setDeleteErrorModal({
        title: isSoldError ? "Không thể xóa sản phẩm" : "Xóa sản phẩm thất bại",
        message: backendMessage,
      });
    }
  };

  const handleDeactivate = async (product) => {
    if (!product?.isActive) return;
    if (!window.confirm(`Bạn có chắc muốn ngưng kinh doanh sản phẩm "${product.name}"?`)) {
      return;
    }
    try {
      await deactivateProduct(product.id);
      await loadProducts();
    } catch (err) {
      console.error("Lỗi ngưng kinh doanh sản phẩm:", err);
      alert(err?.response?.data?.message || "Không thể ngưng kinh doanh sản phẩm");
    }
  };

  const formatPrice = (price) => {
    return new Intl.NumberFormat("vi-VN", {
      style: "currency",
      currency: "VND",
    }).format(Number(price || 0));
  };

  const pickDisplayPrice = (...candidates) => {
    const normalized = candidates
      .map((value) => Number(value))
      .filter((value) => Number.isFinite(value));
    const positive = normalized.find((value) => value > 0);
    return positive ?? normalized[0] ?? 0;
  };

  const getCategoryName = (category) => {
    if (!category) return "Chưa phân loại";
    return category.name || category.slug || "N/A";
  };

  const clearSearch = () => {
    setSearchTerm("");
    setDebouncedSearch("");
    setCurrentPage(0);
  };

  const resetAllFilters = () => {
    setSearchTerm("");
    setDebouncedSearch("");
    setVariantColorFilter("");
    setVariantSizeFilter("");
    setVariantVersionFilter("");
    setStockFilter("all");
    setCurrentPage(0);
  };

  const totalVariantStock = (variants) => {
    return (variants || []).reduce((sum, variant) => sum + Number(variant.stockQuantity || 0), 0);
  };

  const variantPriceRange = (variants) => {
    if (!Array.isArray(variants) || variants.length === 0) {
      return "-";
    }
    const prices = variants
      .map((variant) => pickDisplayPrice(variant.salePrice, variant.price, 0))
      .filter((value) => Number.isFinite(value) && value > 0);

    if (prices.length === 0) {
      return "-";
    }
    const min = Math.min(...prices);
    const max = Math.max(...prices);
    return min === max ? formatPrice(min) : `${formatPrice(min)} - ${formatPrice(max)}`;
  };

  const variantFilterOptions = useCallback(() => {
    const colorSet = new Set();
    const sizeSet = new Set();
    const versionSet = new Set();

    Object.values(variantsByProduct).forEach((variants) => {
      (variants || []).forEach((item) => {
        if (item?.color) colorSet.add(item.color);
        if (item?.size) sizeSet.add(item.size);
        if (item?.version) versionSet.add(item.version);
      });
    });

    return {
      colors: Array.from(colorSet),
      sizes: Array.from(sizeSet),
      versions: Array.from(versionSet),
    };
  }, [variantsByProduct]);

  const productMatchesVariantFilters = useCallback((product) => {
    const variants = variantsByProduct[product.id] || [];

    if (!variantColorFilter && !variantSizeFilter && !variantVersionFilter && stockFilter === "all") {
      return true;
    }

    return variants.some((variant) => {
      const colorOk = variantColorFilter ? String(variant.color || "") === variantColorFilter : true;
      const sizeOk = variantSizeFilter ? String(variant.size || "") === variantSizeFilter : true;
      const versionOk = variantVersionFilter ? String(variant.version || "") === variantVersionFilter : true;

      const stockValue = Number(variant.stockQuantity || 0);
      const stockOk = stockFilter === "all"
        ? true
        : stockFilter === "in-stock"
          ? stockValue > 0
          : stockFilter === "low-stock"
            ? stockValue > 0 && stockValue <= 5
            : stockValue <= 0;

      return colorOk && sizeOk && versionOk && stockOk;
    });
  }, [variantsByProduct, variantColorFilter, variantSizeFilter, variantVersionFilter, stockFilter]);

  const filteredProducts = useMemo(() => {
    return products.filter(productMatchesVariantFilters);
  }, [products, productMatchesVariantFilters]);

  // Statistics calculation for KPI cards
  const stats = useMemo(() => {
    const activeCount = products.filter((p) => p.isActive).length;
    let totalStockAll = 0;
    let lowStockCount = 0;
    let totalVariantsAll = 0;

    Object.values(variantsByProduct).forEach((vList) => {
      totalVariantsAll += vList.length;
      vList.forEach((v) => {
        const qty = Number(v.stockQuantity || 0);
        totalStockAll += qty;
        if (qty <= 5) lowStockCount++;
      });
    });

    return { activeCount, totalStockAll, lowStockCount, totalVariantsAll };
  }, [products, variantsByProduct]);

  const hasActiveFilters = Boolean(
    searchTerm || variantColorFilter || variantSizeFilter || variantVersionFilter || stockFilter !== "all"
  );

  const handleQuickVariantSubmit = async (payload, imageFile = null) => {
    if (!quickVariantTarget?.id) {
      return;
    }

    try {
      setQuickVariantSubmitting(true);
      const variantPayload = { ...payload };

      if (imageFile) {
        const uploadRes = await uploadProductImage(imageFile);
        const uploadedUrl = uploadRes?.imageUrl;
        if (uploadedUrl) {
          variantPayload.imageUrl = uploadedUrl;
          variantPayload.imageUrls = [uploadedUrl];
        }
      }

      await createProductVariant(quickVariantTarget.id, variantPayload);
      await refreshSingleProductVariants(quickVariantTarget.id);
      setQuickVariantTarget(null);
      await loadProducts();
    } catch (err) {
      console.error("Lỗi thêm biến thể nhanh:", err);
      alert(err?.response?.data?.message || "Không thể thêm biến thể");
    } finally {
      setQuickVariantSubmitting(false);
    }
  };

  return (
    <div className="p-4 md:p-8 space-y-6 bg-slate-50/50 min-h-screen">
      {/* HEADER SECTION */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm">
        <div>
          <h1 className="text-2xl md:text-3xl font-extrabold text-slate-900 tracking-tight flex items-center gap-3">
            <div className="p-2.5 bg-rose-50 rounded-xl border border-rose-100 text-rose-600">
              <Package size={26} />
            </div>
            Quản Lý Sản Phẩm & Biến Thể
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Quản lý kho hàng, giá bán, biến thể mẫu mã sản phẩm theo thời gian thực.
          </p>
        </div>

        <Link
          to={`${routeBase}/products/create`}
          className="inline-flex items-center justify-center gap-2.5 px-6 py-3 bg-gradient-to-r from-rose-600 to-amber-500 hover:from-rose-700 hover:to-amber-600 text-white font-bold rounded-xl shadow-md shadow-rose-500/20 hover:shadow-lg transform hover:-translate-y-0.5 transition-all text-sm"
        >
          <Plus size={18} strokeWidth={2.5} />
          Thêm Sản Phẩm Mới
        </Link>
      </div>

      {/* KPI STATS CARDS */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white p-4 md:p-5 rounded-2xl border border-slate-200/80 shadow-sm flex items-center gap-4">
          <div className="p-3 bg-blue-50 text-blue-600 rounded-xl">
            <Package size={22} />
          </div>
          <div>
            <p className="text-xs font-medium text-slate-500 uppercase tracking-wider">Tổng sản phẩm</p>
            <p className="text-xl font-bold text-slate-900 mt-0.5">{totalElements}</p>
          </div>
        </div>

        <div className="bg-white p-4 md:p-5 rounded-2xl border border-slate-200/80 shadow-sm flex items-center gap-4">
          <div className="p-3 bg-purple-50 text-purple-600 rounded-xl">
            <Boxes size={22} />
          </div>
          <div>
            <p className="text-xs font-medium text-slate-500 uppercase tracking-wider">Số biến thể</p>
            <p className="text-xl font-bold text-slate-900 mt-0.5">{stats.totalVariantsAll}</p>
          </div>
        </div>

        <div className="bg-white p-4 md:p-5 rounded-2xl border border-slate-200/80 shadow-sm flex items-center gap-4">
          <div className="p-3 bg-emerald-50 text-emerald-600 rounded-xl">
            <CheckCircle2 size={22} />
          </div>
          <div>
            <p className="text-xs font-medium text-slate-500 uppercase tracking-wider">Đang kinh doanh</p>
            <p className="text-xl font-bold text-emerald-600 mt-0.5">{stats.activeCount}</p>
          </div>
        </div>

        <div className="bg-white p-4 md:p-5 rounded-2xl border border-slate-200/80 shadow-sm flex items-center gap-4">
          <div className="p-3 bg-amber-50 text-amber-600 rounded-xl">
            <AlertCircle size={22} />
          </div>
          <div>
            <p className="text-xs font-medium text-slate-500 uppercase tracking-wider">Tồn kho / Sắp hết</p>
            <p className="text-xl font-bold text-amber-600 mt-0.5">{stats.totalStockAll} sp ({stats.lowStockCount} kho ít)</p>
          </div>
        </div>
      </div>

      {/* FILTER & SEARCH TOOLBAR */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-4 md:p-5 shadow-sm space-y-4">
        <div className="flex flex-col lg:flex-row items-center justify-between gap-4">
          {/* Search Input */}
          <div className="relative w-full lg:w-96">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
            <input
              type="text"
              placeholder="Tìm theo tên hoặc danh mục..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-10 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-900 placeholder:text-slate-400 outline-none focus:border-rose-500 focus:bg-white focus:ring-2 focus:ring-rose-500/10 transition"
            />
            {searchTerm && (
              <button
                onClick={clearSearch}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-1 rounded-full transition"
              >
                <X size={16} />
              </button>
            )}
          </div>

          {/* Quick Filters */}
          <div className="flex flex-wrap items-center gap-2.5 w-full lg:w-auto">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-500 mr-1">
              <Filter size={14} /> Bộ lọc:
            </div>

            {/* Variant Filters */}
            <select
              value={variantColorFilter}
              onChange={(e) => setVariantColorFilter(e.target.value)}
              className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-700 outline-none focus:border-rose-500 focus:bg-white transition"
            >
              <option value="">Màu sắc (Tất cả)</option>
              {variantFilterOptions().colors.map((color) => (
                <option key={color} value={color}>{color}</option>
              ))}
            </select>

            <select
              value={variantSizeFilter}
              onChange={(e) => setVariantSizeFilter(e.target.value)}
              className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-700 outline-none focus:border-rose-500 focus:bg-white transition"
            >
              <option value="">Kích thước (Tất cả)</option>
              {variantFilterOptions().sizes.map((size) => (
                <option key={size} value={size}>{size}</option>
              ))}
            </select>

            <select
              value={variantVersionFilter}
              onChange={(e) => setVariantVersionFilter(e.target.value)}
              className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-700 outline-none focus:border-rose-500 focus:bg-white transition"
            >
              <option value="">Phiên bản (Tất cả)</option>
              {variantFilterOptions().versions.map((version) => (
                <option key={version} value={version}>{version}</option>
              ))}
            </select>

            <select
              value={stockFilter}
              onChange={(e) => setStockFilter(e.target.value)}
              className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-700 outline-none focus:border-rose-500 focus:bg-white transition"
            >
              <option value="all">Tình trạng kho (Tất cả)</option>
              <option value="in-stock">Còn hàng (&gt; 0)</option>
              <option value="low-stock">Sắp hết hàng (1 - 5)</option>
              <option value="out-of-stock">Hết hàng (0)</option>
            </select>

            {hasActiveFilters && (
              <button
                onClick={resetAllFilters}
                className="inline-flex items-center gap-1 px-3 py-2 bg-rose-50 hover:bg-rose-100 text-rose-600 rounded-xl text-xs font-semibold transition"
                title="Xóa toàn bộ bộ lọc"
              >
                <RotateCcw size={14} /> Dat lại
              </button>
            )}
          </div>
        </div>
      </div>

      {/* PRODUCT TABLE CONTAINER */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
        {loading ? (
          <div className="p-16 text-center">
            <div className="animate-spin rounded-full h-10 w-10 border-4 border-rose-600 border-t-transparent mx-auto"></div>
            <p className="mt-4 text-sm font-medium text-slate-500">Đang tải danh sách sản phẩm...</p>
          </div>
        ) : error ? (
          <div className="p-16 text-center">
            <AlertTriangle size={48} className="mx-auto text-rose-500 mb-3" />
            <p className="text-slate-800 font-semibold text-base mb-1">{error}</p>
            <p className="text-xs text-slate-500 mb-5">Đã xảy ra sự cố khi kết nối dữ liệu máy chủ.</p>
            <button
              onClick={loadProducts}
              className="px-5 py-2.5 bg-slate-900 text-white rounded-xl text-sm font-bold hover:bg-slate-800 transition"
            >
              Thử lại ngay
            </button>
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="p-16 text-center">
            <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4 text-slate-400">
              <Package size={32} />
            </div>
            <p className="text-slate-800 font-bold text-base">Không tìm thấy sản phẩm nào</p>
            <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
              Không có kết quả phù hợp với bộ lọc hiện tại. Thử thay đổi từ khóa hoặc xóa lọc.
            </p>
            {hasActiveFilters && (
              <button
                onClick={resetAllFilters}
                className="mt-4 px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-semibold transition"
              >
                Xóa tất cả bộ lọc
              </button>
            )}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[1100px]">
              <thead>
                <tr className="bg-slate-50/80 border-b border-slate-200 text-xs font-bold text-slate-600 uppercase tracking-wider">
                  <th className="px-6 py-4">Sản Phẩm</th>
                  <th className="px-6 py-4">Danh Mục</th>
                  <th className="px-6 py-4">Danh Sách Biến Thể (Variant)</th>
                  <th className="px-6 py-4 text-center">Tổng Tồn Kho</th>
                  <th className="px-6 py-4 text-center">Trạng Thái</th>
                  <th className="px-6 py-4 text-right">Thao Tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {filteredProducts.map((product) => {
                  const variants = variantsByProduct[product.id] || [];
                  const totalStock = totalVariantStock(variants);

                  return (
                    <tr key={product.id} className="hover:bg-slate-50/80 transition group align-top">
                      {/* Column: Product Info */}
                      <td className="px-6 py-4">
                        <div className="flex items-start gap-3.5">
                          {product.imageUrl ? (
                            <img
                              src={product.imageUrl}
                              alt={product.name}
                              onError={(e) => {
                                e.currentTarget.onerror = null;
                                e.currentTarget.src = "/images/placeholder.svg";
                              }}
                              className="w-14 h-14 object-cover rounded-xl border border-slate-200 shadow-sm shrink-0 group-hover:scale-105 transition duration-200"
                            />
                          ) : (
                            <div className="w-14 h-14 bg-slate-100 rounded-xl border border-slate-200 flex items-center justify-center shrink-0 text-slate-400">
                              <Package size={22} />
                            </div>
                          )}
                          <div className="space-y-1">
                            <Link
                              to={`${routeBase}/products/edit/${product.id}`}
                              className="font-bold text-slate-900 hover:text-rose-600 transition line-clamp-2"
                            >
                              {product.name}
                            </Link>
                            <div className="flex items-center gap-2 text-xs">
                              <span className="text-slate-500 font-medium">Khoảng giá:</span>
                              <span className="font-bold text-rose-600">{variantPriceRange(variants)}</span>
                            </div>
                          </div>
                        </div>
                      </td>

                      {/* Column: Category */}
                      <td className="px-6 py-4">
                        <span className="inline-flex items-center px-3 py-1 rounded-lg text-xs font-semibold bg-blue-50 text-blue-700 border border-blue-100">
                          {getCategoryName(product.category)}
                        </span>
                      </td>

                      {/* Column: Variants List */}
                      <td className="px-6 py-4">
                        {variants.length === 0 ? (
                          <div className="space-y-2">
                            <span className="text-xs text-slate-400 italic">Chưa tạo biến thể nào</span>
                            <button
                              onClick={() => setQuickVariantTarget(product)}
                              className="block rounded-lg bg-rose-50 border border-rose-200 px-3 py-1.5 text-xs font-semibold text-rose-600 hover:bg-rose-100 transition"
                            >
                              + Thêm biến thể đầu tiên
                            </button>
                          </div>
                        ) : (
                          <div className="space-y-2 max-h-44 overflow-y-auto pr-2 custom-scrollbar">
                            {variants.map((variant) => (
                              <div
                                key={variant.id}
                                className="flex items-center justify-between gap-3 rounded-xl border border-slate-200/80 bg-slate-50/50 p-2 text-xs hover:bg-white transition"
                              >
                                <div className="flex items-center gap-2.5 min-w-0">
                                  {variant.imageUrl ? (
                                    <img
                                      src={variant.imageUrl}
                                      alt=""
                                      className="w-8 h-8 rounded-lg object-cover border border-slate-200 shrink-0"
                                    />
                                  ) : (
                                    <div className="w-8 h-8 rounded-lg bg-slate-200 shrink-0" />
                                  )}
                                  <div className="min-w-0">
                                    <p className="font-bold text-slate-800 truncate">{variant.sku}</p>
                                    <p className="text-[11px] text-slate-500 truncate">
                                      {[variant.color, variant.size, variant.version].filter(Boolean).join(" / ") || "Mặc định"}
                                    </p>
                                  </div>
                                </div>

                                <div className="text-right shrink-0">
                                  <p className="font-bold text-emerald-600">
                                    {formatPrice(pickDisplayPrice(variant.salePrice, variant.price, 0))}
                                  </p>
                                  <span
                                    className={`inline-block px-1.5 py-0.5 rounded text-[10px] font-bold ${
                                      Number(variant.stockQuantity || 0) <= 0
                                        ? "bg-rose-100 text-rose-700"
                                        : Number(variant.stockQuantity || 0) <= 5
                                        ? "bg-amber-100 text-amber-800"
                                        : "bg-slate-200 text-slate-700"
                                    }`}
                                  >
                                    Tồn: {variant.stockQuantity ?? 0}
                                  </span>
                                </div>
                              </div>
                            ))}

                            <button
                              onClick={() => setQuickVariantTarget(product)}
                              className="w-full py-1.5 rounded-lg border border-dashed border-rose-300 bg-rose-50/40 hover:bg-rose-50 text-[11px] font-bold text-rose-600 transition"
                            >
                              + Thêm Nhanh Biến Thể
                            </button>
                          </div>
                        )}
                      </td>

                      {/* Column: Total Stock */}
                      <td className="px-6 py-4 text-center">
                        <span
                          className={`inline-flex items-center px-3 py-1 rounded-xl text-xs font-bold ${
                            totalStock <= 0
                              ? "bg-rose-100 text-rose-700"
                              : totalStock <= 10
                              ? "bg-amber-100 text-amber-800"
                              : "bg-emerald-100 text-emerald-800"
                          }`}
                        >
                          {totalStock} sản phẩm
                        </span>
                      </td>

                      {/* Column: Status */}
                      <td className="px-6 py-4 text-center">
                        <span
                          className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold ${
                            product.isActive
                              ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                              : "bg-slate-100 text-slate-600 border border-slate-200"
                          }`}
                        >
                          <span
                            className={`w-2 h-2 rounded-full ${
                              product.isActive ? "bg-emerald-500 animate-pulse" : "bg-slate-400"
                            }`}
                          />
                          {product.isActive ? "Đang bán" : "Ngừng bán"}
                        </span>
                      </td>

                      {/* Column: Action Buttons */}
                      <td className="px-6 py-4 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <Link
                            to={`${routeBase}/products/edit/${product.id}`}
                            className="p-2 bg-slate-100 hover:bg-blue-50 text-slate-600 hover:text-blue-600 rounded-xl transition"
                            title="Chỉnh sửa sản phẩm"
                          >
                            <Edit size={16} />
                          </Link>

                          <Link
                            to={`${routeBase}/products/edit/${product.id}#variant-management`}
                            className="p-2 bg-slate-100 hover:bg-purple-50 text-slate-600 hover:text-purple-600 rounded-xl transition"
                            title="Quản lý biến thể chi tiết"
                          >
                            <Layers3 size={16} />
                          </Link>

                          <button
                            onClick={() => handleDeactivate(product)}
                            disabled={!product.isActive}
                            className="p-2 bg-slate-100 hover:bg-amber-50 text-slate-600 hover:text-amber-600 rounded-xl transition disabled:opacity-40 disabled:hover:bg-slate-100 disabled:hover:text-slate-600"
                            title="Tạm ngưng kinh doanh"
                          >
                            <PauseCircle size={16} />
                          </button>

                          <button
                            onClick={() => setDeleteConfirm(product)}
                            className="p-2 bg-slate-100 hover:bg-rose-50 text-slate-600 hover:text-rose-600 rounded-xl transition"
                            title="Xóa sản phẩm"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* PAGINATION FOOTER */}
      {totalPages > 1 && (
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-white rounded-2xl border border-slate-200/80 p-4 shadow-sm">
          <div className="text-xs font-semibold text-slate-500">
            Hiển thị trang <span className="text-slate-900 font-bold">{currentPage + 1}</span> / {totalPages} (Tổng {totalElements} sản phẩm)
          </div>
          <Pagination page={currentPage} size={pageSize} total={totalElements} onChange={handlePageChange} />
        </div>
      )}

      {/* DELETE CONFIRMATION MODAL */}
      {deleteConfirm && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-fade-in">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-100">
            <div className="flex items-center gap-4 mb-4">
              <div className="w-12 h-12 bg-rose-100 text-rose-600 rounded-2xl flex items-center justify-center shrink-0">
                <AlertTriangle size={24} />
              </div>
              <div>
                <h3 className="text-lg font-bold text-slate-900">Xác Nhận Xóa Sản Phẩm</h3>
                <p className="text-xs text-slate-500">Hành động này không thể hoàn tác</p>
              </div>
            </div>

            <p className="text-sm text-slate-600 mb-6 bg-slate-50 p-3.5 rounded-xl border border-slate-200">
              Bạn có chắc chắn muốn xóa vĩnh viễn sản phẩm <strong className="text-slate-900">"{deleteConfirm.name}"</strong>?
            </p>

            <div className="flex gap-3">
              <button
                onClick={() => setDeleteConfirm(null)}
                className="flex-1 px-4 py-2.5 border border-slate-300 rounded-xl font-bold text-sm text-slate-700 hover:bg-slate-50 transition"
              >
                Hủy
              </button>
              <button
                onClick={() => handleDelete(deleteConfirm.id)}
                className="flex-1 px-4 py-2.5 bg-rose-600 hover:bg-rose-700 text-white rounded-xl font-bold text-sm transition shadow-md shadow-rose-600/20"
              >
                Xác Nhận Xóa
              </button>
            </div>
          </div>
        </div>
      )}

      {/* DELETE ERROR MODAL */}
      {deleteErrorModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-fade-in">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-100">
            <div className="flex items-center gap-4 mb-4">
              <div className="w-12 h-12 bg-amber-100 text-amber-600 rounded-2xl flex items-center justify-center shrink-0">
                <AlertTriangle size={24} />
              </div>
              <div>
                <h3 className="text-lg font-bold text-slate-900">{deleteErrorModal.title}</h3>
                <p className="text-xs text-slate-500">Sản phẩm đã có dữ liệu giao dịch đơn hàng</p>
              </div>
            </div>

            <p className="text-sm text-slate-600 mb-6 bg-amber-50/60 p-3.5 rounded-xl border border-amber-200 text-amber-900">
              {deleteErrorModal.message}
            </p>

            <div className="flex justify-end">
              <button
                onClick={() => setDeleteErrorModal(null)}
                className="px-6 py-2.5 bg-slate-900 hover:bg-slate-800 text-white rounded-xl font-bold text-sm transition"
              >
                Đã Hiểu
              </button>
            </div>
          </div>
        </div>
      )}

      {/* QUICK VARIANT CREATION MODAL */}
      <VariantModal
        key={`quick-create-${quickVariantTarget?.id || "none"}`}
        open={!!quickVariantTarget}
        mode="create"
        initialData={null}
        isSubmitting={quickVariantSubmitting}
        onClose={() => setQuickVariantTarget(null)}
        onSubmit={handleQuickVariantSubmit}
      />
    </div>
  );
}

export default ProductList;
