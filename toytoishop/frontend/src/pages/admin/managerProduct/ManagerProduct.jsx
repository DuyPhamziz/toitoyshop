import { useState, useEffect, useCallback } from "react";
import { Plus, Search, Edit, Trash2, Eye, ChevronLeft, ChevronRight, Loader2 } from "lucide-react";
import { searchProducts } from "../../../features/products/api/productApi";
import LazyImage from "../../../shared/components/Media/LazyImage";

const PAGE_SIZE = 20;

export default function ManagerProduct() {
  const [products, setProducts] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [debouncedKeyword, setDebouncedKeyword] = useState("");
  const [page, setPage] = useState(0);
  const [totalElements, setTotalElements] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [loading, setLoading] = useState(false);

  // Debounce search input
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedKeyword(searchTerm.trim());
      setPage(0); // reset to first page on new search
    }, 400);
    return () => clearTimeout(timer);
  }, [searchTerm]);

  const loadProducts = useCallback(async () => {
    setLoading(true);
    try {
      const res = await searchProducts({
        keyword: debouncedKeyword,
        page,
        size: PAGE_SIZE,
      });
      const data = Array.isArray(res?.data) ? res.data
        : Array.isArray(res) ? res
        : res?.data?.content || [];
      const meta = res?.data?.totalElements != null ? res.data
        : res?.totalElements != null ? res
        : null;

      setProducts(data);
      if (meta) {
        setTotalElements(meta.totalElements ?? meta.total ?? 0);
        setTotalPages(meta.totalPages ?? Math.ceil((meta.totalElements ?? meta.total ?? 0) / PAGE_SIZE));
      }
    } catch {
      setProducts([]);
    } finally {
      setLoading(false);
    }
  }, [debouncedKeyword, page]);

  useEffect(() => {
    loadProducts();
  }, [loadProducts]);

  const getCategoryLabel = (category) => {
    if (!category) return "Chưa phân loại";
    if (typeof category === "string") return category;
    return category.name || category.slug || "Chưa phân loại";
  };

  const formatPrice = (price) => {
    if (price == null) return "—";
    return Number(price).toLocaleString("vi-VN") + " đ";
  };

  const pages = Array.from({ length: Math.min(totalPages, 5) }, (_, i) => {
    if (totalPages <= 5) return i;
    if (page < 3) return i;
    if (page > totalPages - 3) return totalPages - 5 + i;
    return page - 2 + i;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Quản lý sản phẩm</h1>
          <p className="text-gray-500 mt-1">Quản lý toàn bộ sản phẩm cửa hàng</p>
        </div>
        <button className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-amber-500 to-blue-600 text-white rounded-lg hover:shadow-lg transition">
          <Plus size={20} />
          Thêm sản phẩm
        </button>
      </div>

      {/* Search */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
        <div className="flex items-center gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
            <input
              type="text"
              placeholder="Tìm kiếm sản phẩm theo tên, SKU, mã sản phẩm..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
          {loading && <Loader2 size={18} className="animate-spin text-blue-500 flex-shrink-0" />}
        </div>
        {totalElements > 0 && (
          <p className="mt-2 text-sm text-gray-500">
            {debouncedKeyword
              ? `Tìm thấy ${totalElements.toLocaleString("vi-VN")} sản phẩm cho "${debouncedKeyword}"`
              : `Tổng cộng ${totalElements.toLocaleString("vi-VN")} sản phẩm`}
          </p>
        )}
      </div>

      {/* Table */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
        {loading && products.length === 0 ? (
          <div className="p-12 text-center text-gray-400 flex flex-col items-center gap-2">
            <Loader2 size={32} className="animate-spin text-blue-400" />
            <span>Đang tải sản phẩm...</span>
          </div>
        ) : products.length === 0 ? (
          <div className="p-12 text-center text-gray-400">
            <div className="mx-auto mb-3 text-4xl">🔍</div>
            <p className="font-medium text-gray-600">
              {debouncedKeyword ? `Không tìm thấy sản phẩm nào cho "${debouncedKeyword}"` : "Chưa có sản phẩm nào"}
            </p>
            {debouncedKeyword && (
              <button
                onClick={() => { setSearchTerm(""); setDebouncedKeyword(""); }}
                className="mt-3 text-sm text-blue-500 hover:underline"
              >
                Xóa tìm kiếm
              </button>
            )}
          </div>
        ) : (
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">Sản phẩm</th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">Danh mục</th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">Giá</th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">Kho</th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">Trạng thái</th>
                <th className="px-6 py-3 text-right text-sm font-semibold text-gray-700">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {products.map((product) => (
                <tr key={product.id} className="hover:bg-gray-50 transition">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <LazyImage
                        src={product.imageUrl}
                        alt={product.name}
                        placeholder="/images/placeholder.svg"
                        className="w-12 h-12 rounded-lg object-cover"
                      />
                      <div>
                        <p className="font-semibold text-gray-800">{product.name}</p>
                        <p className="text-sm text-gray-400">ID: {product.id}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-gray-600">{getCategoryLabel(product.category)}</td>
                  <td className="px-6 py-4 font-semibold text-gray-800">{formatPrice(product.price)}</td>
                  <td className="px-6 py-4 text-gray-600">{product.stock || 0}</td>
                  <td className="px-6 py-4">
                    <span className={`px-3 py-1 text-sm rounded-full font-medium ${
                      product.isActive ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-500"
                    }`}>
                      {product.isActive ? "Hoạt động" : "Tắt"}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center justify-end gap-2">
                      <button className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition" title="Xem chi tiết">
                        <Eye size={18} />
                      </button>
                      <button className="p-2 text-amber-600 hover:bg-amber-50 rounded-lg transition" title="Chỉnh sửa">
                        <Edit size={18} />
                      </button>
                      <button className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition" title="Xóa">
                        <Trash2 size={18} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between px-6 py-4 border-t border-gray-200 bg-white">
            <p className="text-sm text-gray-500">
              Trang {page + 1} / {totalPages} — {totalElements.toLocaleString("vi-VN")} sản phẩm
            </p>
            <div className="flex items-center gap-1">
              <button
                onClick={() => setPage((p) => Math.max(0, p - 1))}
                disabled={page === 0}
                className="flex items-center gap-1 px-3 py-2 rounded-lg border border-gray-200 text-sm text-gray-600 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed transition"
              >
                <ChevronLeft size={16} /> Trước
              </button>
              {pages.map((p) => (
                <button
                  key={p}
                  onClick={() => setPage(p)}
                  className={`w-9 h-9 rounded-lg text-sm font-medium transition ${
                    p === page
                      ? "bg-blue-600 text-white shadow"
                      : "border border-gray-200 text-gray-600 hover:bg-gray-50"
                  }`}
                >
                  {p + 1}
                </button>
              ))}
              <button
                onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))}
                disabled={page >= totalPages - 1}
                className="flex items-center gap-1 px-3 py-2 rounded-lg border border-gray-200 text-sm text-gray-600 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed transition"
              >
                Sau <ChevronRight size={16} />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
