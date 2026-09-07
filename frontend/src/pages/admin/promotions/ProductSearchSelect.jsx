import { useState, useEffect, useRef } from "react";
import { Search, X, Check, Loader2 } from "lucide-react";
import { getAdminProducts } from "../../../features/products/api/productApi";
import { getAllCategories } from "../../../features/products/api/categoryApi";

/**
 * ProductSearchSelect — searchable, filterable product selector for promotions.
 *
 * Props:
 *   selectedIds: string[]         — currently selected product IDs
 *   onChange: (ids: string[]) => void
 *   placeholder?: string
 */
export default function ProductSearchSelect({
  selectedIds = [],
  onChange,
  placeholder = "Tìm sản phẩm...",
}) {
  const [query, setQuery] = useState("");
  const [allProducts, setAllProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState("");
  const [loading, setLoading] = useState(false);
  const [loadError, setLoadError] = useState(null);
  const [open, setOpen] = useState(false);
  const dropdownRef = useRef(null);
  const loadDoneRef = useRef(false);

  // Fetch categories once
  useEffect(() => {
    getAllCategories()
      .then((res) => setCategories(Array.isArray(res) ? res : res?.data || []))
      .catch(() => setCategories([]));
  }, []);

  // Load all products once when dropdown opens (large page to get everything)
  useEffect(() => {
    if (!open || loadDoneRef.current) return;
    loadDoneRef.current = true;
    setLoading(true);
    getAdminProducts({ page: 0, size: 500 })
      .then((res) => {
        // productApi already unwraps to payload, usually Page<ProductResponse>
        const page = res;
        const list = Array.isArray(page?.content)
          ? page.content
          : Array.isArray(res)
          ? res
          : [];
        setAllProducts(list);
        setLoadError(null);
      })
      .catch((err) => {
        console.error("[ProductSearchSelect] Lỗi tải sản phẩm:", err);
        setLoadError(err?.response?.status === 401 || err?.response?.status === 403
          ? "Không có quyền truy cập danh sách sản phẩm."
          : "Không thể tải danh sách sản phẩm.");
        setAllProducts([]);
      })
      .finally(() => setLoading(false));
  }, [open]);

  // Reset load flag when closed
  useEffect(() => {
    if (!open) {
      loadDoneRef.current = false;
      setLoadError(null);
    }
  }, [open]);

  // Client-side filter from pre-loaded products
  const displayProducts = allProducts.filter((p) => {
    const matchQuery = !query || p.name?.toLowerCase().includes(query.toLowerCase());
    const matchCat = !selectedCategory || p.categoryId === selectedCategory || p.category?.id === selectedCategory;
    return matchQuery && matchCat;
  });

  // Close on outside click
  useEffect(() => {
    if (!open) return;
    const handler = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [open]);

  const toggle = (id) => {
    if (selectedIds.includes(id)) {
      onChange(selectedIds.filter((x) => x !== id));
    } else {
      onChange([...selectedIds, id]);
    }
  };

  const selectedCount = selectedIds.length;

  return (
    <div className="relative" ref={dropdownRef}>
      {/* Trigger */}
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="flex w-full items-center justify-between gap-2 rounded-xl border-2 border-gray-200 bg-white px-4 py-2.5 text-sm transition hover:border-primary/50 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
      >
        <span className={selectedCount > 0 ? "font-medium text-gray-900" : "text-gray-400"}>
          {selectedCount > 0
            ? `${selectedCount} sản phẩm đã chọn`
            : placeholder}
        </span>
        {selectedCount > 0 ? (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onChange([]);
            }}
            className="flex h-5 w-5 items-center justify-center rounded-full bg-gray-200 text-gray-500 hover:bg-red-100 hover:text-red-500"
          >
            <X size={12} />
          </button>
        ) : (
          <Search size={16} className="text-gray-400" />
        )}
      </button>

      {/* Dropdown */}
      {open && (
        <div className="absolute z-50 mt-2 w-full min-w-[480px] rounded-2xl border border-gray-200 bg-white shadow-xl">
          {/* Search bar */}
          <div className="flex items-center gap-2 border-b border-gray-100 p-3">
            <Search size={16} className="flex-shrink-0 text-gray-400" />
            <input
              autoFocus
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Tìm theo tên sản phẩm..."
              className="flex-1 text-sm outline-none placeholder:text-gray-400"
            />
            {loading && <Loader2 size={14} className="flex-shrink-0 animate-spin text-primary" />}
          </div>

          {/* Category filter */}
          {categories.length > 0 && (
            <div className="flex flex-wrap gap-1 border-b border-gray-100 px-3 py-2">
              <button
                type="button"
                onClick={() => setSelectedCategory("")}
                className={`rounded-full px-3 py-1 text-xs font-medium transition ${
                  !selectedCategory
                    ? "bg-primary text-white"
                    : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                }`}
              >
                Tất cả
              </button>
              {categories.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setSelectedCategory(cat.id)}
                  className={`rounded-full px-3 py-1 text-xs font-medium transition ${
                    selectedCategory === cat.id
                      ? "bg-primary text-white"
                      : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                  }`}
                >
                  {cat.name}
                </button>
              ))}
            </div>
          )}

          {/* Product list */}
          <div className="max-h-64 overflow-y-auto p-2">
            {loading ? (
              <div className="py-8 text-center text-sm text-gray-400 flex items-center justify-center gap-2">
                <Loader2 size={14} className="animate-spin text-primary" />
                Đang tải sản phẩm...
              </div>
            ) : loadError ? (
              <div className="py-6 px-4 text-center">
                <p className="text-sm text-red-500 font-medium">{loadError}</p>
                <button
                  type="button"
                  onClick={() => {
                    loadDoneRef.current = false;
                    setLoadError(null);
                    setOpen(true);
                  }}
                  className="mt-2 text-xs text-primary hover:underline"
                >
                  Thử lại
                </button>
              </div>
            ) : displayProducts.length === 0 ? (
              <div className="py-8 text-center text-sm text-gray-400">
                {allProducts.length === 0 ? "Không có sản phẩm nào" : "Không tìm thấy sản phẩm nào"}
              </div>
            ) : (
              displayProducts.map((product) => {
                const isSelected = selectedIds.includes(product.id);
                return (
                  <button
                    key={product.id}
                    type="button"
                    onClick={() => toggle(product.id)}
                    className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm transition hover:bg-gray-50 ${
                      isSelected ? "bg-primary/5" : ""
                    }`}
                  >
                    {/* Checkbox */}
                    <div
                      className={`flex h-5 w-5 flex-shrink-0 items-center justify-center rounded border-2 transition ${
                        isSelected
                          ? "border-primary bg-primary text-white"
                          : "border-gray-300"
                      }`}
                    >
                      {isSelected && <Check size={12} />}
                    </div>

                    {/* Product thumbnail */}
                    <div className="h-10 w-10 flex-shrink-0 overflow-hidden rounded-lg bg-gray-100">
                      {product.imageUrl || product.image ? (
                        <img
                          src={product.imageUrl || product.image}
                          alt={product.name}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center text-xs text-gray-400">
                          IMG
                        </div>
                      )}
                    </div>

                    {/* Product info */}
                    <div className="min-w-0 flex-1">
                      <p className={`truncate font-medium ${isSelected ? "text-primary" : "text-gray-900"}`}>
                        {product.name}
                      </p>
                      <p className="text-xs text-gray-400">
                        {product.category?.name || "—"}
                        {product.price != null && ` · ${Number(product.price).toLocaleString("vi-VN")} đ`}
                      </p>
                    </div>
                  </button>
                );
              })
            )}
          </div>

          {/* Footer */}
          <div className="flex items-center justify-between border-t border-gray-100 px-4 py-3">
            <span className="text-xs text-gray-400">
              {loading ? "..." : `${displayProducts.length} / ${allProducts.length} sản phẩm`}
            </span>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="rounded-lg bg-primary px-4 py-1.5 text-sm font-semibold text-white hover:bg-primary-dark"
            >
              Xong
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
