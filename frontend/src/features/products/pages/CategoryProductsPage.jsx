import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, PackageSearch } from "lucide-react";
import { getProducts, getProductsByCategoryId } from "../api/productApi";
import { getCategoryById } from "../api/categoryApi";
import LazyImage from "../../../shared/components/Media/LazyImage";
import { resolveProductImageUrl, getProductFallbackImage } from "../../../shared/utils/imageUtils";

export default function CategoryProducts() {
  const { categoryId } = useParams();
  const navigate = useNavigate();
  const [categoryLabel, setCategoryLabel] = useState("Danh mục");

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadProducts = async () => {
      try {
        setLoading(true);
        const normalized =
          categoryId && categoryId !== "all"
            ? await getProductsByCategoryId(categoryId, { page: 0, size: 50 })
            : await getProducts({ page: 0, size: 50 });
        const payload = Array.isArray(normalized)
          ? normalized
          : Array.isArray(normalized?.content)
          ? normalized.content
          : Array.isArray(normalized?.data)
          ? normalized.data
          : [];
        setProducts(payload);
        setError("");
      } catch {
        setProducts([]);
        setError("Không thể tải sản phẩm theo danh mục.");
      } finally {
        setLoading(false);
      }
    };

    loadProducts();
  }, [categoryId]);

  useEffect(() => {
    if (!categoryId || categoryId === "all") {
      setCategoryLabel("Tất cả sản phẩm");
      return;
    }

    getCategoryById(categoryId)
      .then((category) => {
        setCategoryLabel(category?.name || categoryId);
      })
      .catch(() => {
        setCategoryLabel(categoryId);
      });
  }, [categoryId]);

  return (
    <div className="min-h-screen bg-gradient-to-b from-white via-amber-50 to-emerald-50 py-12">
      <div className="max-w-6xl mx-auto px-4 md:px-6">
        <button
          onClick={() => navigate(-1)}
          className="inline-flex items-center gap-2 text-sm font-semibold text-gray-600 hover:text-amber-600 mb-6"
        >
          <ArrowLeft size={16} /> Quay lại
        </button>

        <div className="bg-white border border-amber-100 rounded-3xl p-8 shadow-sm">
          <h1 className="text-3xl font-black text-gray-900 mb-2">
            Danh mục: {categoryLabel}
          </h1>
          <p className="text-gray-600 mb-6">
            Gợi ý sản phẩm nổi bật cho chủ đề này.
          </p>

          {loading ? (
            <div className="text-center py-12 text-gray-500">Đang tải sản phẩm...</div>
          ) : products.length === 0 ? (
            <div className="text-center py-12">
              <PackageSearch size={48} className="mx-auto text-amber-400 mb-4" />
              <p className="text-gray-600">{error || "Chưa có sản phẩm phù hợp."}</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {products.map((product) => (
                <div key={product.id} className="bg-amber-50/60 border border-amber-100 rounded-2xl p-5">
                  <div className="aspect-square rounded-xl overflow-hidden bg-white mb-4">
                    <LazyImage
                      src={resolveProductImageUrl(product)}
                      alt={product.name}
                      placeholder={getProductFallbackImage(product)}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <h3 className="font-bold text-gray-900 mb-2">{product.name}</h3>
                  <p className="text-sm text-gray-600 mb-3 line-clamp-2">{product.description}</p>
                  <p className="text-lg font-black text-amber-600">
                    {Number(product?.currentPrice ?? product?.price ?? 0).toLocaleString("vi-VN")} đ
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
