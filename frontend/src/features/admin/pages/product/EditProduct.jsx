import { useEffect, useMemo, useState } from "react";
import { useParams, useNavigate, useLocation } from "react-router-dom";
import ProductForm from "../../components/ProductForm";
import VariantModal from "../../components/VariantModal";
import VariantTable from "../../components/VariantTable";
import { createProductVariant, deleteProductVariant, getProductById, getProductVariants, updateProduct, updateProductVariant, uploadProductImage } from "../../../products/api/productApi";
import { ArrowLeft, Edit, CheckCircle, XCircle, Package } from "lucide-react";

function EditProduct() {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const routeBase = location.pathname.startsWith('/staff') ? '/staff' : '/admin';

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [notification, setNotification] = useState(null);
  const [error, setError] = useState(null);
  const [variants, setVariants] = useState([]);
  const [variantLoading, setVariantLoading] = useState(true);
  const [variantModal, setVariantModal] = useState({ open: false, mode: "create", data: null });
  const [variantSubmitting, setVariantSubmitting] = useState(false);

  const loadProduct = async () => {
    try {
      setLoading(true);
      const response = await getProductById(id);
      setProduct(response);
      setError(null);
    } catch (err) {
      console.error("Lỗi tải sản phẩm:", err);
      setError("Không thể tải thông tin sản phẩm. Vui lòng thử lại!");
    } finally {
      setLoading(false);
    }
  };

  const loadVariants = async () => {
    try {
      setVariantLoading(true);
      const response = await getProductVariants(id);
      setVariants(Array.isArray(response) ? response : response?.data || []);
    } catch (err) {
      console.error("Lỗi tải biến thể:", err);
      setVariants([]);
    } finally {
      setVariantLoading(false);
    }
  };

  useEffect(() => {
    loadProduct();
    loadVariants();
  }, [id]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (location.hash !== "#variant-management") {
      return;
    }
    const timer = setTimeout(() => {
      const section = document.getElementById("variant-management");
      if (section) {
        section.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    }, 200);
    return () => clearTimeout(timer);
  }, [location.hash, variants.length]);

  const handleUpdate = async (productData, imageFile) => {
    try {
      setIsSubmitting(true);

      const payload = { ...productData };
      if (imageFile) {
        const uploadRes = await uploadProductImage(imageFile);
        const uploadedUrl = uploadRes?.imageUrl;
        if (uploadedUrl) {
          payload.imageUrl = uploadedUrl;
        }
      }

      await updateProduct(id, payload);

      // Show success notification
      setNotification({
        type: 'success',
        message: 'Cập nhật sản phẩm thành công!'
      });

      // Navigate back after 1.5s
      setTimeout(() => {
        navigate(`${routeBase}/products`);
      }, 1500);
    } catch (err) {
      console.error("Lỗi cập nhật sản phẩm:", err);
      setNotification({
        type: 'error',
        message: err.response?.data?.message || 'Lỗi cập nhật sản phẩm. Vui lòng thử lại!'
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleVariantSubmit = async (payload, imageFile = null) => {
    try {
      setVariantSubmitting(true);
      const variantPayload = { ...payload };

      if (imageFile) {
        const uploadRes = await uploadProductImage(imageFile);
        const uploadedUrl = uploadRes?.imageUrl;
        if (uploadedUrl) {
          variantPayload.imageUrl = uploadedUrl;
          variantPayload.imageUrls = [uploadedUrl];
        }
      }

      if (variantModal.mode === "edit" && variantModal.data?.id) {
        await updateProductVariant(variantModal.data.id, variantPayload);
      } else {
        await createProductVariant(id, variantPayload);
      }
      setVariantModal({ open: false, mode: "create", data: null });
      await Promise.all([loadVariants(), loadProduct()]);
      setNotification({ type: 'success', message: 'Lưu biến thể thành công!' });
    } catch (err) {
      console.error("Lỗi lưu biến thể:", err);
      const backendMsg = err?.response?.data?.message || err?.response?.data?.error || err?.message;
      setNotification({ type: 'error', message: backendMsg || 'Không thể lưu biến thể.' });
    } finally {
      setVariantSubmitting(false);
    }
  };

  const handleDeleteVariant = async (variant) => {
    if (!window.confirm(`Xóa biến thể SKU ${variant.sku}?`)) {
      return;
    }

    try {
      await deleteProductVariant(variant.id);
      await Promise.all([loadVariants(), loadProduct()]);
      setNotification({ type: 'success', message: 'Xóa biến thể thành công!' });
    } catch (err) {
      console.error("Lỗi xóa biến thể:", err);
      setNotification({ type: 'error', message: err.response?.data?.message || 'Không thể xóa biến thể.' });
    }
  };

  const variantStats = useMemo(() => {
    const totalStock = variants.reduce((sum, item) => sum + Number(item.stockQuantity || 0), 0);
    const activeVariants = variants.filter((item) => item.isActive).length;
    const prices = variants
      .map((item) => Number(item.salePrice ?? item.price ?? 0))
      .filter((value) => Number.isFinite(value) && value > 0);

    return {
      count: variants.length,
      active: activeVariants,
      totalStock,
      minPrice: prices.length ? Math.min(...prices) : 0,
      maxPrice: prices.length ? Math.max(...prices) : 0,
    };
  }, [variants]);

  const formatPrice = (value) => new Intl.NumberFormat("vi-VN", { style: "currency", currency: "VND" }).format(Number(value || 0));

  // Loading skeleton
  if (loading) {
    return (
      <div className="p-6 max-w-6xl mx-auto">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-1/3 mb-6"></div>
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 space-y-4">
            <div className="h-12 bg-gray-200 rounded"></div>
            <div className="h-32 bg-gray-200 rounded"></div>
            <div className="h-12 bg-gray-200 rounded"></div>
            <div className="grid grid-cols-3 gap-4">
              <div className="h-12 bg-gray-200 rounded"></div>
              <div className="h-12 bg-gray-200 rounded"></div>
              <div className="h-12 bg-gray-200 rounded"></div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <div className="p-6 max-w-6xl mx-auto">
        <button
          onClick={() => navigate(`${routeBase}/products`)}
          className="flex items-center gap-2 text-gray-600 hover:text-gray-800 mb-4 transition"
        >
          <ArrowLeft size={20} />
          Quay lại danh sách
        </button>
        <div className="bg-red-100 border-2 border-red-500 text-red-800 rounded-lg p-6 text-center">
          <XCircle size={48} className="mx-auto mb-4" />
          <p className="text-lg font-semibold">{error}</p>
          <button
            onClick={loadProduct}
            className="mt-4 px-6 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition"
          >
            Thử lại
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 max-w-6xl mx-auto space-y-6">
      {/* Header */}
      <div>
        <button
          onClick={() => navigate(`${routeBase}/products`)}
          className="flex items-center gap-2 text-gray-600 hover:text-gray-800 mb-4 transition"
        >
          <ArrowLeft size={20} />
          Quay lại danh sách
        </button>
        <h1 className="text-3xl font-bold text-gray-800 flex items-center gap-3">
          <Edit size={32} className="text-[#ff8f3d]" />
          Workspace quản lý sản phẩm
        </h1>
        <p className="text-gray-500 mt-2">Quản lý thông tin sản phẩm cha và toàn bộ biến thể bán hàng cho <strong>{product?.name}</strong></p>
      </div>

      {/* Notification */}
      {notification && (
        <div className={`mb-6 p-4 rounded-lg flex items-center gap-3 ${
          notification.type === 'success' 
            ? 'bg-green-100 border-2 border-green-500 text-green-800' 
            : 'bg-red-100 border-2 border-red-500 text-red-800'
        }`}>
          {notification.type === 'success' ? (
            <CheckCircle size={24} />
          ) : (
            <XCircle size={24} />
          )}
          <span className="font-semibold">{notification.message}</span>
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-1 space-y-4">
          <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
            <h3 className="text-sm font-semibold uppercase tracking-wide text-gray-500">Tổng quan biến thể</h3>
            <div className="mt-3 space-y-2 text-sm text-gray-700">
              <p className="flex items-center justify-between"><span>Tổng biến thể</span><strong>{variantStats.count}</strong></p>
              <p className="flex items-center justify-between"><span>Đang bán</span><strong>{variantStats.active}</strong></p>
              <p className="flex items-center justify-between"><span>Tổng tồn kho</span><strong>{variantStats.totalStock}</strong></p>
              <p className="flex items-center justify-between"><span>Dải giá bán</span><strong>{variantStats.count ? `${formatPrice(variantStats.minPrice)} - ${formatPrice(variantStats.maxPrice)}` : "-"}</strong></p>
            </div>
          </div>

          <div className="rounded-xl border border-blue-200 bg-blue-50 p-4 text-sm text-blue-900">
            <p className="font-semibold">Mô hình Product + Product_variant</p>
            <p className="mt-2">Tên, mô tả, danh mục ở sản phẩm cha. SKU, màu, size, giá, ảnh, tồn kho quản lý tại từng biến thể.</p>
          </div>
        </div>

        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <ProductForm
              initialData={product}
              onSubmit={handleUpdate}
              isLoading={isSubmitting}
            />
          </div>

          <VariantTable
            variants={variants}
            isLoading={variantLoading}
            onAdd={() => setVariantModal({ open: true, mode: "create", data: null })}
            onEdit={(variant) => setVariantModal({ open: true, mode: "edit", data: variant })}
            onDelete={handleDeleteVariant}
          />
        </div>
      </div>

      <VariantModal
        key={`${variantModal.mode}-${variantModal.data?.id || 'new'}`}
        open={variantModal.open}
        mode={variantModal.mode}
        initialData={variantModal.data}
        isSubmitting={variantSubmitting}
        onClose={() => setVariantModal({ open: false, mode: "create", data: null })}
        onSubmit={handleVariantSubmit}
      />
    </div>
  );
}

export default EditProduct;
