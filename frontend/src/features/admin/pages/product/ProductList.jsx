import { useEffect, useState, useCallback, useRef } from "react";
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
  const [pageSize] = useState(20);
  const [totalElements, setTotalElements] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [deleteConfirm, setDeleteConfirm] = useState(null);
  const [deleteErrorModal, setDeleteErrorModal] = useState(null);
  const [products, setProducts] = useState([]);
  const [variantsByProduct, setVariantsByProduct] = useState({});
  const [error, setError] = useState(null);
  const [quickVariantTarget, setQuickVariantTarget] = useState(null);
  const [quickVariantSubmitting, setQuickVariantSubmitting] = useState(false);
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
    }, 400);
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
      setError("Không thể tải danh sách sản phẩm. Vui lòng thử lại.");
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
    if (!window.confirm(`Ngưng kinh doanh sản phẩm "${product.name}"?`)) {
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

  const filteredProducts = products.filter(productMatchesVariantFilters);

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
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-800 flex items-center gap-3">
            <Package size={32} className="text-[#e9484f]" />
            Quản lý sản phẩm và biến thể
          </h1>
          <p className="text-gray-500 mt-2">
            {debouncedSearch
              ? `Tìm thấy ${totalElements} sản phẩm cho "${debouncedSearch}"`
              : `Tổng cộng ${totalElements} sản phẩm`}
          </p>
        </div>
        <Link
          to={`${routeBase}/products/create`}
          className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-[#e9484f] to-[#ff8f3d] text-white font-bold rounded-lg hover:shadow-lg transform hover:scale-105 transition"
        >
          <Plus size={20} />
          Thêm sản phẩm
        </Link>
      </div>

      <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-amber-900 text-sm">
        <p className="font-semibold flex items-center gap-2"><Sparkles size={15} /> Mô hình quản lý theo biến thể</p>
        <p className="mt-2">Danh sách này ưu tiên nhìn SKU, giá bán, tồn kho theo từng biến thể. Sản phẩm cha là lớp mô tả và phân loại.</p>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4">
        <div className="grid grid-cols-1 gap-3 lg:grid-cols-5">
          <div className="relative lg:col-span-2">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
            <input
              type="text"
              placeholder="Tìm kiếm sản phẩm theo tên hoặc danh mục..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-12 pr-12 py-3 border-2 border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:border-[#2a4f86] focus:ring-[#2a4f86]/20 transition"
            />
            {searchTerm && (
              <button
                onClick={clearSearch}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition"
              >
                <X size={18} />
              </button>
            )}
          </div>

          <select
            value={variantColorFilter}
            onChange={(e) => setVariantColorFilter(e.target.value)}
            className="rounded-lg border-2 border-gray-200 px-3 py-3 text-sm focus:border-[#2a4f86] focus:outline-none focus:ring-2 focus:ring-[#2a4f86]/20"
          >
            <option value="">Màu sắc</option>
            {variantFilterOptions().colors.map((color) => (
              <option key={color} value={color}>{color}</option>
            ))}
          </select>

          <select
            value={variantSizeFilter}
            onChange={(e) => setVariantSizeFilter(e.target.value)}
            className="rounded-lg border-2 border-gray-200 px-3 py-3 text-sm focus:border-[#2a4f86] focus:outline-none focus:ring-2 focus:ring-[#2a4f86]/20"
          >
            <option value="">Kích thước</option>
            {variantFilterOptions().sizes.map((size) => (
              <option key={size} value={size}>{size}</option>
            ))}
          </select>

          <div className="grid grid-cols-2 gap-2">
            <select
              value={variantVersionFilter}
              onChange={(e) => setVariantVersionFilter(e.target.value)}
              className="rounded-lg border-2 border-gray-200 px-3 py-3 text-sm focus:border-[#2a4f86] focus:outline-none focus:ring-2 focus:ring-[#2a4f86]/20"
            >
              <option value="">Version</option>
              {variantFilterOptions().versions.map((version) => (
                <option key={version} value={version}>{version}</option>
              ))}
            </select>

            <select
              value={stockFilter}
              onChange={(e) => setStockFilter(e.target.value)}
              className="rounded-lg border-2 border-gray-200 px-3 py-3 text-sm focus:border-[#2a4f86] focus:outline-none focus:ring-2 focus:ring-[#2a4f86]/20"
            >
              <option value="all">Tồn kho</option>
              <option value="in-stock">Còn hàng</option>
              <option value="low-stock">Sắp hết</option>
              <option value="out-of-stock">Hết hàng</option>
            </select>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        {loading ? (
          <div className="p-12 text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-4 border-[#e9484f] border-t-transparent mx-auto"></div>
            <p className="mt-4 text-gray-500">Đang tải...</p>
          </div>
        ) : error ? (
          <div className="p-12 text-center">
            <AlertTriangle size={48} className="mx-auto text-red-400 mb-4" />
            <p className="text-red-500 mb-4">{error}</p>
            <button
              onClick={loadProducts}
              className="px-6 py-2 bg-[#2a4f86] text-white rounded-lg hover:bg-[#1a3a6b] transition"
            >
              Thử lại
            </button>
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="p-12 text-center">
            <Package size={48} className="mx-auto text-gray-300 mb-4" />
            <p className="text-gray-500">Không có sản phẩm phù hợp bộ lọc hiện tại</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[1250px]">
              <thead className="bg-gradient-to-r from-[#182f59] to-[#2a4f86] text-white">
                <tr>
                  <th className="px-6 py-4 text-left font-semibold">Sản phẩm</th>
                  <th className="px-6 py-4 text-left font-semibold">Danh mục</th>
                  <th className="px-6 py-4 text-left font-semibold">Biến thể</th>
                  <th className="px-6 py-4 text-right font-semibold">Tổng tồn kho</th>
                  <th className="px-6 py-4 text-center font-semibold">Trạng thái</th>
                  <th className="px-6 py-4 text-center font-semibold">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {filteredProducts.map((product) => {
                  const variants = variantsByProduct[product.id] || [];
                  return (
                    <tr key={product.id} className="align-top hover:bg-gray-50 transition">
                      <td className="px-6 py-4">
                        <div className="flex items-start gap-3">
                          {product.imageUrl ? (
                            <img
                              src={product.imageUrl}
                              alt={product.name}
                              className="w-14 h-14 object-cover rounded-lg border border-gray-200"
                            />
                          ) : (
                            <div className="w-14 h-14 bg-gray-200 rounded-lg flex items-center justify-center">
                              <Package size={20} className="text-gray-400" />
                            </div>
                          )}
                          <div>
                            <div className="font-semibold text-gray-800">{product.name}</div>
                            <div className="text-xs text-gray-500 mt-1">{variants.length} biến thể</div>
                            <div className="text-xs text-indigo-600 mt-1">Giá: {variantPriceRange(variants)}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span className="inline-flex px-3 py-1 text-sm font-medium bg-blue-100 text-blue-800 rounded-full">
                          {getCategoryName(product.category)}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        {variants.length === 0 ? (
                          <div className="space-y-2">
                            <span className="text-sm text-gray-500">Chưa có biến thể</span>
                            <button
                              onClick={() => setQuickVariantTarget(product)}
                              className="block rounded-md bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700"
                            >
                              Thêm biến thể đầu tiên
                            </button>
                          </div>
                        ) : (
                          <div className="space-y-2 max-h-44 overflow-auto pr-2">
                            {variants.map((variant) => (
                              <div key={variant.id} className="flex items-center justify-between rounded-lg border border-gray-200 px-3 py-2 text-sm">
                                <div className="flex items-center gap-3 min-w-0">
                                  {variant.imageUrl ? (
                                    <img src={variant.imageUrl} alt={variant.sku} className="w-9 h-9 rounded object-cover border border-gray-200" />
                                  ) : (
                                    <div className="w-9 h-9 rounded bg-gray-100 border border-gray-200" />
                                  )}
                                  <div className="min-w-0">
                                    <p className="font-semibold text-gray-800 truncate">{variant.sku}</p>
                                    <p className="text-xs text-gray-500 truncate">
                                      {[variant.color, variant.size, variant.version].filter(Boolean).join(" / ") || "Mặc định"}
                                    </p>
                                  </div>
                                </div>
                                <div className="text-right">
                                  <p className="font-semibold text-green-600">{formatPrice(pickDisplayPrice(variant.salePrice, variant.price, 0))}</p>
                                  <p className="text-xs text-gray-500">Tồn: {variant.stockQuantity ?? 0}</p>
                                </div>
                              </div>
                            ))}
                            <button
                              onClick={() => setQuickVariantTarget(product)}
                              className="w-full rounded-md border border-indigo-200 bg-indigo-50 px-3 py-1.5 text-xs font-semibold text-indigo-700 hover:bg-indigo-100"
                            >
                              + Thêm nhanh biến thể
                            </button>
                          </div>
                        )}
                      </td>
                      <td className="px-6 py-4 text-right font-semibold text-gray-700">
                        {totalVariantStock(variants)}
                      </td>
                      <td className="px-6 py-4 text-center">
                        <span
                          className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${
                            product.isActive ? "bg-green-100 text-green-700" : "bg-gray-200 text-gray-700"
                          }`}
                        >
                          {product.isActive ? "Đang bán" : "Ngừng bán"}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center justify-center gap-2">
                          <Link
                            to={`${routeBase}/products/edit/${product.id}`}
                            className="p-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition"
                            title="Chỉnh sửa sản phẩm"
                          >
                            <Edit size={16} />
                          </Link>
                          <Link
                            to={`${routeBase}/products/edit/${product.id}#variant-management`}
                            className="p-2 bg-indigo-500 text-white rounded-lg hover:bg-indigo-600 transition"
                            title="Quản lý biến thể"
                          >
                            <Layers3 size={16} />
                          </Link>
                          <button
                            onClick={() => handleDeactivate(product)}
                            className="p-2 bg-amber-500 text-white rounded-lg hover:bg-amber-600 transition disabled:cursor-not-allowed disabled:bg-gray-400"
                            title="Ngừng kinh doanh"
                            disabled={!product.isActive}
                          >
                            <PauseCircle size={16} />
                          </button>
                          <button
                            onClick={() => setDeleteConfirm(product)}
                            className="p-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition"
                            title="Xóa"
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

      {totalPages > 1 && (
        <div className="flex items-center justify-center bg-white rounded-xl shadow-sm border border-gray-200 p-4">
          <div className="text-sm text-gray-500 mr-4">
            Trang {currentPage + 1} / {totalPages} — {totalElements} sản phẩm
          </div>
          <Pagination page={currentPage} size={pageSize} total={totalElements} onChange={handlePageChange} />
        </div>
      )}

      {deleteConfirm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl">
            <div className="flex items-center gap-4 mb-4">
              <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center">
                <AlertTriangle size={24} className="text-red-600" />
              </div>
              <div>
                <h3 className="text-xl font-bold text-gray-800">Xác nhận xóa</h3>
                <p className="text-gray-600 text-sm">Hành động này không thể hoàn tác</p>
              </div>
            </div>
            <p className="text-gray-700 mb-6">
              Bạn có chắc chắn muốn xóa sản phẩm <strong>"{deleteConfirm.name}"</strong>?
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setDeleteConfirm(null)}
                className="flex-1 px-4 py-3 border-2 border-gray-300 rounded-lg font-semibold hover:bg-gray-50 transition"
              >
                Hủy
              </button>
              <button
                onClick={() => handleDelete(deleteConfirm.id)}
                className="flex-1 px-4 py-3 bg-red-600 text-white rounded-lg font-semibold hover:bg-red-700 transition"
              >
                Xóa
              </button>
            </div>
          </div>
        </div>
      )}

      {deleteErrorModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl">
            <div className="flex items-center gap-4 mb-4">
              <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center">
                <AlertTriangle size={24} className="text-red-600" />
              </div>
              <div>
                <h3 className="text-xl font-bold text-gray-800">{deleteErrorModal.title}</h3>
                <p className="text-gray-600 text-sm">Sản phẩm đã có dữ liệu giao dịch</p>
              </div>
            </div>

            <p className="text-gray-700 mb-6">{deleteErrorModal.message}</p>

            <div className="flex justify-end">
              <button
                onClick={() => setDeleteErrorModal(null)}
                className="px-5 py-2.5 bg-[#2a4f86] text-white rounded-lg font-semibold hover:bg-[#1a3a6b] transition"
              >
                Đã hiểu
              </button>
            </div>
          </div>
        </div>
      )}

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
